// Distribution is opt-in by filename. Never copy the working draft or settings.
const fs=require('node:fs');
const path=require('node:path');
const files=[
  '.gitignore','README.md','package.json','bundle.cjs','Start Editor.cmd','starter.json',
  'docs/editor.png','docs/github.png',
  'assets/mark.svg','assets/portrait.png','assets/jakarta.woff2','assets/jakarta-LICENSE.txt',
  'appearance.js','art.js','dashboards.js','sections.js','site.js','styles.css','index.html',
  'editor.html','editor.css','editor.js','section-editor.js','crop-editor.js','profile-file.js',
  'uploads.js','preview.js','credentials.js','credential-import.cjs','read-certificate.ps1',
  'server.cjs','publish.cjs','studio.cjs','studio.js','studio.css',
  'server.test.cjs','credentials.test.cjs','publish.test.cjs','studio.test.cjs'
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
