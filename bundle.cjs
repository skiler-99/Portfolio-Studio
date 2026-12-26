// Distribution is opt-in by filename. Never copy the working draft or settings.
const fs=require('node:fs');
const path=require('node:path');
const files=[
  '.gitignore','README.md','CHANGELOG.md','package.json','bundle.cjs','Start Editor.cmd','data/starter.json',
  'docs/USER-MANUAL.md','docs/DOWNLOADS.md','docs/downloads.png','docs/desktop.png','docs/cover.png','docs/portfolio-studio.gif',
  'desktop/README.md','desktop/Build.ps1','desktop/Dependencies.ps1','desktop/.gitignore',
  'desktop/src/prepare.cjs','desktop/src/desktop.cjs','desktop/src/portable-git.cjs','desktop/src/Studio.cs','desktop/src/Studio.ico','desktop/src/app.manifest',
  'desktop/tests/Exercise.cs','desktop/tests/Git.cjs','desktop/tests/Smoke.ps1','desktop/tests/Window.ps1',
  'docs/appearance.png','docs/sharing.png','docs/orbit.png','docs/orbit-dark.png','docs/mobile.png','docs/pages.png','docs/editor.png','docs/editorial.png','docs/spotlight.png','docs/resume.png','docs/backups.png','docs/github.png','docs/github-signin.png','docs/windows-guide.png','docs/windows-guide-mobile.png','docs/windows-launch-help.svg',
  'assets/mark.svg','assets/portrait.png','assets/jakarta.woff2','assets/jakarta-LICENSE.txt',
  'site/appearance.js','site/art.js','site/dashboards.js','site/sections.js','site/releases.js','site/site.js','site/styles.css','index.html',
  'editor/resume.js','editor/vendor/simple-icons-LICENSE.md',
  'editor.html','editor/editor.css','editor/releases.js','editor/editor.js','editor/section-editor.js','editor/crop-editor.js','shared/profile-file.js',
  'editor/uploads.js','editor/preview.js','editor/workspace.js','editor/credentials.js','server/credential-import.cjs','server/read-certificate.ps1',
  'server.cjs','server/publish.cjs','server/accounts.cjs','server/studio.cjs','editor/studio.js','editor/studio.css',
  'tests/server.test.cjs','tests/credentials.test.cjs','tests/publish.test.cjs','tests/studio.test.cjs','tests/accounts.test.cjs','tests/distribution.test.cjs','tests/layout.test.cjs','tests/releases.test.cjs'
];
// Offline packages carry filenames instead of links that identify the release account.
function offlineDocs(text){
  const links=/\[([^\]\n]+)\]\(https:\/\/github\.com\/[a-z\d-]+\/Portfolio-Studio\/releases\/(download|tag)\/([^\s)]+)\)/gi;
  return text.replace(links,(_,label,kind,tail)=>{
    const name=tail.split('/').pop();
    if(kind==='tag'||label===name)return label;
    return label+' ('+name+')';
  });
}
function bundle(){
  const dist=path.join(__dirname,'dist');
  fs.mkdirSync(dist,{recursive:true});
  const dest=fs.mkdtempSync(path.join(dist,'Portfolio-Studio-'));
  for(const name of files){
    const src=path.join(__dirname,name);
    if(!fs.lstatSync(src).isFile())throw Error('Expected a regular file: '+name);
    const target=path.join(dest,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    if(name.endsWith('.md'))fs.writeFileSync(target,offlineDocs(fs.readFileSync(src,'utf8')),{flag:'wx'});
    else fs.copyFileSync(src,target,fs.constants.COPYFILE_EXCL);
  }
  return dest;
}
if(require.main===module)console.log('Clean editor source saved to '+bundle());
Object.defineProperty(files,'bundle',{value:bundle});
Object.defineProperty(files,'offlineDocs',{value:offlineDocs});
module.exports=files;
