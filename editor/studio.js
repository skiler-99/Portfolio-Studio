const portfolioStudio=(()=>{
  const el=id=>document.getElementById(id);
  const dialog=el('site-dialog'),options=el('site-form');
  const go=el('site-go'),cancel=el('site-cancel'),result=el('site-result');
  const repo=el('repo-url'),branch=el('repo-branch'),folder=el('folder-path');
  let target=null,mode='',busy=false,canBrowse=false;
  let account=null;
  const picker=el('account-picker'),choice=el('saved-accounts'),username=el('login-name');
  const identity=el('identity-status'),check=el('check-access');
  function accountLabel(name){
    account=name||null;
    el('github-user').textContent=account?'@'+account:'No account selected';
    el('account-label').textContent=account?'GitHub · @'+account:'';
    el('account-label').hidden=!account;
    el('publish-account').textContent=account?'Publishing as @'+account:'';
    el('forget-account').hidden=!account;
    el('switch-account').hidden=!account;
    picker.hidden=!!account;
    el('switch-account').textContent='Switch account';
    check.disabled=!account;
  }
  function inform(text,error=false){
    identity.textContent=text;
    identity.classList.toggle('error',error);
  }
  function showSaved(names){
    choice.replaceChildren(...names.map(name=>new Option('@'+name,name)));
    el('saved-row').hidden=!names.length;
    if(names.includes(account))choice.value=account;
  }
  async function identityAction(action,name){
    if(busy)return;
    if(action==='signin'&&!name){inform('Enter your GitHub username first.',true);username.focus();return}
    if(action==='access'&&(!repo.reportValidity()||!branch.reportValidity()))return;
    lock(true);report('');
    inform(action==='accounts'?'Loading saved GitHub accounts…':action==='signin'?'Finish signing in as @'+name+' in your browser.':action==='access'?'Checking repository permissions…':'Updating account…');
    try{
      const data=await send(action,{account:name,url:repo.value,branch:branch.value.trim()});
      if(action==='access'){
        inform('@'+data.account+' has write access to '+data.slug+'. Branch rules still apply.');
        return;
      }
      if(action==='accounts'){
        showSaved(data.accounts);
        accountLabel(data.account);
        if(account&&!data.accounts.some(n=>n.toLowerCase()===account.toLowerCase())){
          picker.hidden=false;
          inform('This account is no longer saved in Git. Sign in again.',true);
        }else inform(account&&target?'Check access before publishing. Switching accounts keeps your current draft.':'');
        return;
      }
      accountLabel(data.account);
      username.value='';
      if(account){
        showSaved([...new Set([account,...Array.from(choice.options,o=>o.value)])]);
        inform('Signed in as @'+account+'. '+(target?'Check access, then close this window to publish your saved draft.':'Enter your repository below.'));
        if(!repo.value)repo.value='https://github.com/'+account+'/'+account+'.github.io';
        cancel.textContent=target?'Done':'Cancel';
        intent();
      }else inform('Selection cleared. Git still remembers saved accounts on this computer.');
    }catch(error){inform(error.message,true)}
    finally{lock(false)}
  }
  el('switch-account').onclick=()=>{
    picker.hidden=!picker.hidden;
    el('switch-account').textContent=picker.hidden?'Switch account':'Close picker';
    if(!picker.hidden)(choice.options.length?choice:username).focus();
  };
  el('sign-in').onclick=()=>identityAction('signin',username.value.trim().replace(/^@/,''));
  username.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el('sign-in').click()}};
  el('use-account').onclick=()=>identityAction('select',choice.value);
  el('forget-account').onclick=()=>identityAction('forget');
  check.onclick=()=>identityAction('access',account);
  const keepDraft=()=>mode==='git'&&target&&target.url.toLowerCase()===repo.value.trim().toLowerCase()&&target.branch===branch.value.trim();
  repo.oninput=branch.oninput=()=>{inform('');report('');intent()};
  const key=()=>target?target.url+'#'+target.branch:'';
  async function send(action,data={}){
    if(!localServer)throw new Error('Launch Start Editor.cmd first to use these features.');
    const response=await fetch('/api/studio/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const result=await response.json().catch(()=>null);
    if(!response.ok || !result)throw new Error(result?.error||'Restart the editor and retry. Make sure this page is up to date.');
    return result;
  }
  function update(next){
    target=next;
    el('site-state').textContent=target?'Connected':'Local draft';
    el('site-state').classList.toggle('connected',!!target);
    el('site-destination').textContent=target?target.slug+' · '+target.branch:'Saved on this computer';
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
    el('site-help').textContent=git?'Choose the account that owns your portfolio. Publishing uses the root of the selected branch.':mode==='folder'?'Select the folder containing a Portfolio Studio website. Opening a local copy disconnects GitHub.':'Choose where to create a new folder containing the complete static website. Existing files will stay untouched.';
    el('folder-hint').textContent=mode==='folder'?'Select the folder that contains portfolio.js and assets.':'Upload the contents of the new folder to any static host. The editor and private settings stay here.';
    intent();
    dialog.showModal();
    if(git){await identityAction('accounts');(account?repo:choice.options.length?choice:username).focus()}
    else folder.focus();
  }
  options.onchange=intent;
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
        statusMessage('Write access verified for @'+data.account+'. Your draft is unchanged.','success');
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
        sessionStorage.setItem('studio-import','Portfolio opened. Previous draft saved in '+data.backup);
        location.reload();
      }else{
        update(data.target);dialog.close();
        statusMessage('Connected. Review changes with Publish to GitHub.','success');
      }
    }catch(error){report(error.message,true)}
    finally{lock(false)}
  };
  const previous=sessionStorage.getItem('studio-import');
  if(previous){window.scrollTo({top:0,behavior:'instant'});notice.textContent=previous;sessionStorage.removeItem('studio-import')}
  return {get target(){return target},get account(){return account},key,ready,open};
})();
