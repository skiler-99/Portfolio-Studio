// Local editor only. The public portfolio remains a static site.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const {execFile}=require('node:child_process');
const profileFile = require('./shared/profile-file.js');
const releases = require('./site/releases.js');
const {parseLink,importCredential}=require('./server/credential-import.cjs');
const appearance = require('./site/appearance.js');
const sections = require('./site/sections.js');
const {PublishError}=require('./server/publish.cjs');
const {createStudio}=require('./server/studio.cjs');

const publicFiles = new Set(['index.html', 'editor.html', 'site/styles.css', 'editor/editor.css','site/appearance.js','site/sections.js','editor/section-editor.js',
  'portfolio.js', 'shared/profile-file.js', 'site/art.js', 'site/dashboards.js', 'site/releases.js','editor/releases.js','site/site.js', 'editor/editor.js','editor/uploads.js','editor/crop-editor.js','editor/preview.js','editor/workspace.js','editor/credentials.js','editor/studio.js','editor/studio.css','editor/resume.js']);
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.woff2':'font/woff2', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg',
  '.webp':'image/webp', '.svg':'image/svg+xml', '.pdf':'application/pdf', '.avif':'image/avif',
  '.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

function validProfile(data) {
  const text = (value) => typeof value === 'string' && value.trim().length > 0;
  if(!data||!text(data.name)||(data.sections!==undefined&&!sections.valid(data.sections)))return false;
  const hidden=id=>data.sections?.some(row=>row.id===id&&!row.visible);
  for(const key of ['role','intro','portrait','email']){
    if(!text(data[key])&&!(data[key]===''&&hidden(key==='email'?'contact':'home')))return false;
  }
  const lists = {
    skills:['name'], projects:['title','tools','summary'], experience:['title','organization'],
    education:['title','organization'], certifications:['title','issuer']
  };
  for (const [key, fields] of Object.entries(lists)) {
    if (!Array.isArray(data[key]) || !data[key].every(item =>
      item && fields.every(field => text(item[field])) &&
      Object.entries(item).every(([k,v]) => {
        if (key === 'projects' && k === 'autoRelease')
          return typeof v === 'boolean' && (!v || !!releases.repository(item.link));
        if (key === 'projects' && k === 'screenshots') return Array.isArray(v) && v.every(text);
        return k === 'current' ? typeof v === 'boolean' : typeof v === 'string';
      })
    )) return false;
  }
  return Object.entries(data).every(([k,v]) => {
    if (k === 'appearance') return appearance.valid(v);
    if (k === 'sections') return sections.valid(v);
    if (k === 'portraitCrop') {
      const inRange = (n,min,max) => Number.isFinite(n) && n >= min && n <= max;
      return v != null && Object.keys(v).length === 3 && inRange(v.zoom,1,4)
        && inRange(v.x,0,100) && inRange(v.y,0,100);
    }
    return Object.hasOwn(lists,k) || typeof v === 'string';
  });
}

function prepareUploads(root, data, uploads) {
  if (!Array.isArray(uploads)) return null;
  const allowed = new Map([[data.portrait,'portrait'],[data.resume,'resume']]);
  for (const project of data.projects) {
    for (const file of [project.image,...(project.screenshots || [])]) allowed.set(file,'image');
  }
  for (const cert of data.certifications) {
    allowed.set(cert.link,'link');
    if(cert.badge)allowed.set(cert.badge,'image');
  }
  const files = [];
  let size = 0;
  for (const upload of uploads) {
    if (typeof upload?.path !== 'string' || typeof upload.content !== 'string') return null;
    const match = /^assets\/(portrait|resume|image|link)-[a-f0-9-]{36}\.([a-z]+)$/.exec(upload.path);
    if (!match || allowed.get(upload.path) !== match[1]) return null;
    allowed.delete(upload.path);
    const bytes = Buffer.from(upload.content,'base64');
    size += bytes.length;
    if (size > profileFile.maxBatch || !profileFile.validFile(match[1],match[2],bytes)) return null;
    files.push({target:path.join(root,upload.path),bytes});
  }
  return files;
}

function saveProfile(root, body) {
  let request;
  try { request = JSON.parse(body); } catch { return 400; }
  if (!validProfile(request?.data)) return 400;
  if (Buffer.byteLength(profileFile.serialize(request.data))>2*1024*1024)return 413;
  const target = path.join(root, 'portfolio.js');
  // Keep the comparison and rename together so two saves cannot interleave.
  if (!profileFile.matches(fs.readFileSync(target,'utf8'), request.previous)) return 409;
  const files = prepareUploads(root, request.data, request.uploads ?? []);
  if (!files) return 422;
  if(files.length&&!fs.lstatSync(path.join(root,'assets')).isDirectory())return 422;
  const temp = target + '.' + randomUUID() + '.tmp';
  const created = [];
  try {
    for (const file of files) {
      const fd = fs.openSync(file.target,'wx');
      created.push(file.target);
      try { fs.writeFileSync(fd,file.bytes); } finally { fs.closeSync(fd); }
    }
    fs.writeFileSync(temp, profileFile.serialize(request.data), {flag:'wx'});
    fs.renameSync(temp, target);
  } catch (error) {
    for (const file of created) fs.rmSync(file,{force:true});
    throw error;
  } finally {
    fs.rmSync(temp, {force:true});
  }
  return 204;
}

async function readCertificate(bytes) {
  if(process.platform!=='win32')return '';
  const script=await fs.promises.readFile(path.join(__dirname,'server/read-certificate.ps1'),'utf8');
  return new Promise(resolve=>{
    const child=execFile('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],
      {windowsHide:true,timeout:20000,maxBuffer:128*1024},(error,output)=>resolve(error?'':output.trim()));
    child.stdin.on('error',()=>resolve(''));
    child.stdin.end(bytes);
  });
}

function createServer(root = __dirname, publisher = null) {
  const studio=createStudio(root,validProfile);
  let scanning=false;
  const server=http.createServer(async (req,res) => {
    const finish = (code,body) => {
      res.statusCode = code;
      res.end(body);
    };
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy',"base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; connect-src 'self' https://api.github.com; frame-src 'self' about:");
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    const host = req.headers.host;
    if (!['127.0.0.1','localhost'].some(name => host === name + ':' + req.socket.localPort)) return finish(403);
    try {
      if(req.url==='/api/certificate'){
        if(req.method!=='POST')return finish(405);
        if(req.headers.origin!=='http://'+host)return finish(403);
        if(req.headers['content-type']!=='application/octet-stream')return finish(415);
        const parts=[];
        let length=0;
        for await(const part of req){
          length+=part.length;
          if(length>profileFile.maxFile)return finish(413);
          parts.push(part);
        }
        const bytes=Buffer.concat(parts);
        if(!profileFile.formats.link.some(ext=>profileFile.validFile('link',ext,bytes)))return finish(422);
        if(scanning)return finish(429);
        scanning=true;
        try {
          res.setHeader('Content-Type','text/plain; charset=utf-8');
          return finish(200,await readCertificate(bytes));
        } finally {scanning=false;}
      }
      const publishing=/^\/api\/publish\/(review|confirm|cancel)$/.exec(req.url);
      const management=/^\/api\/studio\/(status|signin|forget|access|connect|reconnect|open|disconnect|export|folder|browse|backups|backup|restore)$/.exec(req.url);
      const importing=req.url==='/api/credential';
      if (management || importing || publishing || req.url === '/api/resume' || req.url === '/api/profile' || req.url === '/api/profile?uploads') {
        if (req.method !== 'POST') return finish(405);
        if (req.headers.origin !== 'http://' + host) return finish(403);
        if (req.headers['content-type'] !== 'application/json') return finish(415);
        let size = 0;
        const chunks = [];
        for await (const chunk of req) {
          size += chunk.length;
          if(importing && size>4096)return finish(413);
          if(req.url==='/api/resume'&&size>3*1024*1024)return finish(413);
          if (size > 2 * 1024 * 1024 + (publishing || management ? 0 : 4 * profileFile.maxBatch / 3)) return finish(413);
          chunks.push(chunk);
        }
        const text=Buffer.concat(chunks).toString('utf8');
        if(req.url==='/api/resume'){
          if(studio.busy)return finish(409);
          let draft;
          try{draft=JSON.parse(text)}catch{return finish(400)}
          if(typeof draft?.key!=='string'||draft.key.length>4096)return finish(400);
          const folder=path.join(root,'.studio','resumes');
          const id=require('node:crypto').createHash('sha256').update(draft.key).digest('hex');
          const file=path.join(folder,id+'.json');
          res.setHeader('Content-Type','application/json');
          for(const dir of [path.join(root,'.studio'),folder]){
            if(!fs.existsSync(dir))fs.mkdirSync(dir,{mode:0o700});
            if(!fs.lstatSync(dir).isDirectory())return finish(409);
          }
          const exists=fs.existsSync(file);
          if(exists&&!fs.lstatSync(file).isFile())return finish(409);
          const revision=text=>require('node:crypto').createHash('sha256').update(text).digest('hex');
          const previous=exists?fs.readFileSync(file,'utf8'):null;
          if(!Object.hasOwn(draft,'content')){
            if(!exists)return finish(200,'{}');
            return finish(200,JSON.stringify({content:previous,revision:revision(previous)}));
          }
          if(typeof draft.content!=='string'||Buffer.byteLength(draft.content)>1024*1024)return finish(413);
          if((draft.revision??null)!==(exists?revision(previous):null))return finish(409);
          const tmp=file+'.'+randomUUID()+'.tmp';
          try{
            fs.writeFileSync(tmp,draft.content,{mode:0o600,flag:'wx'});
            fs.renameSync(tmp,file);
          }finally{fs.rmSync(tmp,{force:true})}
          return finish(200,JSON.stringify({revision:revision(draft.content)}));
        }
        if(importing){
          res.setHeader('Content-Type','application/json; charset=utf-8');
          let link;
          try{link=parseLink(JSON.parse(text)?.link)}catch{return finish(400)}
          if(!link)return finish(422,JSON.stringify({error:'Use a public Credly badge or NetCredential verification link.'}));
          try{
            const result=await importCredential(link,undefined,details=>{
              res.setHeader('Content-Type','application/x-ndjson; charset=utf-8');
              res.write(JSON.stringify(details)+'\n');
            });
            return res.end(JSON.stringify(result.badge||null));
          }catch{
            if(res.headersSent)return res.end('null');
            return finish(502,JSON.stringify({error:'Unable to read the credential. Check that it is public, retry or enter the details manually.'}));
          }
        }
        if (publishing || management) {
          res.setHeader('Content-Type','application/json');
          let body;
          try { body=JSON.parse(text); } catch { return finish(400); }
          const action=(publishing||management)[1];
          if(!body || (['connect','reconnect','open','folder','export','review','backup','restore'].includes(action)&&!validProfile(body.profile)))return finish(400);
          if(['cancel','confirm'].includes(action)&&typeof body.id!=='string')return finish(400);
          try {
            return finish(200,JSON.stringify(await (publishing && publisher?publisher.publish(action,body):studio.run(action,body))));
          } catch(error) {
            if (error instanceof PublishError) return finish(error.status,JSON.stringify({error:error.message}));
            return finish(500,JSON.stringify({error:'Could not prepare the portfolio. Check file access and free space.'}));
          }
        }
        if(studio.busy)return finish(409);
        const code = saveProfile(root, text);
        if (code === 204) res.setHeader('X-Portfolio-Saved','yes');
        return finish(code);
      }
      if (!['GET','HEAD'].includes(req.method)) return finish(405);
      const file = decodeURIComponent(req.url.split('?')[0].slice(1)) || 'index.html';
      const ext = path.extname(file).toLowerCase();
      const asset = /^assets\/(?!\.)[^/\\:\x00-\x1f]+$/.test(file) && Object.hasOwn(types,ext)
        && !['.html','.css','.js'].includes(ext);
      if (!publicFiles.has(file) && !asset) return finish(404);
      if(asset && ext==='.svg')res.setHeader('Content-Security-Policy',"sandbox; default-src 'none'; style-src 'unsafe-inline'");
      const target=path.join(root,file);
      if(!(await fs.promises.lstat(target)).isFile())return finish(404);
      if(asset&&!(await fs.promises.lstat(path.join(root,'assets'))).isDirectory())return finish(404);
      let content=await fs.promises.readFile(target);
      // Accept only Studio's data assignment, never execute arbitrary file contents.
      if(file==='portfolio.js'){
        const profile=profileFile.parse(content.toString('utf8'));
        if(!validProfile(profile))return finish(422);
        content=profileFile.serialize(profile);
      }
      res.setHeader('Content-Type',types[ext]);
      finish(200,content);
    } catch (error) {
      finish(error.code === 'ENOENT' ? 404 : error instanceof URIError ? 400 : 500);
    }
  });
  server.on('close',()=>{studio.discard().catch(()=>{});publisher?.discard().catch(()=>{})});
  return server;
}

module.exports = {createServer,validProfile};
if (require.main === module) {
  const local=path.join(__dirname,'portfolio.js');
  if(!fs.existsSync(local))fs.writeFileSync(local,profileFile.serialize(require('./data/starter.json')),{flag:'wx'});
  const port=Number(process.env.PORTFOLIO_PORT||4180);
  const url = 'http://127.0.0.1:'+port+'/editor.html';
  const folder = fs.statSync(__dirname, {bigint:true});
  const folderId = folder.dev + '-' + folder.ino;
  const openEditor = () => {
    if (process.argv.includes('--open') && process.platform === 'win32') {
      require('node:child_process').spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true});
    }
  };
  const server = createServer();
  server.on('error',error => {
    if (error.code !== 'EADDRINUSE') throw error;
    http.get(url, res => {
      res.resume();
      if (res.headers['x-portfolio-editor'] === folderId) openEditor();
      else {
        console.error('Port '+port+' is occupied. Close the other editor or set PORTFOLIO_PORT.');
        process.exitCode = 1;
      }
    });
  });
  server.prependListener('request',(_,res)=>res.setHeader('X-Portfolio-Editor',folderId));
  server.listen(port,'127.0.0.1',()=>{
    console.log('Portfolio Studio at ' + url + '\nKeep this window open while editing. Press Ctrl+C to stop.');
    openEditor();
  });
}
