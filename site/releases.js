// Shared by the editor, the server validator and standalone exported sites.
const portfolioReleases = (() => {
  const interval = 5 * 60 * 1000;
  const entries = new Map();

  function repository(link) {
    if (typeof link !== 'string') return null;
    const match = /^https:\/\/github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,104})\/?$/i.exec(link.trim());
    if (!match) return null;
    const name = match[2].replace(/\.git$/i, '');
    if (!name || name.length > 100 || /^\.+$/.test(name)) return null;
    return match[1] + '/' + name;
  }

  // Store only validated filenames. Never read a download URL from a project or cache.
  function resolve(slug, record) {
    const {tag,file,exe=null} = record || {};
    if (typeof tag !== 'string' || tag.length > 160 ||
        !/^[\w.-][\w.+/-]*$/.test(tag) || tag.split('/').some(s => !s || /^\.+$/.test(s))) return null;
    if (file !== null && (typeof file !== 'string' || !/^[\w.-][\w.+-]*\.zip$/i.test(file))) return null;
    if (exe !== null && (typeof exe !== 'string' || !/^[\w.-][\w.+-]*\.exe$/i.test(exe))) return null;
    const base = 'https://github.com/' + slug;
    const ref = tag.split('/').map(encodeURIComponent).join('/');
    const download = name => base+'/releases/download/'+encodeURIComponent(tag)+'/'+encodeURIComponent(name);
    const size = n => Number.isSafeInteger(n) && n>0 ? n : 0;
    return {
      tag, source:file===null, notes:base+'/releases/tag/'+ref,
      url:file ? download(file) : base+'/archive/refs/tags/'+ref+'.zip',
      windows:exe ? download(exe) : null,
      zipBytes:file ? size(record.zipBytes) : 0, exeBytes:exe ? size(record.exeBytes) : 0,
      x64:!!exe && /(?:^|[-_.])(?:x64|amd64|x86_64)(?:[-_.]|$)/i.test(exe)
    };
  }

  function select(slug, data) {
    if (data?.draft !== false || data.prerelease !== false || !Array.isArray(data.assets)) return null;
    const tag = data.tag_name;
    if (!resolve(slug,{tag,file:null})) return null;
    const uploaded = data.assets.filter(a => a?.state==='uploaded' && Number.isSafeInteger(a.size)
      && a.size>0 && typeof a.name==='string');
    const name = slug.split('/')[1].toLowerCase();
    const stems = [name+'-'+tag.toLowerCase(),name+'-'+tag.replace(/^v/i,'').toLowerCase(),name];
    function pick(ext, suffixes) {
      const eligible = uploaded.filter(a => a.name.toLowerCase().endsWith(ext));
      for (const suffix of suffixes) {
        for (const stem of stems) {
          const match = eligible.find(a => a.name.toLowerCase()===stem+suffix+ext);
          if (match) return match;
        }
      }
      return eligible.length===1 ? eligible[0] : null;
    }
    const zip = pick('.zip',['']);
    const exe = pick('.exe',['-windows-x64','-win-x64','-x64','-windows','']);
    const record = {tag,file:zip?.name??null,exe:exe?.name??null,
      zipBytes:zip?.size||0,exeBytes:exe?.size||0};
    const safe = resolve(slug,record);
    if (!safe) return null;
    for (const [asset,url] of [[zip,safe.url],[exe,safe.windows]]) {
      if (!asset) continue;
      try {
        const actual = new URL(asset.browser_download_url);
        const expected = new URL(url);
        if (actual.origin!==expected.origin || actual.username || actual.password ||
            actual.search || actual.hash ||
            decodeURIComponent(actual.pathname).toLowerCase()!==decodeURIComponent(expected.pathname).toLowerCase()) return null;
      } catch { return null; }
    }
    return record;
  }

  function formatSize(bytes) {
    if (!bytes) return '';
    return bytes>=1000000 ? (bytes/1000000).toFixed(1)+' MB' : Math.ceil(bytes/1000)+' KB';
  }

  function fallback(slug, value) {
    if (!value || !slug) return null;
    try {
      const record=JSON.parse(value);
      return record.repo===slug.toLowerCase() ? resolve(slug,record) : null;
    } catch { return null; }
  }

  function entry(slug) {
    const key = 'portfolio-studio:downloads:' + slug.toLowerCase();
    if (!entries.has(key)) {
      let release = null;
      try { release = resolve(slug, JSON.parse(localStorage.getItem(key))); } catch {}
      entries.set(key,{key,release,record:null,until:0,pending:null,error:''});
    }
    return entries.get(key);
  }

  async function check(slug, state) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch('https://api.github.com/repos/'+slug+'/releases/latest',{
        credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',signal:controller.signal
      });
      if (response.status === 404) {
        state.error = 'No public stable release found. Check the repository or publish a release.';
        return;
      }
      if (!response.ok) throw new Error();
      const record = select(slug, await response.json());
      if (!record) throw new Error();
      state.record = record;
      state.release = resolve(slug,record);
      state.error = '';
      try { localStorage.setItem(state.key, JSON.stringify(record)); } catch {}
    } catch {
      state.error = 'GitHub is unavailable or limiting requests. Try again later.';
    } finally {
      clearTimeout(timeout);
    }
  }

  async function refresh(slug, force=false) {
    if (!slug || repository('https://github.com/'+slug) !== slug) return null;
    const state = entry(slug);
    if (!state.pending && (force || Date.now() >= state.until)) {
      state.until = Date.now() + interval;
      state.pending = check(slug,state).finally(() => { state.pending=null; });
    }
    await state.pending;
    return {release:state.release, error:state.error};
  }
  function snapshot(slug) {
    const record=entry(slug).record;
    return record ? JSON.stringify({repo:slug.toLowerCase(),...record}) : '';
  }
  return {supportsWindowsDownloads:true, repository, refresh, current:slug=>entry(slug).release, interval, snapshot, fallback, formatSize};
})();
if (typeof module !== 'undefined') module.exports = portfolioReleases;

// Cache counts separately from releases. No account, token or profile data is sent.
const portfolioStars=(()=>{
  const cache=new Map(),ttl=15*60*1000;
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  async function count(slug){
    if(!slug||portfolioReleases.repository('https://github.com/'+slug)!==slug)return null;
    slug=slug.toLowerCase();
    const key='studio:stars:'+slug;
    if(!cache.has(slug)){
      let saved;
      try{saved=JSON.parse(localStorage.getItem(key))}catch{}
      const fresh=valid(saved?.count)&&valid(saved.time)&&saved.time<=Date.now();
      cache.set(slug,{count:fresh?saved.count:null,until:fresh?saved.time+ttl:0});
    }
    const entry=cache.get(slug);
    if(entry.pending)return entry.pending;
    if(entry.until>Date.now())return entry.count;
    entry.pending=(async()=>{
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),7500);
      try{
        const r=await fetch('https://api.github.com/repos/'+slug,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!r.ok)throw Error();
        const data=await r.json();
        if(data.private||!valid(data.stargazers_count))throw Error();
        entry.count=data.stargazers_count;
        entry.until=Date.now()+ttl;
        try{localStorage.setItem(key,JSON.stringify({time:Date.now(),count:entry.count}))}catch{}
      }catch{entry.until=Date.now()+5*60*1000}
      finally{clearTimeout(timer)}
      return entry.count;
    })().finally(()=>{entry.pending=null});
    return entry.pending;
  }
  return {count};
})();
if(typeof module!=='undefined')module.exports.stars=portfolioStars;
