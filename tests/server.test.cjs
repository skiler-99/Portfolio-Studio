const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const { createServer } = require('../server.cjs');
const profileFile = require('../shared/profile-file.js');
const appearance = require('../site/appearance.js');
const sections = require('../site/sections.js');

test('layout defaults, reordering and hiding preserve records and skip empty sections',()=>{
  const data={skills:[{}],projects:[{title:'Sample'}],experience:[],education:[{}],certifications:[]};
  assert.deepEqual(sections.visibleIds(data),['home','skills','projects','education','contact']);
  data.sections=sections.layout().reverse();
  data.sections.find(row=>row.id==='projects').visible=false;
  assert.deepEqual(sections.visibleIds(data),['contact','education','skills','home']);
  assert.equal(data.projects[0].title,'Sample');
  const copy=sections.layout(data.sections);
  copy.forEach(row=>row.visible=false);
  assert.deepEqual(sections.visibleIds({...data,sections:copy}),[]);
  assert.equal(data.sections[0].visible,true);
});
const { randomUUID } = require('node:crypto');

test('appearance falls back for older profiles and keeps lettering visible with matching colors',()=>{
  const vars={};
  const root={dataset:{},style:{setProperty:(name,val)=>{vars[name]=val}}};
  appearance.apply(root,undefined);
  assert.equal(root.dataset.theme,'light');
  assert.equal(vars['--accent'],'#2261f6');
  const custom={...appearance.defaults,light:{background:'#ffffff',text:'#ffffff',accent:'#ffffff'}};
  appearance.apply(root,custom);
  assert.notEqual(vars['--ink'],vars['--page']);
  assert.notEqual(vars['--blue'],vars['--page']);
  assert.equal(vars['--accent'],'#ffffff');
  assert.equal(vars['--on-accent'],'#000000');
  assert.equal(custom.light.text,'#ffffff');
});

test('saving uploads checks file type and destination, preserves previous assets and serves the new files', async t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-upload-'));
  const assets = path.join(folder,'assets');
  fs.mkdirSync(assets);
  const file = path.join(folder,'portfolio.js');
  const before = {
    name:'Test',role:'Analyst',intro:'Test profile',portrait:'test.png',email:'test@example.com',
    skills:[],projects:[],experience:[],education:[],certifications:[]
  };
  fs.writeFileSync(file,profileFile.serialize(before));
  const server = createServer(folder);
  t.after(()=>{
    server.close();
    for (const asset of fs.readdirSync(assets)) fs.unlinkSync(path.join(assets,asset));
    fs.rmdirSync(assets);
    fs.unlinkSync(file);
    fs.rmdirSync(folder);
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port;
  const upload = (field,ext) => ({
    path:'assets/'+field+'-'+randomUUID()+'.'+ext,
    content:ext==='png'?'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=':Buffer.from('%PDF-1.4\n%%EOF').toString('base64')
  });
  const files=[upload('portrait','png'),upload('resume','pdf'),upload('image','png'),upload('image','png'),upload('link','pdf'),upload('image','png')];
  const [portrait,resume,image,extra,link,badge]=files.map(f=>f.path);
  const data={...before,portrait,resume,projects:[{title:'Sales',summary:'Report',tools:'SQL',image,screenshots:[extra]}],
    certifications:[{title:'Test',issuer:'Example',link,badge}]};
  const post=async(uploads,previous=before)=>(await fetch(url+'/api/profile?uploads',{
    method:'POST',headers:{origin:url,'Content-Type':'application/json'},
    body:JSON.stringify({previous,data,uploads})
  })).status;
  assert.equal(await post([{path:portrait,content:files[1].content}]),422);
  assert.equal(await post([{...files[0],path:'../portfolio.js'}]),422);
  assert.equal(await post(files,{...before,name:'Stale'}),409);
  assert.deepEqual(fs.readdirSync(assets),[]);
  assert.equal(await post(files),204);
  assert.equal(fs.readFileSync(file,'utf8'),profileFile.serialize(data));
  for(const entry of files){
    const result=await fetch(url+'/'+entry.path);
    assert.equal(result.headers.get('content-type'),entry.path.endsWith('.pdf')?'application/pdf':'image/png');
    assert.equal(Buffer.from(await result.arrayBuffer()).toString('base64'),entry.content);
  }
  assert.equal(await post(files,data),500);
  assert.equal(fs.readdirSync(assets).length,6);
});

test('direct saves are persistent and reject stale, malformed or cross-origin updates', async t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-test-'));
  const file = path.join(folder, 'portfolio.js');
  const previous = {
    name:'Test', role:'Analyst', intro:'Test profile', portrait:'test.png', email:'test@example.com',
    skills:[], projects:[], experience:[], education:[], certifications:[]
  };
  fs.writeFileSync(file,profileFile.serialize(previous));
  const server = createServer(folder);
  t.after(() => {
    server.close();
    fs.unlinkSync(file);
    fs.rmdirSync(folder);
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const url = 'http://127.0.0.1:' + server.address().port;
  const save = async (data,base=previous,origin=url) => (await fetch(url+'/api/profile',{
    method:'POST', headers:{origin,'Content-Type':'application/json'},
    body:JSON.stringify({previous:base,data})
  })).status;
  const settings={...appearance.defaults,theme:'dark',headingFont:'georgia',bodyFont:'system',
    dark:{accent:'#42eBA7',background:'#19101a',text:'#fff9ff'}};
  const layout=sections.layout().reverse();
  layout[0].visible=false;
  const updated = {...previous,name:'A “quoted” name',skills:[{name:'SQL'}],portraitCrop:{zoom:1.75,x:0,y:78.25},appearance:settings,sections:layout};
  for(const invalid of [null,{},'home',[],layout.slice(1),[layout[1],...layout.slice(1)],
    [{id:'other',visible:true},...layout.slice(1)],[{id:'contact',visible:'false'},...layout.slice(1)]]){
    assert.equal(await save({...updated,sections:invalid}),400);
  }
  for(const invalid of [null,{},'dark',{...settings,theme:'other'},{...settings,headingFont:'constructor'},
    {...settings,bodyFont:['arial']},{...settings,light:null},{...settings,dark:{...settings.dark,accent:'red'}},
    {...settings,light:{...settings.light,text:'url(test)'}}]){
    assert.equal(await save({...updated,appearance:invalid}),400);
  }
  for(const portraitCrop of [null,{},'invalid',{zoom:0.99,x:50,y:50},{zoom:5,x:10,y:10},
    {zoom:2,x:-1,y:1},{zoom:1,x:2,y:101},{zoom:2,x:'50',y:100}]){
    assert.equal(await save({...updated,portraitCrop}),400);
  }
  assert.equal(await save(updated,previous,'https://example.org'),403);
  assert.equal(await save({...updated,skills:null}),400);
  assert.equal(await save(updated),204);
  assert.equal(await save(previous),409);
  assert.equal(await (await fetch(url+'/portfolio.js')).text(),profileFile.serialize(updated));
  assert.equal(await save(previous,updated),204);
  assert.equal(fs.readFileSync(file,'utf8'),profileFile.serialize(previous));
});

test('local server only serves a validated profile assignment',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'studio-integrity-'));
  const s=createServer(dir);s.listen(0,'127.0.0.1');await once(s,'listening');
  t.after(()=>{s.close();fs.rmSync(dir,{recursive:true,force:true})});
  const file=path.join(dir,'portfolio.js');
  const url='http://127.0.0.1:'+s.address().port+'/portfolio.js';
  const valid=profileFile.serialize(require('../data/starter.json'));
  for(const invalid of ['not a profile',valid+'extra contents','window.portfolio = {};']){
    fs.writeFileSync(file,invalid);
    assert.equal((await fetch(url)).status,422);
    assert.equal(fs.readFileSync(file,'utf8'),invalid);
  }
  fs.writeFileSync(file,valid);
  assert.equal(await (await fetch(url)).text(),valid);
});
