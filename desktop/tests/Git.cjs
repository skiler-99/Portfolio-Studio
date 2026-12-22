'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve('build/TestData/Workspace');
const runtime=path.dirname(process.execPath);
const {createPublisher,git}=require(path.join(runtime,'server/publish.cjs'));
const {parse}=require(path.join(runtime,'shared/profile-file.js'));
const profile=parse(fs.readFileSync(path.join(root,'portfolio.js'),'utf8'));
const remote=fs.mkdtempSync(path.resolve('build/TestData/git-sandbox-'));
process.env.GIT_CONFIG_GLOBAL=path.join(remote,'empty-config');
process.env.GIT_CONFIG_NOSYSTEM='1';
process.env.PATH=process.env.SystemRoot+'\\System32';
(async()=>{
 await git(remote,'init','--bare','--quiet','--initial-branch=main');
 const session=createPublisher(root,remote);
 try{
  const reviewed=await session.publish('review',{profile});
  assert(reviewed.changes.includes('index.html'));
  assert(!reviewed.changes.includes('editor.html'));
  const result=await session.publish('confirm',{id:reviewed.id});
  assert.equal((await git(remote,'rev-parse','main')).trim(),result.commit);
  assert.equal(parse(await git(remote,'show','main:portfolio.js')).name,profile.name);
  console.log('Portable Git passed isolated review, commit, push and read-back');
 }finally{await session.discard()}
})().catch(err=>{console.error(err);process.exitCode=1});
