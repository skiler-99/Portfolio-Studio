const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {validProfile}=require('../server.cjs');
const sample=require('../data/starter.json');
const code=fs.readFileSync(path.join(__dirname,'../site/releases.js'),'utf8');
const slug='Ada/Charts';
const url='https://github.com/'+slug;
const tag='v1.3.2';
const zip='Charts-'+tag+'.zip';
const asset=name=>({state:'uploaded',size:123,name,browser_download_url:url+'/releases/download/'+tag+'/'+name});
const data={draft:false,prerelease:false,tag_name:tag,assets:[asset(zip)]};

function fixture(storage=new Map()){
  let now=1000;
  const f={response:data,requests:[],module:{},URL,AbortController,setTimeout,clearTimeout,
    advance(){now+=300001},Date:{now:()=>now},
    localStorage:{getItem:key=>storage.get(key),setItem:(key,v)=>storage.set(key,v)},
    fetch:async (url,options)=>{
      f.requests.push({url,options});
      if(f.offline)throw new Error('offline');
      return {ok:!f.status,status:f.status||200,json:async()=>f.response};
    }
  };
  vm.runInNewContext(code,f);
  return Object.assign(f,f.module.exports);
}

test('release tracking is optional and only accepts public GitHub repository URLs',async()=>{
  const f=fixture();
  assert(validProfile(sample));
  const project={...sample.projects[0],link:url,autoRelease:true};
  const profile={...sample,projects:[project]};
  assert(validProfile(profile));
  assert.equal(f.repository(url+'.git/'),slug);
  assert.equal(f.repository(url+'/'),slug);
  for(const link of ['',url+'/tree/main','https://example.org/a/b','http://github.com/a/b',
    'https://github.com/owner/..','https://token@github.com/a/b',url+'?secret=1',url+'#x']){
    assert.equal(f.repository(link),null);
    assert(!validProfile({...profile,projects:[{...project,link}]}));
  }
  assert(!validProfile({...profile,projects:[{...project,autoRelease:'true'}]}));
  assert.equal(await f.refresh('../other'),null);
  assert.equal(f.requests.length,0);
});

test('requests coalesce per repository, recheck after five minutes and keep releases separate',async()=>{
  const f=fixture();
  await Promise.all([f.refresh(slug),f.refresh(slug.toLowerCase())]);
  assert.equal(f.requests.length,1);
  assert.equal(f.requests[0].url,'https://api.github.com/repos/'+slug+'/releases/latest');
  assert.equal(f.requests[0].options.credentials,'omit');
  assert.equal(f.current(slug).url,asset(zip).browser_download_url);
  f.response={...data,tag_name:'v2',assets:[]};
  const other=await f.refresh('Bob/Tool');
  assert.equal(other.release.url,'https://github.com/Bob/Tool/archive/refs/tags/v2.zip');
  assert.equal((await f.refresh(slug)).release.tag,tag);
  f.advance();
  assert.equal((await f.refresh(slug)).release.tag,'v2');
  assert.equal(f.requests.length,3);
});

test('prefer a matching package, then a sole ZIP, otherwise name the source archive',async()=>{
  const f=fixture();
  for(const [assets,chosen] of [
    [[asset('Charts-v1.3.2-Windows-x64.exe'),asset(zip),asset('SHA256SUMS.txt')],zip],
    [[asset('other.zip'),asset(zip)],zip],[[asset('portable.zip')],'portable.zip'],
    [[asset('a.zip'),asset('b.zip')],null],[[],null],[[asset('guide.pdf')],null],
    [[{...asset(zip),state:'starter'}],null]
  ]){
    f.response={...data,assets};
    const {release}=await f.refresh(slug,true);
    assert.equal(release.source,!chosen);
    assert.equal(release.url,chosen?asset(chosen).browser_download_url:url+'/archive/refs/tags/'+tag+'.zip');
  }
});

test('drafts, prereleases, invalid responses and links to other origins are ignored',async()=>{
  const f=fixture();
  for(const bad of [{draft:true},{prerelease:true},{assets:null},{tag_name:'../bad'},{tag_name:'<svg>'},
    {assets:[{...asset(zip),browser_download_url:'https://example.org/x.zip'}]}]){
    f.response={...data,...bad};
    assert.equal((await f.refresh(slug,true)).release,null);
  }
  f.status=404;
  assert.match((await f.refresh(slug,true)).error,/No public stable release/);
});

test('rate limiting, offline use and disabled storage do not break project details',async()=>{
  const storage=new Map();
  const a=fixture(storage);
  await a.refresh(slug);
  const b=fixture(storage);
  b.status=403;
  assert.equal((await b.refresh(slug)).release.tag,tag);
  b.offline=true;
  assert.equal((await b.refresh(slug,true)).release.url,asset(zip).browser_download_url);
  assert.equal((await b.refresh('Nobody/Other')).release,null);
  const c=fixture();
  c.localStorage.getItem=c.localStorage.setItem=()=>{throw new Error('blocked')};
  assert.equal((await c.refresh(slug)).release.tag,tag);
});

test('a new tag replaces both assets atomically, with portable offline defaults', async()=>{
  const f=fixture();
  const exe=asset('Charts-'+tag+'-Windows-x64.exe');
  f.response={...data,assets:[asset('other.exe'),exe,asset(zip)]};
  const result=(await f.refresh(slug)).release;
  assert.equal(result.windows,exe.browser_download_url);
  assert.equal(result.notes,url+'/releases/tag/'+tag);
  assert.equal(result.exeBytes,123);
  assert.equal(result.x64,true);
  assert.equal(f.formatSize(38134272),'38.1 MB');
  const saved=f.snapshot(slug);
  assert.equal(f.fallback(slug,saved).windows,exe.browser_download_url);
  assert.equal(f.fallback('other/project',saved),null);
  assert.equal(f.fallback(slug,saved.replace(exe.name,'../unsafe.exe')),null);
  const next='v4.5.6';
  const pack=ext=>({state:'uploaded',name:'Charts-'+next+ext,size:200,
    browser_download_url:url+'/releases/download/'+next+'/Charts-'+next+ext});
  f.response={...data,tag_name:next,assets:[pack('.zip'),pack('-Windows-x64.exe')]};
  const newer=(await f.refresh(slug,true)).release;
  assert.equal(newer.tag,next);
  assert.equal(newer.url,pack('.zip').browser_download_url);
  assert.equal(newer.windows,pack('-Windows-x64.exe').browser_download_url);
  f.response=data;
  assert.equal((await f.refresh(slug,true)).release.windows,null);
});

test('ambiguous or missing EXEs never point to an earlier Windows version',async()=>{
  const f=fixture();
  const only=asset('Desktop.exe');
  f.response={...data,assets:[only]};
  const result=(await f.refresh(slug)).release;
  assert.equal(result.windows,only.browser_download_url);
  assert(result.source);
  for(const assets of [[asset('first.exe'),asset('second.exe')],[{...only,state:'starter'}],[{...only,size:0}]]){
    f.response={...data,assets:[asset(zip),...assets]};
    const current=(await f.refresh(slug,true)).release;
    assert.equal(current.windows,null);
    assert.equal(current.url,asset(zip).browser_download_url);
  }
});

test('untrusted links cannot be used for executable downloads',async()=>{
  for(const link of ['https://example.com/a.exe',url+'/releases/download/other/Charts.exe']){
    const f=fixture();
    f.response={...data,assets:[{...asset('Charts.exe'),browser_download_url:link}]};
    assert.equal((await f.refresh(slug)).release,null);
  }
});

test('stars include zero, share requests, refresh and keep the previous count when offline',async()=>{
  const storage=new Map(),f=fixture(storage);
  f.response={stargazers_count:0};
  assert.deepEqual(await Promise.all([f.stars.count(slug),f.stars.count(slug.toLowerCase())]),[0,0]);
  assert.equal(f.requests.length,1);
  assert.equal(f.requests[0].options.credentials,'omit');
  assert.equal(f.requests[0].url,'https://api.github.com/repos/'+slug.toLowerCase());
  assert.equal(await fixture(storage).stars.count(slug),0);
  f.advance();f.advance();f.advance();
  f.response={stargazers_count:202};
  assert.equal(await f.stars.count(slug),202);
  f.advance();f.advance();f.advance();f.offline=true;
  assert.equal(await f.stars.count(slug),202);
  assert.equal(await f.stars.count('example/no-data'),null);
});
test('star requests ignore invalid links and malformed counts',async()=>{
  const f=fixture();
  for(const id of ['../x','a/b?token=x','a/b/stars','https://example.com/a'])assert.equal(await f.stars.count(id),null);
  assert.equal(f.requests.length,0);
  for(const [i,val] of [-1,null,1.2,'5'].entries()){
    f.response={stargazers_count:val};
    assert.equal(await f.stars.count('example/repo'+i),null);
  }
});
