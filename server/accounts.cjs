'use strict';
const {execFile}=require('node:child_process');
const {PublishError}=require('./publish.cjs');
const valid=value=>typeof value==='string' && /^[a-z0-9][a-z0-9-]{0,38}$/i.test(value);
const same=(a,b)=>valid(a)&&valid(b)&&a.toLowerCase()===b.toLowerCase();
const denied=msg=>new PublishError(msg,403);

// GCM owns browser authentication and OS storage. Never forward its raw output or errors to the editor.
async function manager(args,input=''){
  const git='git';
  const interactive=args[1]==='login';
  return new Promise((resolve,reject)=>{
    const child=execFile(git,['credential-manager',...args],{
      env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:interactive?'true':'false',GCM_TRACE:'0',GIT_TRACE:'0'},
      windowsHide:true,timeout:interactive?150000:25000,maxBuffer:65536
    },(err,out,info)=>{
      // GCM can write its account list to the informational stream.
      if(!err)return resolve(args[1]==='list'?out+'\n'+info:out);
      if(args[1]==='list')return reject(new PublishError('Install Git and Git Credential Manager, then reopen the editor. You can still export locally.',503));
      reject(denied(interactive?'Sign-in was canceled or timed out. Try again and authorize Git Credential Manager in your browser.':'GitHub sign-in expired. Use Sign in with GitHub to reconnect.'));
    });
    child.stdin.on('error',()=>{});
    child.stdin.end(input);
  });
}
function createAccounts(run=manager,request=fetch){
  async function list(){
    const lines=(await run(['github','list','--no-ui'])).split(/\r?\n/).map(s=>s.trim()).filter(valid);
    return [...new Set(lines)];
  }
  async function verify(account,target){
    if(!valid(account))throw denied('Select a GitHub account in Connect GitHub before continuing.');
    if(!(await list()).some(name=>same(name,account)))throw denied('No saved GitHub sign-in for @'+account+'. Sign in again in Portfolio Studio.');
    // The helper protocol and API host are fixed. Only the verified public login reaches the UI.
    const result=await run(['get'],'protocol=https\nhost=github.com\nusername='+account+'\n\n');
    const key=/^password=([^\r\n]+)$/m.exec(result)?.[1];
    if(!key)throw denied('Sign in with GitHub again to refresh @'+account+'.');
    async function api(path){
      try{
        const response=await request('https://api.github.com/'+path,{
          redirect:'error',signal:AbortSignal.timeout(15000),
          headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json','User-Agent':'Portfolio-Studio'}
        });
        if(response.status===401)throw denied('GitHub sign-in expired for @'+account+'. Sign in again.');
        if(response.status===404)throw denied('Repository unavailable to @'+account+'. Check the link and switch to its owner account.');
        if(response.status===403||response.status===429)throw denied('GitHub blocked the access check. Check organization authorization or rate limits and retry.');
        if(!response.ok)throw Error();
        return await response.json();
      }catch(e){
        if(e instanceof PublishError)throw e;
        throw new PublishError('Could not verify GitHub access. Check your connection and try again.',502);
      }
    }
    const user=await api('user');
    if(!same(user.login,account)||!Number.isSafeInteger(user.id))throw denied('GitHub returned a different account. Sign in as @'+account+' in the browser and try again.');
    if(target){
      if(!/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(target.slug))throw denied('Check the GitHub address.');
      const repo=await api('repos/'+target.slug);
      if(repo.full_name?.toLowerCase()!==target.slug.toLowerCase())throw denied('Check the repository name and try again.');
      if(repo.archived||repo.disabled)throw denied('This repository is archived or disabled. Choose a writable repository.');
      if(repo.permissions?.push!==true)throw denied('@'+user.login+' cannot push to '+target.slug+'. Switch to @'+target.slug.split('/')[0]+' or another account with write access.');
    }
    return {login:user.login,id:user.id};
  }
  async function select(name,signIn){
    if(!valid(name))throw new PublishError('Enter a GitHub username, without an email address or URL.');
    if(signIn)await run(['github','login','--username',name,'--browser','--force']);
    return verify(name);
  }
  return {list,verify,select};
}
module.exports={createAccounts,valid,same};
