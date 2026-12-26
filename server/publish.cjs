// Git only runs inside a disposable local repository.
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const {randomUUID} = require('node:crypto');
const profileFile = require('../shared/profile-file.js');
const run = promisify(execFile);

const siteFiles = ['index.html','styles.css','portfolio.js','appearance.js','sections.js',
  'art.js','dashboards.js','releases.js','site.js','assets/mark.svg','assets/jakarta.woff2','assets/jakarta-LICENSE.txt'];

class PublishError extends Error {
  constructor(message,status=422) { super(message); this.status=status; }
}

// Always build public copies from known fields. Private backups keep the full input.
function publicProfile(profile){
  const hidden=new Set((profile.sections||[]).filter(s=>!s.visible).map(s=>s.id));
  const pick=(row,keys)=>Object.fromEntries(Object.entries(row).filter(([k])=>keys.includes(k)));
  const out=pick(profile,['name','role','intro','status','portrait','portraitCrop','resume','location','email','phone','linkedin','github','otherSocial','widgets','sections','appearance']);
  const timeline=['title','organization','dates','description'];
  const schema={
    skills:['name','details','icon'],
    projects:['title','tools','summary','method','result','current','cover','image','screenshots','link','autoRelease','releaseSnapshot','downloadUrl'],
    experience:timeline,education:timeline,
    certifications:['title','issuer','date','description','link','icon','badge']
  };
  for(const [key,keys] of Object.entries(schema))out[key]=hidden.has(key)?[]:profile[key].map(item=>pick(item,keys));
  if(hidden.has('contact'))for(const field of ['email','location','phone','linkedin','github','otherSocial'])out[field]='';
  if(hidden.has('home')){
    for(const field of ['role','intro','status','portrait','resume'])out[field]='';
    delete out.portraitCrop;delete out.widgets;
  }
  // Preserve order when re-opening an export so object key order cannot trigger a false conflict.
  return Object.fromEntries(Object.keys(profile).filter(k=>Object.hasOwn(out,k)).map(k=>[k,out[k]]));
}

function publicFiles(profile) {
  const files = new Set(siteFiles);
  const add = value => {
    if (!value || /^https?:\/\//i.test(value)) return;
    const file = value.replace(/^\.\//,'');
    if (!/^assets\/(?!\.)[^<>:"/\\|?*#%\x00-\x1f]+\.(?:jpe?g|png|webp|avif|pdf|docx|svg)$/i.test(file)) {
      throw new PublishError('Check your file paths. Use a file in assets/ or a full https:// link.');
    }
    files.add(file);
  };
  add(profile.portrait);
  add(profile.resume);
  for (const project of profile.projects) {
    add(project.image);
    for (const file of project.screenshots || []) add(file);
  }
  for (const cert of profile.certifications) {
    add(cert.link);
    add(cert.badge);
  }
  return [...files];
}

async function git(cwd,...args) {
  try {
    // Use only the account from the verified remote. Do not silently prompt for a different identity.
    const scope=['ls-remote','fetch','push'].includes(args[0])
      ? ['-c','credential.helper=','-c','credential.helper=manager','-c','credential.interactive=false','-c','http.extraHeader=']
      : [];
    const {stdout} = await run('git',['--literal-pathspecs', ...scope, ...args],{
      cwd,windowsHide:true,timeout:180000,
      env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_TRACE_CURL:'0',GIT_CURL_VERBOSE:'0',GCM_TRACE_SECRETS:'0'}
    });
    return stdout;
  } catch (error) {
    // Git output can include private settings and URLs. Return only known messages.
    const log = error.stderr || '';
    if (error.code==='ENOENT') throw new PublishError('Install Git for Windows, then restart Start Editor.cmd.');
    if (/non-fast-forward|fetch first|cannot lock ref|stale info/i.test(log))
      throw new PublishError('GitHub changed since the review. Check the branch before reviewing again.',409);
    if (/protected branch|repository rule|GH006|GH013/i.test(log))
      throw new PublishError('GitHub branch rules blocked a direct update to the selected branch. Check the repository rules.');
    if (/user.email|identity unknown|user.name/i.test(log))
      throw new PublishError('Set your Git name and email on this computer and try again.');
    if (/authentication|denied|403|401|username|credential|repository not found|cancel/i.test(log))
      throw new PublishError('Sign in to GitHub with an account that can push to this repository, then try again.',403);
    if (error.killed || /resolve host|connect|timed out|unable to access|network|SSL/i.test(log))
      throw new PublishError('Could not reach GitHub. Check your connection and the branch before trying again.',502);
    throw new PublishError('Git could not complete the update. Check your Git settings and access to the selected branch.',502);
  }
}

async function checkSaved(root,profile) {
  if (!profileFile.matches(await fs.readFile(path.join(root,'portfolio.js'),'utf8'),profile))
    throw new PublishError('The saved portfolio changed. Reload the editor and review it again.',409);
}

// Keep the public file layout stable for existing GitHub Pages sites.
function sourcePath(name) {
  return siteFiles.includes(name) && /\.(css|js)$/.test(name) && name!=='portfolio.js' ? 'site/'+name : name;
}

async function copyPublic(root,dir,profile,files) {
  const assets = await fs.lstat(path.join(root,'assets'));
  if (!assets.isDirectory()) throw new PublishError('The assets folder must be a local directory.');
  if (!(await fs.lstat(path.join(root,'site'))).isDirectory()) throw new PublishError('The site folder must be a local directory.');
  await fs.mkdir(path.join(dir,'assets'));
  for (const name of files) {
    const source = path.join(root,sourcePath(name));
    const stat = await fs.lstat(source).catch(()=>null);
    if (!stat?.isFile()) throw new PublishError('Missing file or shortcut: '+name+'. Check it in the editor.');
    const target = path.join(dir,name);
    if (name==='portfolio.js') await fs.writeFile(target,profileFile.serialize(profile));
    else if (name==='index.html') {
      const html=await fs.readFile(source,'utf8');
      await fs.writeFile(target,html.replace(/(src|href)="site\//g,'$1="'));
    } else if (name==='styles.css') {
      const css=await fs.readFile(source,'utf8');
      await fs.writeFile(target,css.replaceAll('url("../assets/', 'url("assets/'));
    } else await fs.copyFile(source,target);
  }
}
async function stage(root,dir,profile,files,base){
  await copyPublic(root,dir,profile,files);
  // Read the branch into the index only. Never check out remote files or stage removals.
  if(base)await git(dir,'read-tree','HEAD');
  await fs.writeFile(path.join(dir,'.git','info','attributes'),
    '* -text\n*.html text\n*.css text\n*.js text\n*.svg text\n*.txt text\n');
  for(let i=0;i<files.length;i+=40)
    await git(dir,'-c','core.safecrlf=false','add','--force','--',...files.slice(i,i+40));
  const changes = (await git(dir,'diff','--cached','--name-only','-z')).split('\0').filter(Boolean);
  if (changes.some(name=>!files.includes(name)))
    throw new PublishError('Unexpected file conflict in the GitHub repository. Check the files on the selected branch.');
  return changes;
}

async function openBranch(dir,remote,branch){
  await git(dir,'init','--quiet','--initial-branch='+branch);
  await git(dir,'remote','add','origin',remote);
  const refs=(await git(dir,'ls-remote','--heads','origin')).trim();
  if(!refs)return null;
  const ref='refs/heads/'+branch;
  if(!refs.split('\n').some(row=>row.trim().endsWith('\t'+ref)))
    throw new PublishError('Branch not found. Choose a branch that exists in this repository.');
  await git(dir,'fetch','--quiet','--no-tags','--depth=1','origin',ref);
  await git(dir,'update-ref','HEAD','FETCH_HEAD');
  return (await git(dir,'rev-parse','HEAD')).trim();
}

async function gitFile(dir,name,limit){
  const spec='HEAD:'+name;
  const size=Number(await git(dir,'cat-file','-s',spec));
  if(!size||size>limit)throw new PublishError('File exceeds the import limit or is empty: '+name);
  const {stdout}=await run('git',['cat-file','blob',spec],{cwd:dir,encoding:'buffer',windowsHide:true,maxBuffer:limit,timeout:30000});
  return stdout;
}

// A review owns one isolated snapshot. Only that exact snapshot can be confirmed.
function createPublisher(root,remote,branch='main',options={}) {
  let review, busy=false;
  async function discard() {
    if (!review) return;
    const {dir,timer}=review;
    review=null;
    clearTimeout(timer);
    await fs.rm(dir,{recursive:true,force:true,maxRetries:3});
  }
  async function prepare(savedProfile) {
    await checkSaved(root,savedProfile);
    const profile=publicProfile(savedProfile);
    const files=publicFiles(profile).filter(f=>!options.contentOnly||f==='portfolio.js'||!siteFiles.includes(f));
    await discard();
    const dir=await fs.mkdtemp(path.join(os.tmpdir(),'analyst-publish-'));
    try {
      const base=await openBranch(dir,remote,branch);
      if(Object.hasOwn(options,'head') && options.head!==base)
        throw new PublishError('This branch changed since you connected. Export your draft, then reopen the repository to review the latest version.',409);
      // Older renderers reject the additional palettes field and silently fall back to Classic.
      if(base && options.contentOnly && profile.appearance?.palettes){
        const script=await git(dir,'ls-tree','--name-only','HEAD','--','appearance.js');
        if(!script.trim()||!(await gitFile(dir,'appearance.js',256*1024)).includes('templatePalettes')){
          if(profile.appearance.template!=='classic'||Object.keys(profile.appearance.palettes).length)
            return {base,needsTemplate:true,changes:[]};
          // Preserve content-only edits on existing Classic sites with no inactive palettes.
          profile.appearance={...profile.appearance};
          delete profile.appearance.palettes;
        }
      }
      // A content-only update cannot activate a layout on an older renderer.
      if(base && options.contentOnly && profile.appearance?.template && profile.appearance.template!=='classic'){
        const files=(await git(dir,'ls-tree','--name-only','HEAD','--','appearance.js','styles.css')).trim().split('\n');
        if(files.length!==2||!(await gitFile(dir,'appearance.js',256*1024)).includes('dataset.template')
          ||!(await gitFile(dir,'styles.css',1024*1024)).includes('data-template='+profile.appearance.template))
          return {base,needsTemplate:true,changes:[]};
      }
      // A content-only update cannot install release support on an older site.
      if(base && options.contentOnly && profile.projects.some(p=>p.autoRelease)){
        const scripts=await git(dir,'ls-tree','--name-only','HEAD','--','releases.js');
        const compatible=scripts.trim() && (await gitFile(dir,'releases.js',256*1024)).includes('supportsWindowsDownloads');
        if(!compatible)return {base,needsTemplate:true,changes:[]};
      }
      const changes=await stage(root,dir,profile,files,base);
      if (!changes.length) return {base,changes};
      const id=randomUUID();
      const timer=setTimeout(()=>discard().catch(()=>{}),10*60*1000).unref();
      review={id,dir,timer,profile:savedProfile};
      return {id,base,changes};
    } finally {
      if (!review) await fs.rm(dir,{recursive:true,force:true,maxRetries:3});
    }
  }
  async function publish(action,body) {
    if (busy) throw new PublishError('A GitHub update is already in progress. Try again shortly.',409);
    busy=true;
    try {
      if (action==='review') return await prepare(body.profile);
      if (!review || body.id!==review.id)
        throw new PublishError('This review expired or was replaced. Review your changes again.',409);
      clearTimeout(review.timer);
      try {
        if (action==='cancel') return {};
        if (action!=='confirm') throw new PublishError('Unknown action.',400);
        const {dir,profile}=review;
        await checkSaved(root,profile);
        if(options.reviewer){
          const {login,id}=options.reviewer;
          await git(dir,'config','--local','user.name',login);
          await git(dir,'config','--local','user.email',id+'+'+login+'@users.noreply.github.com');
        }
        await git(dir,'commit','--quiet','-m','Update portfolio from Portfolio Studio');
        const commit=(await git(dir,'rev-parse','HEAD')).trim();
        await git(dir,'push','--no-follow-tags','origin','HEAD:refs/heads/'+branch);
        return {commit};
      } finally { await discard(); }
    } finally { busy=false; }
  }
  return {publish,discard};
}
module.exports={publicProfile,sourcePath,createPublisher,PublishError,publicFiles,siteFiles,copyPublic,checkSaved,openBranch,gitFile,git};
