// Build a desktop copy using only the web editor's distribution allowlist.
const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(__dirname,'../..');
const files = require(path.join(base,'bundle.cjs')).filter(p =>
  /^(assets|site|shared|editor|server|data)\//.test(p) ||
  ['server.cjs','index.html','editor.html','package.json'].includes(p)).filter(p=>!p.startsWith('editor/vendor/'));
const version = require(path.join(base,'package.json')).version;
function change(src,before,after){
  if(!src.includes(before))throw Error('Desktop integration point missing: '+before);
  return src.replace(before,after);
}
for(const p of files){
  const dest=path.resolve('build/app',p);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(path.join(base,p),dest);
  if(p==='package.json')fs.writeFileSync(dest,JSON.stringify({name:'portfolio-studio',version}));
  if(!/\.(cjs|js|html)$/.test(p))continue;
  let s=fs.readFileSync(dest,'utf8').replaceAll('Start Editor.cmd','Portfolio Studio');
  if(p==='editor.html')s=change(s,'File and GitHub tools save edits locally first. Review your changes before publishing.',
    'Desktop v'+version+' · Changes stay local until you publish.');
  if(p==='editor/studio.js'){
    s=change(s,'Finish signing in through your browser.','First use downloads portable Git (53 MB). Finish signing in through your browser.');
  }
  if(p==='editor/editor.js')s=change(s,'Saved to portfolio.js.', 'Saved on this computer.');
  if(p==='server/accounts.cjs'){
    s=change(s,"const git='git';","const git=await require('./portable-git.cjs')().catch(()=>{throw new PublishError('Could not prepare portable Git. Check your network and try again.')});");
    s=change(s,'Install Git and Git Credential Manager, then reopen the editor.', 'Could not start the built-in Git account manager. Reopen Portfolio Studio and retry.');
  }
  if(p==='server/publish.cjs'){
    const useGit = "await require('./portable-git.cjs')().catch(()=>{throw new PublishError('Could not prepare portable Git. Check your connection and free space, then retry or choose Export files.')})";
    s=change(s,"await run('git',['--literal-pathspecs'", "await run("+useGit+",['--literal-pathspecs'");
    s=change(s,"await run('git',['cat-file'", "await run("+useGit+",['cat-file'");
    s=change(s,'Install Git for Windows, then restart Portfolio Studio.','Reopen Portfolio Studio to retry the GitHub connection.');
    s=change(s,"        await git(dir,'commit'",[
      "        for(const [key,value] of [['user.name','Portfolio Studio'],['user.email','portfolio-studio@localhost']]){",
      "          const existing=await git(dir,'config','--get',key).catch(()=> '');",
      "          if(!existing.trim())await git(dir,'config','--local',key,value);",
      "        }",
      "        await git(dir,'commit'"
    ].join('\n'));
  }
  fs.writeFileSync(dest,s);
}
fs.writeFileSync('build/files.json',JSON.stringify(files,null,2)+'\n');
