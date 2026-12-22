'use strict';
// Loaded only by the desktop host, using its private data folder as cwd.
const fs = require('node:fs');
const path = require('node:path');
const {createServer} = require('./server.cjs');
const profileFile = require('./shared/profile-file.js');
const root = process.cwd();
const key = process.env.PORTFOLIO_DESKTOP_KEY;
delete process.env.PORTFOLIO_DESKTOP_KEY;
if (!key) throw new Error('Launch Portfolio Studio.exe');
for (const file of require('./files.json')) {
  if (!/^(assets|site|editor|shared)\//.test(file) && !file.endsWith('.html')) continue;
  const dest=path.join(root,file), source=path.join(__dirname,file);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  // Built-in assets have reserved names. Uploaded files use unique names.
  if (!fs.existsSync(dest) || !fs.readFileSync(dest).equals(fs.readFileSync(source))) {
    fs.copyFileSync(source,dest);
  }
}
if (!fs.existsSync('portfolio.js')) {
  fs.writeFileSync('portfolio.js',profileFile.serialize(require('./data/starter.json')),{flag:'wx'});
}
const server=createServer(root);
const [handler]=server.listeners('request');
server.removeListener('request',handler);
server.on('request',(req,res)=>{
  if (req.headers['x-studio-session']!==key) {
    res.writeHead(403);res.end();return;
  }
  return handler(req,res);
});
let stopping=false;
function stop(){
  if(stopping)return;
  stopping=true;
  process.stdin.pause();
  server.close();
  server.closeIdleConnections();
  setTimeout(()=>process.exit(0),1700).unref();
}
process.stdin.on('end',stop).on('error',stop).on('data',stop).resume();
server.listen(0,'127.0.0.1',()=>process.stdout.write(String(server.address().port)+'\n'));
