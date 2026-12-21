const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {once} = require('node:events');
const {createServer} = require('../server.cjs');
const {snapshot} = require('../server/studio.cjs');
const {publicFiles, sourcePath} = require('../server/publish.cjs');
const profile = require('../data/starter.json');
const {serialize} = require('../shared/profile-file.js');
const root = path.resolve(__dirname, '..');
const refs = html => [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]);

test('the site, editor and preview resolve their local files without exposing private folders', async t => {
  const server = createServer(root);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const names = new Set(['index.html', 'editor.html', 'assets/jakarta.woff2']);
  for (const doc of ['index.html','editor.html','editor/preview.js']) {
    for (const name of refs(fs.readFileSync(path.join(root,doc),'utf8'))) {
      if (name !== 'portfolio.js' && !/^(https?:|#)/.test(name)) names.add(name);
    }
  }
  for (const name of names) {
    const response = await fetch(url + name);
    assert.equal(response.status, 200, name);
    await response.arrayBuffer();
  }
  for (const name of ['server/publish.cjs','data/starter.json','tests/layout.test.cjs','.studio/connection.json']) {
    assert.equal((await fetch(url + name)).status, 404, name);
  }
});

test('an export is self-contained and keeps the original public filenames', async t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-layout-'));
  t.after(() => fs.rmSync(tmp,{recursive:true,force:true}));
  const app = path.join(tmp,'sample');
  for (const name of publicFiles(profile)) {
    const src = sourcePath(name);
    const dest = path.join(app,src);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    if (name === 'portfolio.js') fs.writeFileSync(dest,serialize(profile));
    else fs.copyFileSync(path.join(root,src),dest);
  }
  const {dir} = await snapshot(app,tmp,profile);
  const html = fs.readFileSync(path.join(dir,'index.html'),'utf8');
  for (const name of refs(html)) assert(fs.statSync(path.join(dir,name)).isFile(),name);
  assert.match(fs.readFileSync(path.join(dir,'styles.css'),'utf8'),/url\("assets\/jakarta\.woff2"\)/);
  for (const name of ['site','editor','server','tests','.studio','editor.html']) {
    assert.equal(fs.existsSync(path.join(dir,name)),false,name);
  }
});
