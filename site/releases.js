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

  // Rebuild links locally so cached or remote data cannot redirect a download.
  function resolve(slug, record) {
    const {tag, file} = record || {};
    if (typeof tag !== 'string' || tag.length > 160 ||
        !/^[\w.-][\w.+/-]*$/.test(tag) || tag.split('/').some(s => !s || /^\.+$/.test(s))) return null;
    const base = 'https://github.com/' + slug;
    const ref = tag.split('/').map(encodeURIComponent).join('/');
    if (file === null) return {tag, source:true, url:base+'/archive/refs/tags/'+ref+'.zip'};
    if (typeof file !== 'string' || !/^[\w.-][\w.+-]*\.zip$/i.test(file)) return null;
    return {tag, source:false, url:base+'/releases/download/'+encodeURIComponent(tag)+'/'+encodeURIComponent(file)};
  }

  function select(slug, data) {
    if (data?.draft !== false || data.prerelease !== false || !Array.isArray(data.assets)) return null;
    const tag = data.tag_name;
    if (!resolve(slug,{tag,file:null})) return null;
    const zips = data.assets.filter(a => a?.state === 'uploaded' && a.size > 0 &&
      typeof a.name === 'string' && /\.zip$/i.test(a.name));
    const name = slug.split('/')[1].toLowerCase();
    const names = [name+'-'+tag+'.zip',name+'-'+tag.replace(/^v/i,'')+'.zip',name+'.zip'];
    const asset = names.map(n => zips.find(a => a.name.toLowerCase() === n.toLowerCase())).find(Boolean)
      || (zips.length === 1 ? zips[0] : null);
    if (!asset) return {tag,file:null};
    const record = {tag,file:asset.name};
    const safe = resolve(slug,record);
    if (!safe) return {tag,file:null};
    try {
      const actual = new URL(asset.browser_download_url);
      const expected = new URL(safe.url);
      if (actual.origin !== expected.origin || actual.username || actual.password ||
          decodeURIComponent(actual.pathname).toLowerCase() !== decodeURIComponent(expected.pathname).toLowerCase()) return null;
    } catch { return null; }
    return record;
  }

  function entry(slug) {
    const key = 'portfolio-studio:release:' + slug.toLowerCase();
    if (!entries.has(key)) {
      let release = null;
      try { release = resolve(slug, JSON.parse(localStorage.getItem(key))); } catch {}
      entries.set(key,{key,release,until:0,pending:null,error:''});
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
  return {repository, refresh, current:slug=>entry(slug).release, interval};
})();
if (typeof module !== 'undefined') module.exports = portfolioReleases;
