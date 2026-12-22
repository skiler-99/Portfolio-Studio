'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const exec = require('node:util').promisify(require('node:child_process').execFile);
const url = 'https://github.com/git-for-windows/git/releases/download/v2.56.1.windows.2/MinGit-2.56.1.2-64-bit.zip';
const digest = 'e9a9cad9be796c049d2bf709aadb728d85615011675b8e0c67548bda66f30d28';
const cache = path.resolve(__dirname,'..','..','..','Tools');
const git = path.join(cache,digest.slice(0,16),'cmd','git.exe');
let preparing;

async function install(){
  try { await fs.access(git); return git; } catch {}
  await fs.mkdir(cache,{recursive:true});
  const tmp = await fs.mkdtemp(path.join(cache,'download-'));
  try {
    const response = await fetch(url,{signal:AbortSignal.timeout(240000)});
    if(!response.ok)throw Error('Git package unavailable');
    const zip = Buffer.from(await response.arrayBuffer());
    if(crypto.createHash('sha256').update(zip).digest('hex')!==digest)throw Error('Unexpected Git download');
    await fs.writeFile(path.join(tmp,'git.zip'),zip);
    await exec(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),
      ['-NoProfile','-NonInteractive','-Command',
       "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory('git.zip','files')"],
      {cwd:tmp,windowsHide:true,timeout:90000});
    await fs.access(path.join(tmp,'files','cmd','git.exe'));
    await fs.rename(path.join(tmp,'files'),path.dirname(path.dirname(git)));
    return git;
  } finally { await fs.rm(tmp,{recursive:true,force:true,maxRetries:3}); }
}

module.exports = function portableGit(){
  if(!preparing) preparing=install().catch(error=>{preparing=null;throw error});
  return preparing;
};
