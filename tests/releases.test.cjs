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
