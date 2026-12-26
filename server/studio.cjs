const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {randomUUID}=require('node:crypto');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const profileFile=require('../shared/profile-file.js');
const {PublishError,publicProfile,publicFiles,siteFiles,copyPublic,openBranch,gitFile,git,createPublisher,checkSaved}=require('./publish.cjs');

function destination(value,branch='main'){
  const raw=typeof value==='string'?value.trim():'';
  const match=raw.match(/^https:\/\/github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,104})\/?$/i);
  const pages=raw.match(/^https:\/\/([a-z0-9][a-z0-9-]{0,38})\.github\.io(?:\/([a-z0-9_.-]{1,100}))?\/?$/i);
  const owner=match?.[1]||pages?.[1];
  const repo=match?match[2].replace(/\.git$/i,''):pages?.[2]||owner+'.github.io';
  if(!owner||!repo||/^\.+$/.test(repo)||repo.length>100)
    throw new PublishError('Paste a GitHub repository URL or a github.io site address. Leave out credentials and extra paths.');
  if(typeof branch!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,90}$/.test(branch)||branch.includes('..')||branch.endsWith('.')||branch.endsWith('.lock'))
    throw new PublishError('Use a simple branch name such as main, master or gh-pages.');
  const url='https://github.com/'+owner+'/'+repo;
  const site='https://'+owner.toLowerCase()+'.github.io/'+(repo.toLowerCase()===owner.toLowerCase()+'.github.io'?'':repo+'/');
  return {url,branch,site,slug:owner+'/'+repo};
}

async function folder(value){
  const name=typeof value==='string'?value.trim().replace(/^"(.*)"$/,'$1'):'';
  if(!path.isAbsolute(name)||/^[\\/]{2}/.test(name)||/[\0\r\n]/.test(name)||
    (process.platform==='win32'&&!/^[a-z]:[\\/]/i.test(name)))
    throw new PublishError('Enter a full local folder path or choose Browse.');
  const dir=await fs.realpath(name).catch(()=>null);
  if(!dir||!(await fs.stat(dir)).isDirectory())throw new PublishError('This folder does not exist. Choose an existing folder.');
  return dir;
}
async function localFile(dir,name,max){
  const file=path.join(dir,name);
  const st=await fs.lstat(file).catch(()=>null);
  if(!st?.isFile()||st.size>max||path.relative(file,await fs.realpath(file))!=='')
    throw new PublishError('Missing, oversized or linked file: '+name);
  return fs.readFile(file);
}
async function parseSite(read,validate){
  const buf=await read('portfolio.js',2*1024*1024);
  const profile=profileFile.parse(buf.toString('utf8'));
  if(!validate(profile)||!Array.isArray(profile.projects)||profile.projects.some(p=>p.screenshots&&!Array.isArray(p.screenshots)))
    throw new PublishError('This is not a supported portfolio.js. Open a site exported by Portfolio Studio.');
  const assets=[];
  let total=0;
  for(const name of publicFiles(profile)){
    if(siteFiles.includes(name))continue;
    const bytes=await read(name,profileFile.maxFile);
    total+=bytes.length;
    if(total>128*1024*1024)throw new PublishError('This site has more than 128 MB of media.');
    const ext=path.extname(name).slice(1).toLowerCase();
    if(ext==='svg'){
      const svg=bytes.toString('utf8');
      if(!/<svg\b/i.test(svg)||/<!DOCTYPE|<\s*(?:[\w-]+:)?(?:script|foreignObject|iframe|object|embed|a|animate\w*|set|image)\b|\bon\w+\s*=|javascript:|@import|\bhref\s*=\s*["'](?!#)/i.test(svg))
        throw new PublishError('Please replace active SVG artwork with a static image: '+name);
    }else if(!['image','resume'].some(key=>profileFile.validFile(key,ext,bytes)) &&
      !(ext==='avif'&&bytes.toString('ascii',4,12)==='ftypavif'))
      throw new PublishError('Unsupported or damaged media: '+name);
    assets.push({name,bytes});
  }
  return {profile,assets};
}

async function snapshot(root,folder,profile){
  if(!(await fs.lstat(path.join(root,'assets'))).isDirectory())throw new PublishError('Invalid assets folder.');
  const files=publicFiles(profile);
  const dir=await fs.mkdtemp(path.join(folder,'portfolio-site-'));
  try{
    await copyPublic(root,dir,profile,files);
    return {dir,count:files.length};
  }catch(error){
    await fs.rm(dir,{recursive:true,force:true});
    throw error;
  }
}
async function atomic(file,contents){
  const tmp=file+'.'+randomUUID()+'.tmp';
  await fs.writeFile(tmp,contents,{flag:'wx'});
  try{await fs.rename(tmp,file)}finally{await fs.rm(tmp,{force:true})}
}
async function install(root,site){
  if(!(await fs.lstat(path.join(root,'assets'))).isDirectory())throw new PublishError('Invalid assets folder.');
  const renames=new Map();
  for(const {name,bytes} of site.assets){
    let file=path.join(root,name);
    const current=await fs.lstat(file).catch(e=>{if(e.code!=='ENOENT')throw e});
    if(current){
      if(current.isFile() && (await fs.readFile(file)).equals(bytes))continue;
      const next='assets/'+randomUUID()+'-'+path.basename(name);
      renames.set(name,next);
      file=path.join(root,next);
    }
    await fs.writeFile(file,bytes,{flag:'wx'});
  }
  const profile=site.profile;
  function relink(value){return renames.get(value)||value}
  profile.portrait=relink(profile.portrait);
  if(profile.resume)profile.resume=relink(profile.resume);
  for(const project of profile.projects){
    if(project.image)project.image=relink(project.image);
    if(project.screenshots)project.screenshots=project.screenshots.map(relink);
  }
  for(const cert of profile.certifications){
    if(cert.link)cert.link=relink(cert.link);
    if(cert.badge)cert.badge=relink(cert.badge);
  }
  await atomic(path.join(root,'portfolio.js'),profileFile.serialize(profile));
}

async function inspect(remote,branch,load,validate){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'studio-read-'));
  try{
    const head=await openBranch(dir,remote,branch);
    const names=head?(await git(dir,'ls-tree','-z','--name-only','HEAD')).split('\0'):[];
    if(load){
      if(!names.includes('portfolio.js'))throw new PublishError('No compatible portfolio.js at the branch root. Use Connect this draft for a new site.');
      const site=await parseSite((name,max)=>gitFile(dir,name,max),validate);
      return {head,site};
    }
    if(names.some(n=>['index.html','index.htm','index.md','portfolio.js','editor.html','assets','styles.css','site.js'].includes(n.toLowerCase())))
      throw new PublishError('This repository already contains site files. Choose Open existing site to import it or Reconnect local draft to keep your edits.');
    return {head};
  }finally{await fs.rm(dir,{recursive:true,force:true,maxRetries:3})}
}

async function chooseFolder(){
  if(process.platform!=='win32')throw new PublishError('Paste a folder path on this operating system.');
  const script=[
    'Add-Type -AssemblyName System.Windows.Forms',
    '[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)',
    '$picker=[System.Windows.Forms.FolderBrowserDialog]::new()',
    '$picker.Description="Choose a portfolio folder"',
    'if ($picker.ShowDialog() -eq "OK") { [Console]::Write($picker.SelectedPath) }',
    '$picker.Dispose()'
  ].join('\n');
  const {stdout}=await promisify(execFile)('powershell.exe',['-NoProfile','-STA','-Command',script],{windowsHide:true,timeout:120000});
  return {dir:stdout};
}

const {createAccounts,same}=require('./accounts.cjs');
function githubRemote(target,user){
  return 'https://'+user.login+'@github.com/'+target.slug+'.git';
}
function createStudio(root,validate,remoteFor=githubRemote,accounts=createAccounts()){
  const store=path.join(root,'.studio'),file=path.join(store,'connection.json');
  // Only address directories created by snapshot(). Never take a path from the backup dialog.
  const backups=path.join(store,'backups');
  const backupId=/^portfolio-site-[a-zA-Z0-9_-]{6}$/;
  async function backupRoot(){
    for(const dir of [store,backups]){
      await fs.mkdir(dir,{mode:0o700}).catch(e=>{if(e.code!=='EEXIST')throw e});
      if(!(await fs.lstat(dir)).isDirectory())throw new PublishError('Use a local backup folder without links.');
    }
    return backups;
  }
  async function backupDir(id){
    if(typeof id!=='string'||!backupId.test(id))throw new PublishError('Choose a backup from the list.');
    const dir=path.join(await backupRoot(),id);
    if(!(await fs.lstat(dir).catch(()=>null))?.isDirectory())
      throw new PublishError('This backup is unavailable. Reopen Backups to refresh the list.',404);
    return dir;
  }
  async function history(){
    const items=[];
    for(const entry of await fs.readdir(await backupRoot(),{withFileTypes:true})){
      if(!entry.isDirectory()||!backupId.test(entry.name))continue;
      try{
        const dir=await backupDir(entry.name);
        const source=await localFile(dir,'portfolio.js',2*1024*1024);
        const profile=profileFile.parse(source.toString('utf8'));
        if(!validate(profile))continue;
        const {mtimeMs}=await fs.lstat(path.join(dir,'portfolio.js'));
        items.push({id:entry.name,name:profile.name.slice(0,100),time:mtimeMs});
      }catch{/* A missing or incomplete copy must not block other backups. */}
    }
    return items.sort((a,b)=>b.time-a.time);
  }
  let busy=false,session,reviewer;
  // Never read an old account preference or enumerate the OS account store.
  // A new login invalidates the previous tab's access and every pending review.
  let login=null;
  const timeout=30*60*1000;
  const active=body=>login && login.key===body.sessionKey && login.expires>Date.now();
  function requireLogin(body){
    if(!active(body))throw new PublishError('Sign in to GitHub in this editor first. Your previous session may have ended.',401);
    login.expires=Date.now()+timeout;
    return login;
  }
  async function authorize(body,repo){
    const identity=requireLogin(body);
    if(!same(identity.login,body.account))throw new PublishError('Your account changed. Sign in again.',409);
    const user=await accounts.verify(identity.login,repo);
    if(!same(user.login,identity.login)||user.id!==identity.id)throw new PublishError('GitHub identity changed. Sign in again.',403);
    return user;
  }
  const current=async()=>{
    const raw=await fs.readFile(file,'utf8').catch(e=>{if(e.code!=='ENOENT')throw e});
    const config=raw&&JSON.parse(raw);
    if(!config)return null;
    return {...destination(config.url,config.branch),contentOnly:!!config.contentOnly,head:config.head,publisherId:config.publisherId};
  };
  const remember=async target=>{
    await fs.mkdir(store,{recursive:true});
    await atomic(file,JSON.stringify(target,null,2)+'\n');
  };
  const discard=async()=>{
    await session?.discard();
    session=null;reviewer=null;
  };
  async function request(action,body){
    if(action==='signin'){
      await discard();
      login=null;
      const user=await accounts.signIn(body.account);
      login={...user,key:randomUUID(),expires:Date.now()+timeout};
    }
    if(action==='forget'){
      if(active(body)){await discard();login=null}
      return {account:null,target:null};
    }
    if(action==='accounts'||action==='select')throw new PublishError('Use browser sign-in.',404);
    const signedIn=action==='signin'||active(body);
    const saved=signedIn?await current():null;
    const target=saved&&(same(saved.slug.split('/')[0],login.login)||saved.publisherId===login.id)?saved:null;
    if(action==='status'||action==='signin'){
      const data={target,account:signedIn?login.login:null,browse:process.platform==='win32'};
      if(action==='signin')data.sessionKey=login.key;
      return data;
    }
    if(action==='access'){
      const repo=destination(body.url,body.branch);
      const user=await authorize(body,repo);
      return {account:user.login,slug:repo.slug};
    }
    if(action==='browse')return chooseFolder();
    if(action==='backups')return {items:await history()};
    if(action==='backup'){
      await checkSaved(root,body.profile);
      const copy=await snapshot(root,await backupRoot(),body.profile);
      try{
        // Do not report success for a copy that cannot be opened.
        await parseSite((name,max)=>localFile(copy.dir,name,max),validate);
      }catch(error){
        await fs.rm(copy.dir,{recursive:true,force:true});
        throw error;
      }
      return {id:path.basename(copy.dir)};
    }
    if(action==='export'){
      await checkSaved(root,body.profile);
      return snapshot(root,await folder(body.path),publicProfile(body.profile));
    }
    if(action==='disconnect'){
      requireLogin(body);
      if(!target)throw new PublishError('No active repository.',409);
      await discard();
      await remember(null);
      return {};
    }
    if(['connect','reconnect','open','folder','restore'].includes(action)){
      await checkSaved(root,body.profile);
      let next=null,site,backup;
      if(action==='folder'||action==='restore'){
        const dir=action==='restore'?await backupDir(body.id):await folder(body.path);
        if(dir===root)throw new PublishError('Select an exported site folder, not this editor.');
        site=await parseSite((name,max)=>localFile(dir,name,max),validate);
      }else{
        const repo=destination(body.url,body.branch);
        const user=await authorize(body,repo);
        const reconnect=action==='reconnect';
        const result=await inspect(remoteFor(repo,user),repo.branch,action==='open'||reconnect,validate);
        // Reconnecting checks the remote site but never installs it or stages a push.
        if(!reconnect)site=result.site;
        next={...repo,publisherId:same(repo.slug.split('/')[0],user.login)?undefined:user.id,head:result.head,contentOnly:reconnect||!!site && !body.updateTemplate};
      }
      await discard();
      await checkSaved(root,body.profile);
      if(site){
        backup=await snapshot(root,await backupRoot(),body.profile);
        if(action==='restore'){
          // Confirm the return path before replacing the active draft.
          await parseSite((name,max)=>localFile(backup.dir,name,max),validate);
        }
        // Disconnect before changing identity, including if installation fails.
        await remember(null);
        await install(root,site);
      }
      await remember(next);
      if(action==='restore'){
        login=null;
        return {restored:true};
      }
      return {target:next,backup:backup?.dir};
    }
    requireLogin(body);
    if(!target||body.target!==target.url+'#'+target.branch)
      throw new PublishError('The destination has changed. Check your GitHub connection and try again.',409);
    if(action==='review'){
      await discard();
      // Opt in for this review only. Future edits still preserve the remote template.
      const options=body.includeTemplate===true ? {...target,contentOnly:false} : target;
      reviewer=await authorize(body,target);
      session=createPublisher(root,remoteFor(target,reviewer),target.branch,{...options,reviewer});
    }
    if(!session)throw new PublishError('Review the changes again.',409);
    if(action==='confirm'){
      const user=await authorize(body,target);
      if(!same(user.login,reviewer?.login)||user.id!==reviewer.id){
        await discard();
        throw new PublishError('The GitHub account changed. Review again before publishing.',409);
      }
    }
    const result=await session.publish(action,body);
    if(result.commit)await remember({...target,head:result.commit});
    return result;
  }
  return {
    discard,
    get busy(){return busy},
    async run(action,body){
      if(busy)throw new PublishError('Another file or Git operation is in progress. Please retry shortly.',409);
      busy=true;
      try{return await request(action,body)}
      finally{busy=false}
    }
  };
}
module.exports={githubRemote,destination,createStudio,parseSite,snapshot,inspect};
