const test=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {createServer}=require('../server.cjs');
const {createPublisher,sourcePath}=require('../server/publish.cjs');
const profileFile=require('../shared/profile-file.js');

test('only reviewed public files reach main, with stale and duplicate pushes blocked',async t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'analyst-test-'));
  const remote=path.join(tmp,'remote.git'),root=path.join(tmp,'editor');
  const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',windowsHide:true}).trim();
  const env={GIT_AUTHOR_NAME:'Test',GIT_AUTHOR_EMAIL:'test@example.com',
    GIT_COMMITTER_NAME:'Test',GIT_COMMITTER_EMAIL:'test@example.com',GIT_CONFIG_GLOBAL:path.join(tmp,'test.gitconfig')};
  const old={...process.env};
  Object.assign(process.env,env);
  t.after(()=>{
    for (const key of Object.keys(env)) {
      if (old[key]===undefined) delete process.env[key];
      else process.env[key]=old[key];
    }
    fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3});
  });
  git(tmp,'init','-q','-b','main','seed');
  const seed=path.join(tmp,'seed');
  fs.writeFileSync(path.join(seed,'CNAME'),'example.com');
  git(seed,'add','CNAME');
  git(seed,'commit','-qm','First');
  git(seed,'branch','old-portfolio');
  git(tmp,'clone','-q','--bare',seed,remote);
  const head=()=>git(remote,'rev-parse','main');
  const initial=head();
  fs.mkdirSync(path.join(root,'assets'),{recursive:true});
  const profile={name:'A',intro:'Test profile',role:'Analyst',email:'test@example.org',
    portrait:'assets/photo.png',resume:'assets/cv.pdf',skills:[],education:[],experience:[],
    projects:[{title:'A',summary:'Test',tools:'SQL',image:'assets/pic.webp',screenshots:['assets/extra 1.jpg']}],
    certifications:[{title:'C',issuer:'A',link:'assets/cert.pdf'},{title:'D',issuer:'B',link:'https://example.org',badge:'assets/badge.png'}]};
  const save=data=>fs.writeFileSync(path.join(root,'portfolio.js'),profileFile.serialize(data));
  const included=['appearance.js','art.js','dashboards.js','index.html','portfolio.js','releases.js','sections.js','site.js','styles.css',
    'assets/mark.svg','assets/jakarta.woff2','assets/jakarta-LICENSE.txt','assets/cv.pdf','assets/photo.png',
    'assets/pic.webp','assets/extra 1.jpg','assets/cert.pdf','assets/badge.png'];
  fs.mkdirSync(path.join(root,'site'));
  for(const name of [...included,'editor.js','server.cjs','assets/private.pdf','.env'])
    fs.writeFileSync(path.join(root,sourcePath(name)),name);
  save(profile);
  const server=createServer(root,createPublisher(root,pathToFileURL(remote).href));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const origin='http://127.0.0.1:'+server.address().port;
  const post=(action,body,from=origin)=>fetch(origin+'/api/publish/'+action,{
    method:'POST',headers:{origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)
  });
  const review=async data=>{
    const response=await post('review',{profile:data});
    const result=await response.json();
    assert.equal(response.status,200,result.error);
    return result;
  };
  assert.equal((await post('review',{profile},'https://example.org')).status,403);
  assert.equal((await post('confirm',{id:'fake'})).status,409);
  assert.equal((await post('review',{profile:{...profile,name:'Other'}})).status,409);
  const invalid={...profile,resume:'assets/../private.pdf'};
  save(invalid);
  assert.equal((await post('review',{profile:invalid})).status,422);
  save(profile);
  const cancelled=await review(profile);
  assert.equal((await post('cancel',cancelled)).status,200);
  assert.equal((await post('confirm',cancelled)).status,409);
  const stale=await review(profile);
  save({...profile,name:'Other'});
  assert.equal((await post('confirm',stale)).status,409);
  save(profile);
  const plan=await review(profile);
  assert.deepEqual(plan.changes.sort(),included.sort());
  assert.equal(head(),initial);
  assert.equal((await post('confirm',plan,'https://example.org')).status,403);
  const published=await (await post('confirm',plan)).json();
  assert.equal(published.commit,head(),published.error);
  assert.notEqual(head(),initial);
  assert.equal(git(remote,'rev-parse','old-portfolio'),initial);
  assert.deepEqual(git(remote,'ls-tree','-r','--name-only','main').split('\n').sort(),[...included,'CNAME'].sort());
  assert.equal((await post('confirm',plan)).status,409);
  assert.deepEqual((await review(profile)).changes,[]);
  const hidden={...profile,sections:require('../site/sections.js').layout().map(s=>({...s,visible:!['contact','projects'].includes(s.id)}))};
  save(hidden);
  const redacted=await review(hidden);
  assert.deepEqual(redacted.changes,['portfolio.js']);
  assert.equal((await post('confirm',redacted)).status,200);
  const result=profileFile.parse(git(remote,'show','main:portfolio.js'));
  assert.equal(result.email,'');
  assert.deepEqual(result.projects,[]);
  assert.equal(result.resume,profile.resume);
  const next={...profile,name:'B'};
  save(next);
  const change=await review(next);
  assert.deepEqual(change.changes,['portfolio.js']);
  // A concurrent push to main must win, even when it changes the same file.
  const other=path.join(tmp,'other');
  git(tmp,'clone','-q',remote,other);
  fs.writeFileSync(path.join(other,'portfolio.js'),'Remote edit');
  git(other,'commit','-qam','Concurrent update');
  git(other,'push','--quiet','origin','main');
  assert.equal((await post('confirm',change)).status,409);
  assert.equal(git(remote,'show','main:portfolio.js'),'Remote edit');
});
