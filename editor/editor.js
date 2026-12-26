const profile=window.portfolio;
const form=document.querySelector('#editor');
const notice=document.querySelector('#notice');
const saveButton=document.querySelector('#save');
const publishButton=document.querySelector('#publish');
const saveStatus=document.querySelector('#save-status');
const instructions=document.querySelector('#instructions');
const localServer=location.protocol==='http:' && ['127.0.0.1','localhost'].includes(location.hostname);
const fileAccess=typeof window.showOpenFilePicker==='function';
const launcherHelp='Open Start Editor.cmd in the website folder to enable direct saving.';
const conflict='The profile on disk differs from the one you opened. Check the file and reload before editing again.';
let saved=profile;
let fileHandle;
let directory;
let dirty=false;
let publishing=false;
if(!localServer){
  instructions.textContent=fileAccess
    ? 'When saving uploads, select your portfolio folder and allow editing. For text-only edits, select portfolio.js.'
    : launcherHelp;
}
function statusMessage(message,state){
  saveStatus.dataset.state=state;
  saveStatus.textContent=message;
}
function changed(){
  dirty=true;
  if(saveStatus.textContent!=='Unsaved changes')statusMessage('Unsaved changes','pending');
  form.dispatchEvent(new Event('draftchange'));
}
form.addEventListener('input',changed);
window.addEventListener('beforeunload',event=>{
  if(dirty || publishing){
    event.preventDefault();
    event.returnValue=true;
  }
});
const timelineFields={title:'Position or degree',organization:'Employer or school',dates:'Dates',description:'Details'};
const groups={
  profile:['Profile & contact',{
    name:'Full name',role:'Professional title',intro:'Introduction',status:'Availability (optional)',location:'Location (optional)',
    portrait:'Profile picture',resume:'Résumé',
    email:'Email',phone:'Phone (optional)',linkedin:'LinkedIn URL (optional)',github:'GitHub URL (optional)',otherSocial:'Another social URL (optional)'
  }],
  skills:['Skills & tools',{name:'Skill',details:'How you use it'},'skill'],
  projects:['Projects',{
    title:'Project name',tools:'Tools, separated by commas',summary:'Summary',method:'Approach',result:'Findings or next steps',
    current:'In progress',cover:'Sample illustration',image:'Project screenshots',link:'Project URL or GitHub repository'
  },'project'],
  experience:['Experience',timelineFields,'role'],
  education:['Education',timelineFields,'qualification'],
  certifications:['Certifications',{title:'Certificate name',issuer:'Issuer',date:'Date issued',description:'Details',link:'Certificate'},'certificate']
};
const required=['name','role','intro','email','portrait','title','issuer','organization','tools','summary'];
const multiline=['intro','details','summary','result','method','description'];
function create(tag,text){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  return el;
}
function setupAppearance(){
  const {fonts,catalog,initial,defaultsFor,customized,suggestions,switchTemplate,lettering,foreground}=portfolioAppearance;
  const draft=initial(profile.appearance);
  const panel=form.querySelector('#edit-appearance');
  const palette=panel.querySelector('.palette');
  const presets=panel.querySelector('.presets');
  const reset=panel.querySelector('#reset-appearance');
  const colors={};
  const quick=document.getElementById('quick-layout');
  const picker=panel.querySelector('.template-picker');
  function paintCard(card,pair){
    const {accent,background,text}=pair[draft.theme];
    card.style.setProperty('--chip',accent);
    card.style.setProperty('--paper',background);
    card.style.setProperty('--sample-text',text);
  }
  function updateContrast(){
    const {template,theme}=draft;
    const current=draft[theme];
    const {blue,ink}=lettering(current,theme);
    panel.querySelector('#contrast-note').hidden=ink===current.text && blue===current.accent;
    const edited=customized(template,theme,current);
    panel.querySelector('#palette-name').textContent=catalog[template][0]+' · '+(theme==='light'?'Light':'Dark');
    panel.querySelector('#palette-state').textContent=edited?'Custom':'Default';
    reset.disabled=!edited;
    reset.title='Restore '+catalog[template][0]+' '+theme+' colors only';
    paintCard(picker.querySelector('[aria-pressed=true]'),draft);
    for(const button of presets.children)button.setAttribute('aria-pressed',button.dataset.color===current.accent.toLowerCase());
  }
  function choose(layout){
    if(layout===draft.template)return;
    switchTemplate(draft,layout);
    sync();changed();
    form.dispatchEvent(new CustomEvent('layoutchange',{detail:'home'}));
  }
  for(const [id,[title,about]] of Object.entries(catalog)){
    quick.add(new Option(title+' · '+(id==='classic'?'Original':about),id));
    const card=create('button');
    card.type='button';
    card.dataset.layout=id;
    card.title=about;
    card.innerHTML='<span aria-hidden="true"><i></i><b></b></span>';
    card.append(title);
    card.onclick=()=>choose(id);
    picker.append(card);
  }
  quick.onchange=()=>choose(quick.value);
  function sync(){
    const {template,theme,palettes}=draft;
    for(const button of picker.children){
      const id=button.dataset.layout;
      button.setAttribute('aria-pressed',id===template);
      paintCard(button,id===template?draft:palettes[id]||defaultsFor(id));
    }
    quick.value=template;
    panel.querySelector('#layout-description').textContent=catalog[template][0]+' · '+catalog[template][1];
    form.elements.theme.value=theme;
    for(const [key,{picker,hex}] of Object.entries(colors)){
      picker.value=draft[theme][key];
      hex.value=picker.value.toUpperCase();
    }
    suggestions(template,theme).forEach((color,i)=>{
      const button=presets.children[i];
      button.dataset.color=color;
      button.style.backgroundColor=color;
      button.style.color=foreground(color);
      button.title=(i===0?'Default accent ':'Accent ')+color.toUpperCase();
      button.setAttribute('aria-label',button.title);
    });
    for(const key of ['headingFont','bodyFont'])panel.querySelector('#'+key).value=draft[key];
    updateContrast();
  }
  for(const radio of panel.querySelectorAll('[name=theme]')){
    radio.oninput=()=>{draft.theme=radio.value;sync()};
  }
  for(const [key,label] of Object.entries({accent:'Accent',background:'Background',text:'Text'})){
    const field=create('div');
    const caption=create('label',label);
    const inputs=create('div');
    inputs.className='color-input';
    const picker=create('input');
    picker.type='color';
    picker.setAttribute('aria-label',label+' color');
    const hex=create('input');
    caption.htmlFor=hex.id='hex-'+key;
    hex.maxLength=7;
    hex.spellcheck=false;
    hex.autocomplete='off';
    hex.pattern='#?[A-Fa-f0-9]{6}';
    hex.title='Enter six hexadecimal digits, such as #2261F6';
    hex.required=true;
    picker.oninput=()=>{
      draft[draft.theme][key]=picker.value;
      hex.value=picker.value.toUpperCase();
      updateContrast();
    };
    hex.oninput=()=>{
      if(!hex.validity.valid)return;
      picker.value='#'+hex.value.replace('#','');
      draft[draft.theme][key]=picker.value;
      updateContrast();
    };
    hex.onblur=()=>{if(hex.validity.valid)hex.value=picker.value.toUpperCase()};
    colors[key]={picker,hex};
    inputs.append(picker,hex);
    field.append(caption,inputs);
    palette.append(field);
  }
  for(const _ of suggestions(draft.template,draft.theme)){
    const button=create('button');
    button.type='button';
    button.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l4 4 8-8"/></svg>';
    button.onclick=()=>{
      colors.accent.picker.value=button.dataset.color;
      colors.accent.picker.dispatchEvent(new Event('input',{bubbles:true}));
    };
    presets.append(button);
  }
  for(const key of ['headingFont','bodyFont']){
    const select=panel.querySelector('#'+key);
    for(const [id,[name,family]] of Object.entries(fonts)){
      const option=new Option(name,id);
      option.style.fontFamily=family;
      select.add(option);
    }
    select.oninput=()=>{draft[key]=select.value};
  }
  reset.onclick=()=>{
    draft[draft.theme]=defaultsFor(draft.template)[draft.theme];
    sync();changed();
  };
  panel.querySelector('#reset-fonts').onclick=()=>{
    draft.headingFont=draft.bodyFont='jakarta';
    sync();
    changed();
  };
  sync();
  return ()=>structuredClone(draft);
}
const readAppearance=setupAppearance();
const suggestedSkills=new Set([...Object.values(iconNames),'Machine Learning','Data Visualization','Communication','Leadership','Data Analysis','Seaborn','SQL Server','React Native','PySpark','Google Cloud Platform','Amazon Web Services']);
for(const name of [...suggestedSkills].sort((a,b)=>a.localeCompare(b))){
  document.querySelector('#skill-names').append(new Option(name,name));
}
function addRecord(key,item,parent,before){
  const [,fields,singular]=groups[key];
  const row=create('fieldset');
  row.setAttribute('aria-label',singular||'Profile');
  for(const [field,labelText] of Object.entries(fields)){
    const label=create('label',labelText);
    const wide=multiline.includes(field);
    const input=create(wide?'textarea':field==='cover'?'select':'input');
    input.name=field;
    if(wide)label.className='full';
    if(field==='email')input.type='email';
    const upload=['portrait','resume','image'].includes(field)||(key==='certifications'&&field==='link');
    if(!upload && ['linkedin','github','otherSocial','link'].includes(field)){
      input.type='url';
      input.pattern='https?://.+';
      input.placeholder='https://';
    }
    if(field==='cover'){
      for(const text of ['Sales','Churn','Delivery'])input.add(new Option(text,text));
    }
    if(field==='current'){
      input.type='checkbox';
      label.className='check';
      input.checked=Boolean(item[field]);
      label.prepend(input);
    }else{
      input.value=item[field]??(field==='cover'?'Sales':'');
      input.required=required.includes(field);
      label.append(input);
    }
    input.oninput=()=>{
      if(input.type!=='checkbox')input.setCustomValidity(input.value && !input.value.trim()?'Enter a value or clear this field.':'');
    };
    row.append(upload?uploadControl(input,field,labelText,item):label);
  }
  if(key==='profile'){
    const select=create('select'),label=create('label','Floating widgets');
    select.name='widgets';
    select.add(new Option('Auto · based on professional title','auto'));
    for(const [id] of careers)select.add(new Option(portfolioAppearance.catalog[id]?.[1]|| (id==='data'?'Analytics':'General'),id));
    select.add(new Option('Match selected template','template'));
    select.add(new Option('No widgets','none'));
    select.value=item.widgets||'auto';
    const role=row.elements.namedItem('role');
    function paint(){
      const title=role.value;
      const match=careerFor(title,readAppearance().template)[0];
      select.options[0].textContent='Auto · '+(portfolioAppearance.catalog[match]?.[1]||(match==='data'?'Analytics':'General'));
      renderWidgets(row.querySelector('.crop-editor .visual'),title,readAppearance().template,select.value);
    }
    label.append(select);
    row.querySelector('.upload-box').append(label);
    role.addEventListener('input',paint);select.oninput=paint;
    form.addEventListener('layoutchange',paint);
    paint();
  }
  if(key==='projects')setupProjectRelease(row,item);
  if(key==='skills'||key==='certifications')attachIconPicker(row,key,item);
  if(key==='certifications')setupCertificate(row,item);
  if(singular){
    const remove=create('button','Remove '+singular);
    remove.type='button';
    remove.className='remove full';
    remove.onclick=()=>{
      row.cancelLookup?.();
      const next=row.nextElementSibling;
      row.remove();
      changed();
      notice.textContent='';
      const undo=create('button','Undo removal');
      undo.className='remove';
      undo.type='button';
      undo.onclick=()=>{parent.insertBefore(row,next);row.refreshRelease?.();notice.textContent='';changed()};
      notice.append('Entry removed. ',undo);
    };
    row.append(remove);
  }
  if(singular)recordPanel(row,key,singular);
  parent.insertBefore(row,before);
  return row;
}
for(const [key,[title,,singular]] of Object.entries(groups)){
  const section=create('details');
  section.id='edit-'+key;
  section.append(create('summary',title));
  if(!singular){
    section.open=false;
    addRecord(key,profile,section,null);
  }else{
    const add=create('button','+ Add '+singular);
    add.type='button';
    add.className='btn outline';
    const enhanced=true;
    add.onclick=()=>{
      changed();
      const row=addRecord(key,{},section,enhanced?add.nextElementSibling:add);
      row.querySelector(key==='certifications'?'input[name=link]':'input[name]').focus();
      if(enhanced)row.scrollIntoView({block:'nearest'});
    };
    section.append(add);
    for(const item of profile[key]){
      const entry=addRecord(key,item,section,enhanced?null:add);
      if(profile[key].length>1)entry.querySelector('.record-title').click();
    }
  }
  form.append(section);
}
const readSections=setupSectionEditor(form,profile.sections,changed);
function syncRequired(){
  const hidden=new Set(readSections().filter(s=>!s.visible).map(s=>s.id));
  for(const field of ['role','portrait','intro','email']){
    form.querySelector('#edit-profile [name="'+field+'"]').required=!hidden.has(field==='email'?'contact':'home');
  }
}
syncRequired();
form.addEventListener('layoutchange',syncRequired);
form.addEventListener('invalid',event=>{
  event.target.closest('fieldset')?.expandRecord?.();
  for(let node=event.target;node!==form;node=node.parentElement){
    if(node.tagName==='DETAILS')node.open=true;
  }
},true);
function readProfile(){
  const result={appearance:readAppearance(),sections:readSections()};
  for(const key of Object.keys(groups)){
    const records=Array.from(document.querySelectorAll('#edit-'+key+' fieldset'),row=>{
      const fields=Array.from(row.elements).filter(input=>input.name);
      const record=Object.fromEntries(fields.map(input=>[input.name,input.type==='checkbox'?input.checked:input.value.trim()]));
      if(!record.icon)delete record.icon;
      if(!record.badge)delete record.badge;
      if(key==='profile'){
        record.portraitCrop=fileControls.get(row.elements.namedItem('portrait')).cropEditor.value();
      }
      if(key==='projects'){
        if(!record.autoRelease)delete record.autoRelease;
        else if(portfolioReleases.fallback(portfolioReleases.repository(record.link),row.releaseSnapshot))
          record.releaseSnapshot=row.releaseSnapshot;
        const extra=fileControls.get(row.elements.namedItem('image')).entries().slice(1);
        if(extra.length)record.screenshots=extra.map(entry=>entry.path);
      }
      return record;
    });
    if(key==='profile')Object.assign(result,records[0]);
    else result[key]=records;
  }
  return result;
}

async function writeFile(handle,contents){
  const stream=await handle.createWritable();
  await stream.write(contents);
  await stream.close();
}

async function saveToFile(data,uploads){
  if(!fileAccess)throw new Error(launcherHelp);
  let handle=fileHandle;
  if(uploads.length){
    if(!window.showDirectoryPicker)throw new Error(launcherHelp);
    directory??=await window.showDirectoryPicker({mode:'readwrite'});
    handle=await directory.getFileHandle('portfolio.js');
    if(fileHandle && !await handle.isSameEntry(fileHandle))throw new Error('Select the same folder as your open portfolio.js.');
  }
  if(!handle)[handle]=await window.showOpenFilePicker({multiple:false});
  if(handle.name!=='portfolio.js')throw new Error('Choose the existing portfolio.js in your portfolio folder.');
  const file=await handle.getFile();
  if(!profileFile.matches(await file.text(),saved))throw new Error(conflict);
  if(uploads.length){
    const assets=await directory.getDirectoryHandle('assets');
    for(const upload of uploads){
      const target=await assets.getFileHandle(upload.path.slice('assets/'.length),{create:true});
      await writeFile(target,upload.file);
    }
  }
  await writeFile(handle,profileFile.serialize(data));
  fileHandle=handle;
  instructions.textContent='Connected to portfolio.js. Changes save directly to this file.';
}

async function saveToServer(data,files){
  const uploads=await Promise.all(files.map(encodeUpload));
  const response=await fetch(uploads.length?'/api/profile?uploads':'/api/profile',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({previous:saved,data,uploads})
  });
  if(response.status===409)throw new Error(conflict);
  if(response.status===413)throw new Error('Save fewer files or shorten the text. Each save allows 30 MB of files and 2 MB of portfolio data.');
  if(response.status===422)throw new Error('A selected file could not be verified. Check its format and try again.');
  if(response.status!==204 || response.headers.get('X-Portfolio-Saved')!=='yes'){
    throw new Error('Could not save. Check that the folder is writable. '+launcherHelp);
  }
}

window.addEventListener('keydown',event=>{
  if(!(event.ctrlKey||event.metaKey)||event.altKey||event.shiftKey||event.key.toLowerCase()!=='s')return;
  event.preventDefault();
  if(event.repeat||event.isComposing||publishing||saveButton.disabled||document.querySelector('dialog[open]'))return;
  form.requestSubmit(saveButton);
});
form.onsubmit=event=>{
  event.preventDefault();
  saveChanges();
};
async function saveChanges(){
  if(saveButton.disabled)return;
  if(pendingSelections)return statusMessage('Files are still loading. Save again in a moment.','pending');
  const controls=activeControls();
  const files=controls.flatMap(control=>control.entries()).filter(entry=>entry.file);
  if(files.reduce((sum,entry)=>sum+entry.file.size,0)>profileFile.maxBatch){
    return statusMessage('Choose up to 30 MB of new files per save. Remove some selections and try again.','error');
  }
  const data=readProfile();
  form.inert=true;
  notice.inert=true;
  saveButton.disabled=true;
  publishButton.disabled=true;
  saveButton.textContent='Saving…';
  statusMessage('Saving changes…','pending');
  try{
    if(localServer)await saveToServer(data,files);
    else await saveToFile(data,files);
    saved=data;
    controls.forEach(control=>control.committed());
    form.dispatchEvent(new Event('draftchange'));
    dirty=JSON.stringify(readProfile())!==JSON.stringify(saved);
    if(dirty)statusMessage('Saved. You have newer unsaved changes.','pending');
    else{
      notice.textContent='';
      statusMessage(files.length?'Portfolio and files saved.':'Saved to portfolio.js.','success');
    }
    if(localServer && 'BroadcastChannel' in window){
      const channel=new BroadcastChannel('portfolio');
      channel.postMessage('saved');
      channel.close();
    }
    return !dirty;
  }catch(error){
    if(!localServer)directory=null;
    const message=error.name==='AbortError'?'Save cancelled. Your edits are still here.':
      error.name==='Error'?error.message:'Could not write to portfolio.js. '+launcherHelp;
    statusMessage(message,'error');
  }finally{
    form.inert=false;
    notice.inert=false;
    saveButton.disabled=false;
    publishButton.disabled=false;
    saveButton.textContent='Save changes';
  }
}

function setupPublishing(){
  const dialog=document.querySelector('#publish-dialog');
  const title=document.querySelector('#publish-title');
  const message=document.querySelector('#publish-message');
  const list=document.querySelector('#publish-files');
  const note=document.querySelector('#publish-note');
  const links=document.querySelector('#publish-links');
  const commit=document.querySelector('#publish-commit');
  const close=document.querySelector('#publish-close');
  const confirm=document.querySelector('#publish-confirm');
  const upgrade=document.querySelector('#review-template');
  let reviewId;

  function show(heading,text,state=''){
    title.textContent=heading;
    message.textContent=text;
    message.dataset.state=state;
    list.hidden=note.hidden=confirm.hidden=state!=='review';
    upgrade.hidden=state!=='upgrade';
    links.hidden=state!=='done';
    close.disabled=publishing;
    close.textContent=state==='review'||state==='loading'?'Cancel':'Close';
  }
  function done(hash,updated){
    commit.href=portfolioStudio.target.url+'/commit/'+hash;
    commit.textContent='Commit '+hash.slice(0,7)+' ↗';
    show(updated?'Published to GitHub':'Already up to date',updated
      ?'Pushed to '+portfolioStudio.target.branch+'. Check Settings > Pages to enable hosting from this branch and its root folder.'
      :'The selected files match your saved portfolio. No new commit was needed.','done');
    statusMessage(updated?'Published to GitHub.':'Up to date on GitHub.','success');
  }
  async function request(action,body){
    let response,data;
    try{
      response=await fetch('/api/publish/'+action,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,...portfolioStudio.publishData()})
      });
      data=await response.json();
    }catch{
      throw new Error('Could not reach the publisher. Restart Start Editor.cmd and reload this page. Check GitHub before retrying.');
    }
    if(!response.ok)throw new Error(data.error||'Could not complete the request. Please try again.');
    return data;
  }
  function cancel(){
    if(publishing)return;
    if(reviewId)request('cancel',{id:reviewId}).catch(()=>{});
    reviewId=null;
    dialog.close();
  }
  close.onclick=cancel;
  dialog.oncancel=event=>{event.preventDefault();cancel()};

  publishButton.onclick=()=>review(false);
  upgrade.onclick=()=>review(true);
  async function review(includeTemplate){
    if(!localServer){
      show('Open the local editor','Double-click Start Editor.cmd in your portfolio folder to enable GitHub publishing.');
      return dialog.showModal();
    }
    if(!await portfolioStudio.ready || !portfolioStudio.target || !portfolioStudio.account)return portfolioStudio.open('git');
    if(pendingSelections)return statusMessage('Wait for your files to load, then publish.','pending');
    if(!form.reportValidity())return;
    if(dirty && !await saveChanges())return;
    publishButton.disabled=true;
    show('Checking GitHub…','Comparing your saved portfolio with '+portfolioStudio.target.branch+'. Nothing has been published yet.','loading');
    if(!dialog.open)dialog.showModal();
    try{
      const result=await request('review',{profile:saved,includeTemplate});
      if(!dialog.open){
        if(result.id)await request('cancel',{id:result.id});
        return;
      }
      if(result.needsTemplate){
        return show('Review a template update','The current site needs newer files for this layout, its saved palettes or release downloads. Review a one-time update to enable these features. Publishing the template can replace custom styles and scripts. Close to keep your site unchanged.','upgrade');
      }
      if(!result.changes.length)return done(result.base,false);
      reviewId=result.id;
      list.replaceChildren(...result.changes.map(name=>create('li',name)));
      const count=result.changes.length;
      show('Review changes','This will update '+count+(count===1?' file':' files')+' on '+portfolioStudio.target.branch+' for your public portfolio.','review');
    }catch(error){
      show('Could not review changes',error.message,'error');
    }finally{
      publishButton.disabled=false;
    }
  }
  confirm.onclick=async()=>{
    if(!reviewId || publishing)return;
    const id=reviewId;
    reviewId=null;
    publishing=true;
    show('Publishing to GitHub…','Checking your account again before pushing. Keep this window open.');
    try{
      const result=await request('confirm',{id});
      done(result.commit,true);
    }catch(error){
      show('Publication unconfirmed',error.message+' Your local edits are saved.','error');
    }finally{
      publishing=false;
      close.disabled=false;
      close.focus();
    }
  };
}
setupPublishing();

function recordPanel(row,key,singular){
  const bar=create('div'),grip=create('button','⠿'),title=create('button'),up=create('button','↑'),down=create('button','↓');
  row.classList.add('entry-panel');
  bar.className='record-bar full';
  for(const [btn,txt] of [[grip,'Drag to reorder'],[title,'Collapse or expand'],[up,'Move up'],[down,'Move down']]){
    btn.type='button';btn.title=txt+' '+singular;
    btn.setAttribute('aria-label',btn.title);
    bar.append(btn);
  }
  grip.className='record-grip';title.className='record-title';
  row.prepend(bar);
  const field=row.elements.namedItem(key==='skills'?'name':'title');
  function update(){title.textContent=field.value.trim()||'New '+singular;title.setAttribute('aria-expanded',!row.classList.contains('folded'))}
  field.addEventListener('input',update);row.addEventListener('change',update);
  title.onclick=()=>{row.classList.toggle('folded');update()};
  row.expandRecord=()=>{row.classList.remove('folded');update()};
  update();
  const records=()=>Array.from(row.parentElement.querySelectorAll(':scope>fieldset'));
  const moved=()=>{
    changed();
    const i=records().indexOf(row);
    notice.textContent=title.textContent+' moved to position '+(i+1)+' of '+records().length+'.';
    if(typeof followField==='function')followField(title);
  };
  function shift(delta){
    const items=records(),next=items[items.indexOf(row)+delta];
    if(!next)return;
    if(delta>0)next.after(row);else next.before(row);
    moved();bar.scrollIntoView({block:'nearest'});(delta>0?down:up).focus({preventScroll:true});
  }
  up.onclick=()=>shift(-1);down.onclick=()=>shift(1);
  grip.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();shift(e.key==='ArrowUp'?-1:1);grip.focus()}};
  grip.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    e.preventDefault();
    const parent=row.parentElement;
    const items=records(),start=items.indexOf(row);
    let offset=e.clientY,target=start,frameId,started=false;
    parent.setPointerCapture(e.pointerId);
    function track(){
      if(started){
        const delta=offset<115?-12:offset>innerHeight-55?12:0;
        if(delta)window.scrollBy({top:delta,behavior:'instant'});
        const rest=items.filter(r=>r!==row);
        target=rest.filter(r=>{const b=r.getBoundingClientRect();return offset>b.top+b.height/2}).length;
        for(const r of items)r.classList.remove('drop-above','drop-below');
        (rest[target]||rest.at(-1))?.classList.add(target===rest.length?'drop-below':'drop-above');
      }
      frameId=requestAnimationFrame(track);
    }
    function move(ev){
      if(ev.pointerId!==e.pointerId)return;
      offset=ev.clientY;
      if(!started&&Math.abs(offset-e.clientY)>4){
        started=true;parent.classList.add('sorting');row.classList.add('moving');
      }
    }
    function finish(ev){
      if(ev.pointerId!==e.pointerId)return;
      cancelAnimationFrame(frameId);
      parent.removeEventListener('pointermove',move);
      parent.removeEventListener('pointerup',finish);
      parent.removeEventListener('lostpointercapture',finish);
      for(const r of items)r.classList.remove('drop-above','drop-below','moving');
      parent.classList.remove('sorting');
      if(started&&ev.type==='pointerup'&&target!==start){
        const dest=items[target];
        if(target>start)dest.after(row);else dest.before(row);
        moved();bar.scrollIntoView({block:'center',behavior:'instant'});
      }
    }
    parent.addEventListener('pointermove',move);
    parent.addEventListener('pointerup',finish);
    parent.addEventListener('lostpointercapture',finish);
    track();
  };
}
