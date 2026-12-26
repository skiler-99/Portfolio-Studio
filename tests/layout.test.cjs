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

test('classic remains the default and only known layouts are accepted',()=>{
  const a=require('../site/appearance.js');
  const target={dataset:{},style:{setProperty(){}}};
  a.apply(target,profile.appearance);
  assert.equal(target.dataset.template,'classic');
  for(const template of ['classic','editorial','spotlight']){
    const appearance={...profile.appearance,template};
    assert(require('../server.cjs').validProfile({...profile,appearance}));
    a.apply(target,appearance);
    assert.equal(target.dataset.template,template);
  }
  assert(!a.valid({...profile.appearance,template:'arbitrary'}));
});
test('resume uses plain ordered text and ignores hidden sections, media paths and empty lists',()=>{
  const {resumeContent,resumeDefinition}=require('../editor/resume.js');
  const sections=require('../site/sections.js').layout();
  const draft={...profile,sections,projects:[{...profile.projects[0],result:'Reduced processing time by 20%'}]};
  const text=()=>resumeDefinition(resumeContent(draft).rows).content.map(line=>line.text).join('\n');
  assert(text().includes('20%'));
  assert(text().includes(profile.email));
  assert(!text().includes('assets/'));
  assert(!text().includes('Education'));
  for(const s of sections)if(['projects','contact','home'].includes(s.id))s.visible=false;
  assert(!text().includes('20%')&&!text().includes(profile.email)&&!text().includes(profile.intro));
  assert(text().includes(profile.name));
});
test('role and framework aliases match offline icons with manual overrides',()=>{
  const vm=require('node:vm'),ctx={};
  vm.runInNewContext(fs.readFileSync(path.join(root,'site/art.js'),'utf8'),ctx);
  for(const [name,key] of Object.entries({'C++':'cplusplus','C#':'csharp','C':'c','React.js':'react','Node.js':'nodedotjs','NextJS':'nextdotjs','Figma':'figma','SQL Server':'mssql','Adobe Photoshop':'photoshop',SEO:'seo','Talent Acquisition':'recruiting'})){
    assert.equal(ctx.iconKey(name),key);
    assert(!ctx.logo(name).includes('undefined'));
  }
  assert.equal(ctx.iconKey('React',false,'python'),'python');
  assert(vm.runInNewContext('Object.keys(iconNames).length',ctx)>250);
});

test('desktop layouts survive profile serialization and all title families have artwork',()=>{
 const config=require('../site/appearance.js');
 const {validProfile}=require('../server.cjs');
 assert.equal(config.templates.length,15);
 for(const template of config.templates)assert(validProfile({...profile,appearance:{...profile.appearance,template}}));
 const ctx={};
 require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'site/art.js'),'utf8'),ctx);
 for(const [title,key] of Object.entries({'Mechanical Engineer':'blueprint','Full Stack Developer':'console','UX Designer':'prism','Filmmaker':'shutter','Financial Analyst':'ledger','Physician and Nurse':'pulse','Copywriter':'gazette','Architect':'forma','Educator':'chalk','Digital Marketer':'launch','Data Analyst':'data','Research Scientist':'orbit','Pastry Chef':'studio'})){
   assert.equal(ctx.careerFor(title,'classic','auto')[0],key);
 }
 assert.equal(ctx.careerFor('Developer','ledger','template')[0],'ledger');
});
test('editable resumes are local, protected by origin checks and separate from the public portfolio',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cv-test-'));
 const s=createServer(dir);s.listen(0,'127.0.0.1');await once(s,'listening');
 t.after(()=>{s.close();fs.rmSync(dir,{recursive:true,force:true})});
 const url='http://127.0.0.1:'+s.address().port;
 const request=(key,content,origin=url)=>fetch(url+'/api/resume',{method:'POST',body:JSON.stringify({key,content}),headers:{'Content-Type':'application/json',Origin:origin}});
 assert.equal((await request('a','private','https://example.org')).status,403);
 assert.equal((await request('a','private')).status,200);
 assert.equal((await (await request('a')).json()).content,'private');
 assert.deepEqual(await (await request('b')).json(),{});
 const {revision}=await (await request('a')).json();
 assert.equal((await request('a','stale draft')).status,409);
 const apply=content=>fetch(url+'/api/resume',{method:'POST',body:JSON.stringify({key:'a',content,revision}),headers:{'Content-Type':'application/json',Origin:url}});
 assert.equal((await apply('edited')).status,200);
 assert.equal((await apply('stale')).status,409);
 assert.equal((await (await request('a')).json()).content,'edited');
 const n=fs.readdirSync(path.join(dir,'.studio','resumes'))[0];
 assert.equal((await fetch(url+'/.studio/resumes/'+n)).status,404);
 assert(!publicFiles(profile).some(f=>f.includes('resumes')));
});
