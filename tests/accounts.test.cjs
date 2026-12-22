const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {createAccounts}=require('../server/accounts.cjs');
const {githubRemote,createStudio,destination}=require('../server/studio.cjs');

function fixture(){
  const calls=[];
  const repo=destination('https://alice.github.io/');
  const state={login:'Alice',status:200,repo:{full_name:repo.slug,permissions:{push:true}}};
  async function manager(args,input){
    calls.push(args);
    if(args[0]==='get'){
      assert.equal(input,'protocol=https\nhost=github.com\nusername='+state.login+'\n\n');
      return 'password=demo-test-value\r\n';
    }
    assert.equal(args[1],'login');
  }
  async function api(url,opts){
    assert.equal(opts.redirect,'error');
    assert.equal(opts.headers.Authorization,'Bearer demo-test-value');
    assert(['https://api.github.com/user','https://api.github.com/repos/'+repo.slug].includes(url));
    return {ok:state.status===200,status:state.status,json:async()=>url.endsWith('/user')?
      {login:state.actual||state.login,id:100}:state.repo};
  }
  return {accounts:createAccounts(manager,api),calls,state,repo};
}

test('browser sign-in requests the named account and only returns the verified identity',async()=>{
  const {accounts,calls,repo}=fixture();
  const user=await accounts.signIn('Alice');
  assert.deepEqual(calls[0],['github','login','--username','Alice','--browser','--force']);
  assert.deepEqual(user,{login:'Alice',id:100});
  assert.equal(githubRemote(repo,user),'https://Alice@github.com/alice/alice.github.io.git');
  for(const name of ['-abc','--help','alice@example.com','alice\nhost=elsewhere','',null])
    await assert.rejects(accounts.signIn(name),/username/);
  assert(!calls.some(args=>args.includes('list')));
});

test('a cancelled browser login never falls back to a saved credential',async()=>{
  let attempts=0;
  const a=createAccounts(async args=>{
    attempts++;
    assert.equal(args[1],'login');
    throw new Error('Login cancelled');
  });
  await assert.rejects(a.signIn('Alice'),/cancelled/);
  assert.equal(attempts,1);
});

test('identity mismatch, stale authorization, API errors and read-only repositories fail closed',async()=>{
  const {accounts,state,repo}=fixture();
  const check=()=>accounts.verify('Alice',repo);
  assert.equal((await check()).login,'Alice');
  state.actual='Bob';
  await assert.rejects(check(),/different account/);
  delete state.actual;
  for(const status of [401,403,404,429,500]){
    state.status=status;
    await assert.rejects(check(),e=>!!e.status&&!e.message.includes('demo-test-value'));
  }
  state.status=200;
  state.repo.archived=true;
  await assert.rejects(check(),/archived/);
  state.repo.archived=false;
  state.repo.permissions.push=false;
  await assert.rejects(check(),/@Alice cannot push/);
  delete state.repo.permissions;
  await assert.rejects(check(),/cannot push/);
});

test('sign-in is session-only and cannot expose another tab, a legacy account or a previous destination',async t=>{
  const root=await fs.mkdtemp(path.join(tmpdir(),'studio-account-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const {accounts,state,repo,calls}=fixture();
  const create=()=>createStudio(root,()=>true,githubRemote,accounts);
  const studio=create();
  const dir=path.join(root,'.studio');
  await fs.mkdir(dir);
  await fs.writeFile(path.join(dir,'connection.json'),JSON.stringify(repo));
  assert.equal((await studio.run('status',{})).target,null);
  const first=await studio.run('signin',{account:'Alice'});
  assert.equal(first.target.slug,repo.slug);
  assert(first.sessionKey);
  assert.deepEqual(await fs.readdir(dir),['connection.json']);
  const auth={...repo,account:'Alice',sessionKey:first.sessionKey};
  assert.deepEqual(await studio.run('access',auth),{account:'Alice',slug:repo.slug});
  assert.equal((await studio.run('status',{})).account,null);
  await assert.rejects(studio.run('access',{...auth,sessionKey:undefined}),/Sign in/);
  await fs.writeFile(path.join(dir,'github-account.json'),JSON.stringify('Alice'));
  state.login='Bob';
  const second=await studio.run('signin',{account:'Bob'});
  assert.notEqual(second.sessionKey,first.sessionKey);
  assert.equal(second.target,null);
  await assert.rejects(studio.run('access',auth),/Sign in/);
  assert.equal((await create().run('status',second)).account,null);
  await studio.run('forget',first);
  assert.equal((await studio.run('status',second)).account,'Bob');
  await studio.run('forget',second);
  assert.equal((await studio.run('status',second)).account,null);
  assert(!calls.some(args=>args.includes('list')));
});

test('no HTTP account enumeration, previous username disclosure or silent selection',async t=>{
  const root=await fs.mkdtemp(path.join(tmpdir(),'studio-private-'));
  const server=require('../server.cjs').createServer(root);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{server.close();await fs.rm(root,{recursive:true,force:true})});
  const origin='http://127.0.0.1:'+server.address().port;
  const post=(action,from=origin)=>fetch(origin+'/api/studio/'+action,{method:'POST',
    headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify({account:'Alice'})});
  for(const name of ['accounts','select'])assert.equal((await post(name)).status,405);
  assert.equal((await post('signin','https://example.com')).status,403);
  const status=await post('status');
  assert.equal(status.headers.get('referrer-policy'),'no-referrer');
  assert.match(status.headers.get('content-security-policy'),/script-src 'self'/);
  assert.deepEqual(await status.json(),{target:null,account:null,browse:process.platform==='win32'});
  for(const name of ['.studio/connection.json','.studio/github-account.json','server/accounts.cjs']){
    assert.equal((await fetch(origin+'/'+name)).status,404);
  }
});
