const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const files = require('../bundle.cjs');
const pkg = require('../package.json');
const root = path.resolve(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');

test('distribution includes the complete source and excludes personal state', () => {
  assert.equal(new Set(files).size,files.length);
  for (const name of files) {
    assert(!path.isAbsolute(name) && !name.split('/').includes('..'));
    assert(fs.lstatSync(path.join(root,name)).isFile(),name);
    assert(!/^(?:portfolio\.js|\.studio|\.env|dist\/|node_modules\/)/i.test(name),name);
    if (name.startsWith('assets/')) assert(['mark.svg','portrait.png','jakarta.woff2','jakarta-LICENSE.txt'].includes(path.basename(name)));
  }
  for (const dir of ['editor','site','server','shared','data','tests']) {
    for(const name of fs.readdirSync(path.join(root,dir))) {
      if(!/\.(?:c?js|css|json|ps1)$/.test(name))continue;
      const file = dir+'/'+name;
      assert(files.includes(file),file);
      if(dir==='tests')assert(pkg.scripts.test.includes(file),file);
    }
  }
});

test('release documentation points at the packaged version, files and sections', () => {
  for(const doc of ['README.md','docs/USER-MANUAL.md','CHANGELOG.md','docs/DOWNLOADS.md','desktop/README.md']){
    assert(files.includes(doc));
    const text=read(doc);
    assert(text.includes('v'+pkg.version),doc);
    if(['README.md','docs/USER-MANUAL.md'].includes(doc)){
      const online=text.includes('/releases/download/');
      const file='Portfolio-Studio-v'+pkg.version;
      const prefix=online?'/v'+pkg.version+'/'+file:file;
      assert(text.includes(prefix+'-Windows-x64.exe'),doc);
      assert(text.includes('Portfolio-Studio-v1.1.0.zip'),doc);
      assert(!text.includes(prefix+'.zip'),doc);
      assert(text.includes('SHA256SUMS.txt'),doc);
    }
    for(const [,href] of text.matchAll(/\]\(([^)]+)\)/g)){
      if(/^https?:/.test(href))continue;
      const [file,anchor]=href.split('#');
      const target=file?path.posix.join(path.posix.dirname(doc),file):doc;
      assert(files.includes(target) || files.some(name=>target.endsWith('/') && name.startsWith(target)),href);
      if(anchor){
        const headings=read(target).split('\n').filter(l=>l.startsWith('#')).map(l=>l.replace(/^#+ /,'').toLowerCase().replace(/[^a-z0-9 -]/g,'').replaceAll(' ','-'));
        assert(headings.includes(anchor),href);
      }
    }
  }
});
