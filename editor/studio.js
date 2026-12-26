const portfolioStudio=(()=>{
  const el=id=>document.getElementById(id);
  const dialog=el('site-dialog'),options=el('site-form');
  const go=el('site-go'),cancel=el('site-cancel'),result=el('site-result');
  const repo=el('repo-url'),branch=el('repo-branch'),folder=el('folder-path');
  let target=null,mode='',busy=false,canBrowse=false;
  let account=null,sessionKey=null,expiry;
  const picker=el('account-picker'),username=el('login-name');
  const identity=el('identity-status'),check=el('check-access');
  function inform(text,error=false){
    identity.textContent=text;
    identity.classList.toggle('error',error);
  }
  function touch(){
    clearTimeout(expiry);
    if(sessionKey)expiry=setTimeout(()=>endSession('Session ended. Sign in again to publish.'),30*60*1000);
  }
  function accountLabel(name){
    account=name||null;
    el('github-user').textContent=account?'@'+account:'Signed out';
    el('account-label').textContent=account?'GitHub · @'+account:'';
    el('account-label').hidden=!account;
    el('publish-account').textContent=account?'Publishing as @'+account:'';
    el('forget-account').hidden=el('switch-account').hidden=!account;
    el('repo-settings').hidden=!account;
    picker.hidden=!!account;
    username.value='';
    check.disabled=!account;
    if(mode==='git'){
      repo.disabled=branch.disabled=!account;
      go.hidden=!account;
      el('current-connection').hidden=!target;
      cancel.textContent=account?'Done':'Close';
    }
  }
  function clearIdentity(){
    sessionKey=null;
    clearTimeout(expiry);
    update(null);
    accountLabel(null);
    repo.value='';branch.value='main';
    options.elements.intent.value='connect';
    el('replace-template').checked=false;
    el('current-repo').textContent='';
    document.querySelector('.publish-target a').textContent='';
    document.querySelector('.publish-target code').textContent='';
    for(const link of document.querySelectorAll('#publish-dialog a,#current-repo'))link.removeAttribute('href');
    el('publish-commit').textContent='';
    el('publish-confirm').textContent='Publish';
    if(!publishing){
      el('publish-dialog').close();
      el('publish-files').replaceChildren();
      el('publish-message').textContent='';
    }
    report('');
    if(mode==='git'){intent();el('site-title').textContent='Connect GitHub'}
  }
  async function endSession(message){
    const previous=sessionKey;
    clearIdentity();
    inform(message);
    if(previous)await fetch('/api/studio/forget',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({sessionKey:previous}),keepalive:true}).catch(()=>{});
  }
  async function identityAction(action,name){
    if(busy)return;
    if(action==='signin'&&!name){inform('Enter your GitHub username first.',true);username.focus();return}
    if(action==='access'&&(!repo.reportValidity()||!branch.reportValidity()))return;
    lock(true);report('');
    inform(action==='signin'?'Finish signing in through your browser.':'Checking repository permissions…');
    try{
      const data=await send(action,{account:name,url:repo.value,branch:branch.value.trim()});
      if(action==='access'){
        inform('@'+data.account+' has write access to '+data.slug+'. Branch rules still apply.');
        return;
      }
      sessionKey=data.sessionKey;
      touch();
      update(data.target);
      accountLabel(data.account);
      repo.value=target?.url||'https://github.com/'+account+'/'+account+'.github.io';
      branch.value=target?.branch||'main';
      intent();
      inform(target?'Check access before publishing your saved draft.':'Confirm your repository and check write access.');
    }catch(error){inform(error.message,true)}
    finally{lock(false)}
  }
  el('switch-account').onclick=async()=>{
    await endSession('Use the other GitHub account in your browser, then sign in here.');
    username.focus();
  };
  el('sign-in').onclick=()=>identityAction('signin',username.value.trim().replace(/^@/,''));
  username.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el('sign-in').click()}};
  el('forget-account').onclick=()=>endSession('Signed out of Studio. Your browser and Git may still be signed in.');
  check.onclick=()=>identityAction('access',account);
  window.addEventListener('pagehide',()=>{if(sessionKey)endSession('')});
  const keepDraft=()=>mode==='git'&&target&&target.url.toLowerCase()===repo.value.trim().toLowerCase()&&target.branch===branch.value.trim();
  repo.oninput=branch.oninput=()=>{inform('');report('');intent()};
  const key=()=>target?target.url+'#'+target.branch:'';
  async function send(action,data={}){
    if(!localServer)throw new Error('Launch Start Editor.cmd first to use these features.');
    const response=await fetch('/api/studio/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,sessionKey})});
    const result=await response.json().catch(()=>null);
    if(response.status===401)clearIdentity();
    if(response.ok&&sessionKey)touch();
    if(!response.ok || !result)throw new Error(result?.error||'Restart the editor and retry. Make sure this page is up to date.');
    return result;
  }
  function update(next){
    target=next;
    el('site-state').textContent=target?'Connected':'Local draft';
    el('site-state').classList.toggle('connected',!!target);
    el('site-destination').textContent=target?target.slug+' · '+target.branch:'No repository connected';
    el('connect-site').querySelector('span').textContent=target?'Manage GitHub':'Connect GitHub';
    if(!target)return;
    const link=document.querySelector('.publish-target a');
    link.href=target.url+'/tree/'+target.branch;
    link.textContent=target.slug+' ↗';
    document.querySelector('.publish-target code').textContent=target.branch;
    el('publish-confirm').textContent='Publish to '+target.branch;
    el('publish-live').href=target.site;
    el('publish-actions-link').href=target.url+'/actions';
    el('current-repo').href=target.url;
    el('current-repo').textContent=target.slug+' · '+target.branch+' ↗';
  }
  function report(text,error=false){
    result.textContent=text;
    result.classList.toggle('error',error);
  }
  function lock(active){
    busy=active;
    for(const id of ['git-options','folder-options'])el(id).inert=active;
    cancel.disabled=active;
    go.disabled=active||(mode==='git'&&!account);
  }
  function intent(){
    const opening=options.elements.intent.value==='open';
    el('site-warning').hidden=mode!=='folder'&&!(mode==='git'&&opening);
    el('update-template').hidden=!opening;
    const sameSite=keepDraft();
    if(mode==='git'&&options.elements.intent.value==='reconnect'){go.textContent='Reconnect local draft';return}
    if(sameSite&&!opening){go.textContent='Verify & keep draft';return}
    go.textContent=mode==='git'?(opening?'Open & connect':'Connect repository'):mode==='folder'?'Open portfolio':'Export website';
  }
  const ready=send('status').then(data=>{
    canBrowse=data.browse;
    accountLabel(data.account);
    update(data.target);
    return true;
  }).catch(()=>{el('site-destination').textContent='Restart Start Editor.cmd';return false});
  async function open(next){
    if(busy||dialog.open)return;
    if(!await ready)return statusMessage('Open Start Editor.cmd and reload the editor to use file and GitHub tools.','error');
    if(pendingSelections||saveButton.disabled)return statusMessage('Wait for the current save or upload to finish.','pending');
    if(dirty){
      if(!form.reportValidity()||!await saveChanges())return;
    }
    mode=next;
    go.hidden=false;go.disabled=false;username.value='';inform('');
    cancel.textContent='Cancel';
    report('');
    const git=mode==='git';
    el('git-options').hidden=!git;
    el('folder-options').hidden=git;
    el('pick-folder').hidden=!canBrowse;
    el('current-connection').hidden=!target;
    repo.required=branch.required=git;
    repo.disabled=branch.disabled=!git;
    folder.disabled=git;
    folder.required=!git;
    folder.value='';
    repo.value=target?.url||'';
    branch.value=target?.branch||'main';
    options.elements.intent.value='connect';
    el('replace-template').checked=false;
    el('site-title').textContent=git?(target?'Manage GitHub':'Connect GitHub'):mode==='folder'?'Open a portfolio':'Export website files';
    el('site-help').textContent=git?'Sign in to publish your site. Editing and exporting work without a GitHub account.':mode==='folder'?'Select the folder containing a Portfolio Studio website. Opening a local copy disconnects GitHub.':'Choose where to create a new folder containing the complete static website. Existing files will stay untouched.';
    el('folder-hint').textContent=mode==='folder'?'Select the folder that contains portfolio.js and assets.':'Only visible content, your name and linked media go into a new folder. Keep a local backup for hidden details.';
    intent();
    dialog.showModal();
    if(git){accountLabel(account);lock(false);(account?repo:username).focus()}
    else folder.focus();
  }
  dialog.addEventListener('close',()=>{username.value='';inform('');report('')});
  options.onchange=intent;
  const backups=el('backup-dialog'),list=el('backup-list'),feedback=el('backup-feedback');
  const make=el('make-backup'),close=el('backup-close'),restore=el('restore-now');
  let chosen=null;
  function choose(copy){
    chosen=copy;
    el('restore-check').hidden=restore.hidden=!copy;
    el('restore-name').textContent=copy?'Restore '+copy.name+' from '+new Date(copy.time).toLocaleString()+'?':'';
    close.textContent=copy?'Cancel':'Close';
    if(copy)close.focus();
  }
  function backupMessage(message,error=false){
    feedback.classList.toggle('error',error);
    feedback.textContent=message;
  }
  async function backupAction(action){
    if(busy)return;
    busy=true;
    make.disabled=close.disabled=restore.disabled=list.inert=true;
    backupMessage(action==='restore'?'Backing up and restoring…':action==='backup'?'Creating backup…':'Loading copies…');
    try{
      if(action==='restore'){
        await send('restore',{id:chosen.id,profile:saved});
        try{sessionStorage.setItem('studio-import','Backup restored. Your previous draft is in Backups. Reconnect GitHub to publish.')}catch{}
        location.reload();
        return;
      }
      choose(null);
      if(action==='backup')await send('backup',{profile:saved});
      const {items}=await send('backups');
      list.replaceChildren();
      for(const item of items){
        const button=document.createElement('button'),label=document.createElement('span'),date=document.createElement('small');
        button.type='button';
        label.textContent=item.name;
        date.textContent=new Date(item.time).toLocaleString();
        label.append(date);
        button.append(label);
        button.setAttribute('aria-label','Restore '+item.name+' from '+date.textContent);
        button.onclick=()=>{backupMessage('');choose(item)};
        list.append(button);
      }
      list.scrollTop=0;
      backupMessage(action==='backup'?'Backup created on this computer.':items.length?'':'No backups yet. Create one before making major changes.');
    }catch(error){backupMessage(error.message,true)}
    finally{make.disabled=close.disabled=restore.disabled=list.inert=busy=false}
  }
  el('open-backups').onclick=async()=>{
    if(busy||publishing||saveButton.disabled||pendingSelections)return statusMessage('Wait for the current operation to finish.','pending');
    if(!await ready)return statusMessage('Restart the editor to use backups.','error');
    if(dirty&&(!form.reportValidity()||!await saveChanges()))return;
    if(busy||backups.open)return;
    backups.showModal();
    await backupAction('backups');
  };
  make.onclick=()=>backupAction('backup');
  close.onclick=()=>{if(chosen)choose(null);else backups.close()};
  restore.onclick=()=>{if(chosen)backupAction('restore')};
  backups.oncancel=e=>{if(busy)e.preventDefault()};
  backups.onclose=()=>{choose(null);list.replaceChildren();backupMessage('')};
  el('connect-site').onclick=()=>open('git');
  el('open-site').onclick=()=>open('folder');
  el('export-site').onclick=()=>open('export');
  cancel.onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  el('pick-folder').onclick=async()=>{
    lock(true);report('Choose a folder in the Windows dialog.');
    try{const data=await send('browse');if(data.dir)folder.value=data.dir;report('')}
    catch(error){report(error.message,true)}
    finally{lock(false)}
  };
  el('disconnect').onclick=async()=>{
    lock(true);
    try{await send('disconnect');update(null);dialog.close();statusMessage('Disconnected. Local files kept.','success')}
    catch(error){report(error.message,true)}
    finally{lock(false)}
  };
  options.onsubmit=async e=>{
    e.preventDefault();
    if(busy||go.hidden||go.disabled)return;
    const action=mode==='git'?options.elements.intent.value:mode;
    if(action==='connect'&&keepDraft()){
      lock(true);
      try{
        const data=await send('access',{account,url:repo.value,branch:branch.value.trim()});
        dialog.close();
        statusMessage('Write access verified. Your draft is unchanged.','success');
      }catch(error){inform(error.message,true)}
      finally{lock(false)}
      return;
    }
    lock(true);
    report(mode==='git'?'Checking write access and branch contents…':mode==='folder'?'Checking portfolio files…':'Preparing the public files…');
    try{
      const data=await send(action,{account,profile:saved,url:repo.value,branch:branch.value.trim(),path:folder.value,updateTemplate:el('replace-template').checked});
      if(action==='export'){
        report(data.count+' public files exported to '+data.dir);
        el('folder-options').hidden=true;
        go.hidden=true;
        cancel.textContent='Done';
      }else if(data.backup){
        history.scrollRestoration='manual';
        sessionStorage.setItem('studio-import','Portfolio opened. Your previous draft was backed up locally. Sign in again to publish.');
        location.reload();
      }else{
        update(data.target);dialog.close();
        statusMessage(action==='reconnect'?'Local draft kept. Review the destination and files before publishing.':'Connected. Review changes with Publish to GitHub.','success');
      }
    }catch(error){report(error.message,true)}
    finally{lock(false)}
  };
  const previous=sessionStorage.getItem('studio-import');
  if(previous){window.scrollTo({top:0,behavior:'instant'});notice.textContent=previous;sessionStorage.removeItem('studio-import')}
  function publishData(){touch();return {account,sessionKey,target:key()}}
  return {publishData,get working(){return busy},get target(){return target},get account(){return account},key,ready,open};
})();
