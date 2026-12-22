// Distribution is opt-in by filename. Never copy the working draft or settings.
const fs=require('node:fs');
const path=require('node:path');
const files=[
  '.gitignore','README.md','CHANGELOG.md','package.json','bundle.cjs','Start Editor.cmd','data/starter.json',
  'docs/USER-MANUAL.md','docs/DOWNLOADS.md','docs/downloads.png','docs/desktop.png','docs/cover.png','docs/portfolio-studio.gif',
  'desktop/README.md','desktop/Build.ps1','desktop/Dependencies.ps1','desktop/.gitignore',
  'desktop/src/prepare.cjs','desktop/src/desktop.cjs','desktop/src/portable-git.cjs','desktop/src/Studio.cs','desktop/src/Studio.ico','desktop/src/app.manifest',
  'desktop/tests/Exercise.cs','desktop/tests/Git.cjs','desktop/tests/Smoke.ps1','desktop/tests/Window.ps1',
  'docs/editor.png','docs/github.png','docs/github-signin.png','docs/windows-guide.png','docs/windows-guide-mobile.png','docs/windows-launch-help.svg',
  'assets/mark.svg','assets/portrait.png','assets/jakarta.woff2','assets/jakarta-LICENSE.txt',
  'site/appearance.js','site/art.js','site/dashboards.js','site/sections.js','site/releases.js','site/site.js','site/styles.css','index.html',
  'editor.html','editor/editor.css','editor/releases.js','editor/editor.js','editor/section-editor.js','editor/crop-editor.js','shared/profile-file.js',
  'editor/uploads.js','editor/preview.js','editor/credentials.js','server/credential-import.cjs','server/read-certificate.ps1',
  'server.cjs','server/publish.cjs','server/accounts.cjs','server/studio.cjs','editor/studio.js','editor/studio.css',
  'tests/server.test.cjs','tests/credentials.test.cjs','tests/publish.test.cjs','tests/studio.test.cjs','tests/accounts.test.cjs','tests/distribution.test.cjs','tests/layout.test.cjs','tests/releases.test.cjs'
];
function bundle(){
  const dist=path.join(__dirname,'dist');
  fs.mkdirSync(dist,{recursive:true});
  const dest=fs.mkdtempSync(path.join(dist,'Portfolio-Studio-'));
  for(const name of files){
    const src=path.join(__dirname,name);
    if(!fs.lstatSync(src).isFile())throw Error('Expected a regular file: '+name);
    const target=path.join(dest,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(src,target,fs.constants.COPYFILE_EXCL);
  }
  console.log('Clean editor source saved to '+dest);
}
if(require.main===module)bundle();
module.exports=files;
