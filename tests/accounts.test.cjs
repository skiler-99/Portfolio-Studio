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
    if(args[1]==='list')return 'Alice\r\nBob\r\n\n';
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
  const user=await accounts.select('Alice',true);
  assert.deepEqual(calls[0],['github','login','--username','Alice','--browser','--force']);
  assert.deepEqual(user,{login:'Alice',id:100});
  assert.equal(githubRemote(repo,user),'https://Alice@github.com/alice/alice.github.io.git');
  for(const name of ['-abc','--help','alice@example.com','alice\nhost=elsewhere','',null])
    await assert.rejects(accounts.select(name,true),/username/);
  await assert.rejects(accounts.select('Missing',false),/No saved/);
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

test('account switching persists only the public username and prevents stale tabs from connecting',async t=>{
  const root=await fs.mkdtemp(path.join(tmpdir(),'studio-account-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const {accounts,state,repo}=fixture();
  const create=()=>createStudio(root,()=>true,githubRemote,accounts);
  const studio=create();
  assert.deepEqual(await studio.run('signin',{account:'Alice'}),{account:'Alice'});
  assert.deepEqual(await studio.run('access',{...repo,account:'Alice'}),{account:'Alice',slug:repo.slug});
  state.login='Bob';
  await create().run('select',{account:'Bob'});
  assert.equal((await studio.run('status',{})).account,'Bob');
  await assert.rejects(studio.run('access',{...repo,account:'Alice'}),/selection/);
  assert.equal(JSON.parse(await fs.readFile(path.join(root,'.studio/github-account.json'),'utf8')),'Bob');
  await studio.run('forget',{});
  assert.equal((await create().run('status',{})).account,null);
});
