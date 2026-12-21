const portfolioStudio=(()=>{
  const el=id=>document.getElementById(id);
  const dialog=el('site-dialog'),options=el('site-form');
  const go=el('site-go'),cancel=el('site-cancel'),result=el('site-result');
  const repo=el('repo-url'),branch=el('repo-branch'),folder=el('folder-path');
  let target=null,mode='',busy=false,canBrowse=false;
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
    cancel.disabled=go.disabled=active;
  }
  function intent(){
    const opening=options.elements.intent.value==='open';
    el('site-warning').hidden=mode!=='folder'&&!(mode==='git'&&opening);
    el('update-template').hidden=!opening;
    go.textContent=mode==='git'?(opening?'Open & connect':'Connect repository'):mode==='folder'?'Open portfolio':'Export website';
  }
  const ready=send('status').then(data=>{
    canBrowse=data.browse;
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
    go.hidden=false;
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
    options.elements.intent.value=target?'open':'connect';
    el('replace-template').checked=false;
    el('site-title').textContent=git?(target?'Manage GitHub':'Connect GitHub'):mode==='folder'?'Open a portfolio':'Export website files';
    el('site-help').textContent=git?'Choose a repository you have permission to edit. Portfolio Studio works at the root of the selected branch.':mode==='folder'?'Select the folder containing a Portfolio Studio website. Opening a local copy disconnects GitHub.':'Choose where to create a new folder containing the complete static website. Existing files will stay untouched.';
    el('folder-hint').textContent=mode==='folder'?'Select the folder that contains portfolio.js and assets.':'Upload the contents of the new folder to any static host. The editor and private settings stay here.';
    intent();
    dialog.showModal();
    (git?repo:folder).focus();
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
    if(busy||go.hidden)return;
    const action=mode==='git'?options.elements.intent.value:mode;
    lock(true);
    report(mode==='git'?'Checking GitHub… Complete the Git sign-in prompt if it appears.':mode==='folder'?'Checking portfolio files…':'Preparing the public files…');
    try{
      const data=await send(action,{profile:saved,url:repo.value,branch:branch.value.trim(),path:folder.value,updateTemplate:el('replace-template').checked});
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
  return {get target(){return target},key,ready,open};
})();
