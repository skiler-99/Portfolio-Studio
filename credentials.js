// Certificate text stays in the local editor. Only the reviewed fields are saved.
function certificateFields(text,filename,owner=''){
  const lines=text.split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);
  const stem=filename.replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ').trim();
  const dates=/\b(?:(?:\d{1,2}(?:st|nd|rd|th)?[ ,./-]+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[ ,./-]+(?:\d{1,2}(?:st|nd|rd|th)?[ ,./-]+)?(?:19|20)\d\d|(?:19|20)\d\d[ ./-]\d{1,2}[ ./-]\d{1,2}|\d{1,2}[ ./-]\d{1,2}[ ./-](?:19|20)\d\d)\b/i;
  const dateLines=lines.filter(line=>!/expir|valid until/i.test(line));
  const date=[...dateLines.filter(s=>/issued|completed|awarded/i.test(s)),...dateLines,stem]
    .map(s=>s.match(dates)?.[0]).find(Boolean)||'';
  const providers=['Samatrix Consulting Pvt. Ltd.','Cisco','Microsoft','Google','IBM','AWS','Oracle','LinkedIn Learning','HackerRank','Kaggle','Udemy','Coursera','edX','DataCamp','NPTEL','Infosys','Deloitte','Accenture','Forage','Simplilearn','Great Learning'];
  const label=(pattern)=>lines.map(s=>s.match(pattern)?.[1]?.trim()).find(Boolean);
  const source=label(/^(?:issued by|issuer|awarded by|provided by|offered by|authorized by)\s*[:–-]?\s+(.{2,80})$/i);
  const provider=s=>providers.find(name=>new RegExp('\\b'+(name.startsWith('Samatrix')?'Samatrix':name)+'\\b','i').test(s));
  const issuer=source || lines.map(provider).find(Boolean) || provider(stem) || '';
  const simplify=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
  function clean(line){
    return line.replace(dates,'').replace(/^(?:certificate (?:of )?(?:completion|achievement|participation)(?: in| for)?|certificate (?:in|for)|(?:has )?(?:successfully )?completed(?: the)?(?: course)?(?: in)?|course(?: name)?\s*:)\s*/i,'')
      .replace(/\s+(?:certificate|certification)$/i,'').replace(/^[\s:–-]+|[\s:–-]+$/g,'').trim();
  }
  const plausible=s=>s.length>=3 && s.length<105 && /[a-z]{2}/i.test(s)
    && ![simplify(owner),simplify(issuer),simplify(provider(s)||'')].includes(simplify(s))
    && !/^(certificate|certification|of completion|completion|congratulations|presented to|award|course|issued|issued by|date|signature|valid|expires|credential|verify|this |hereby|is awarded|awarded to|has |successfully|www\.|https?:|page |scan |id:|recipient|instructor|director|ceo|dean|on |student|participant|authorized by|provided by|offered by|issuer)\b/i.test(s)
    && !s.includes('@');
  const explicit=label(/^(?:course(?: name| title)?|title|program|training|certificate name)\s*[:–-]\s*(.+)$/i);
  const candidates=lines.map((line,index)=>{
    const value=clean(line);
    let score=0;
    if(/completed|completion of|course titled|course name|certificate in|course title/i.test(lines[index-1]||''))score+=6;
    if(/completed |certificate in |course:/i.test(line))score+=5;
    if(/\b(python|analytics|data|machine learning|cloud|sql|excel|ai|power bi|introduction|security|programming|development|engineering|fundamentals|internship)\b/i.test(value))score+=4;
    return {value,score};
  }).filter(c=>plausible(c.value)&&c.score>0).sort((a,b)=>b.score-a.score);
  const fileTitle=clean(stem.replace(/\b(certificate|certification|completion|scan|image|document|download|of completion)\b/gi,' ')
    .split(' ').filter(token=>!issuer || simplify(token)!==simplify(issuer.split(' ')[0])).join(' ').replace(/\s+/g,' '));
  const title=explicit || candidates[0]?.value || (plausible(fileTitle) && !/^(img|dsc|screenshot|whatsapp|file|cert)\b|[a-z0-9]{18}/i.test(fileTitle)?fileTitle:'');
  return {title,issuer,date};
}

function attachIconPicker(row,key,item){
  const certificate=key==='certifications';
  const field=row.elements.namedItem(certificate?'issuer':'name');
  const label=create('label',certificate?'Issuer icon':'Skill icon');
  const picker=create('span');
  picker.className='mark-picker';
  const tile=create('span');
  const select=create('select');
  select.name='icon';
  select.add(new Option('Automatic',''));
  for(const [value,text] of Object.entries(iconNames).sort((a,b)=>a[1].localeCompare(b[1])))
    select.add(new Option(text,value));
  if(Object.hasOwn(iconNames,item.icon))select.value=item.icon;
  function update(){
    const match=iconKey(field.value,certificate);
    select.options[0].textContent='Auto · '+iconNames[match];
    tile.innerHTML=logo(field.value,certificate?'medal':'code',select.value);
  }
  field.addEventListener('input',update);
  select.addEventListener('input',update);
  picker.append(tile,select);
  label.append(picker);
  field.closest('label').after(label);
  if(!certificate)field.setAttribute('list','skill-names');
  update();
}

let scanQueue=Promise.resolve();
function setupCertificate(row,item){
  const box=row.querySelector('.upload-box');
  box.classList.add('full','certificate-drop');
  row.prepend(box);
  const status=create('small');
  status.setAttribute('role','status');
  status.className='scan-note';
  box.prepend(status);
  const hint='Drop a file here or choose one. Check the suggested title, issuer and date before saving.';
  status.textContent=localServer?hint:'Open Start Editor.cmd to read certificate text. File names can still suggest details.';
  const input=box.querySelector('input[type=file]');
  box.ondragover=event=>{event.preventDefault();box.classList.add('over')};
  box.ondragleave=event=>{if(!box.contains(event.relatedTarget))box.classList.remove('over')};
  box.ondrop=event=>{
    event.preventDefault();
    box.classList.remove('over');
    if(event.dataTransfer.files.length!==1){status.textContent='Choose one certificate at a time.';return}
    input.files=event.dataTransfer.files;
    input.dispatchEvent(new Event('change'));
  };
  const suggested=new Map();
  for(const key of ['title','issuer','date']){
    row.elements.namedItem(key).addEventListener('input',()=>suggested.delete(key));
  }
  setupLinkImport(row,box,item,suggested);
  box.readFile=async file=>{
    status.textContent='Reading certificate on this computer…';
    const scan=async()=>{
      if(!localServer)return '';
      try{
        const response=await fetch('/api/certificate',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file});
        return response.ok?await response.text():'';
      }catch{return ''}
    };
    const text=await (scanQueue=scanQueue.then(scan,scan));
    const fields=certificateFields(text,file.name,form.querySelector('[name=name]').value);
    const filled=[];
    for(const [key,value] of Object.entries(fields)){
      const control=row.elements.namedItem(key);
      if(control.value && !suggested.has(key))continue;
      control.value=value;
      control.dispatchEvent(new Event('input',{bubbles:true}));
      if(value){filled.push(key);suggested.set(key,value)}
    }
    status.textContent=filled.length
      ?'Suggested '+filled.join(', ')+(text?'':' from the file name')+'. Review these fields before saving.'
      :'File attached. Check the details below and complete any blank fields.';
  };
}

function setupLinkImport(row,box,item,suggested){
  const link=row.elements.namedItem('link');
  const area=create('div');
  area.className='link-import';
  const label=create('label','Certificate link');
  const line=create('div');
  line.className='detect-row';
  link.placeholder='Paste a Credly or NetCredential link';
  link.autocomplete='off';
  link.spellcheck=false;
  label.htmlFor=link.id='credential-'+crypto.randomUUID();
  const detect=create('button','Detect');
  detect.type='button';
  line.append(link,detect);
  const info=create('small');
  info.setAttribute('role','status');
  const suggestion=create('div');
  suggestion.className='link-suggestion';
  const badge=create('input');
  badge.type='hidden';
  badge.name='badge';
  badge.value=item.badge||'';
  const sample=create('div');
  sample.className='badge-sample';
  area.append(label,line,info,suggestion,badge,sample);
  box.querySelector('details').replaceWith(area);
  box.prepend(area);
  const hint=localServer?'Public Credly and NetCredential links fill in the details automatically.':'Open Start Editor.cmd to detect public badge links.';
  info.textContent=hint;
  let entry=null,timer,controller;
  function display(){
    sample.replaceChildren();
    if(!badge.value)return;
    const img=create('img');
    img.alt='Imported credential preview';
    img.src=entry?.preview||badge.value;
    const remove=create('button','Use issuer icon instead');
    remove.type='button';
    remove.onclick=()=>{clearBadge();info.textContent='Using the issuer icon. The verification link is unchanged.';changed()};
    sample.append(img,remove);
  }
  function clearBadge(){
    if(entry)URL.revokeObjectURL(entry.preview);
    entry=null;
    badge.value='';
    display();
  }
  function setBadge({ext,content}){
    const bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0));
    const file=new File([bytes],'badge.'+ext,{type:'image/'+(ext==='jpg'?'jpeg':ext)});
    clearBadge();
    badge.value='assets/image-'+crypto.randomUUID()+'.'+ext;
    entry={path:badge.value,file,preview:URL.createObjectURL(file)};
    display();
    changed();
  }
  fileControls.set(badge,{
    entries:()=>entry?[entry]:[],
    committed(){
      if(entry)URL.revokeObjectURL(entry.preview);
      entry=null;
      suggested.clear();
      display();
    }
  });
  display();
  function applyFields(data,overwrite=false){
    let conflict=false;
    for(const key of ['title','issuer','date']){
      const input=row.elements.namedItem(key);
      if(!data[key]||input.value===data[key])continue;
      if(input.value.trim()&&!suggested.has(key)&&!overwrite){conflict=true;continue}
      input.value=data[key];
      input.dispatchEvent(new Event('input',{bubbles:true}));
      suggested.set(key,data[key]);
    }
    suggestion.replaceChildren();
    if(conflict){
      const accept=create('button','Use detected details');
      accept.type='button';
      accept.onclick=()=>applyFields(data,true);
      suggestion.append(create('small',[data.title,data.issuer,data.date].filter(Boolean).join(' · ')),accept);
    }
  }
  function supported(){
    return /^https:\/\/(?:(?:www\.)?credly\.com\/badges\/[a-f0-9-]{36}(?:\/public_url)?|verify\.netcredential\.com\/[a-z0-9_-]{5,100})\/?(?:[?#].*)?$/i.test(link.value.trim());
  }
  const idle=()=>{
    detect.disabled=!localServer||!supported();
    detect.textContent='Detect';
  };
  idle();
  function cancel(){
    if(timer){clearTimeout(timer);timer=null;pendingSelections--;}
    if(controller)controller.abort();
    controller=null;
    idle();
  }
  async function lookup(){
    cancel();
    if(!localServer||!supported())return;
    const task=controller=new AbortController();
    const url=link.value.trim();
    pendingSelections++;
    info.textContent='Reading the public credential…';
    detect.textContent='Cancel';
    suggestion.replaceChildren();
    const current=()=>controller===task&&link.value.trim()===url;
    try{
      const response=await fetch('/api/credential',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({link:url}),signal:task.signal});
      if(!response.ok){
        const result=await response.json();
        if(current())info.textContent=result.error||'Could not read the link. Enter the details manually.';
        return;
      }
      const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer='',details;
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        if(!current())return;
        buffer+=value;
        if(!details&&buffer.includes('\n')){
          const split=buffer.indexOf('\n');
          details=JSON.parse(buffer.slice(0,split));
          buffer=buffer.slice(split+1);
          // Keep equivalent issuer spellings together in the public filters.
          const sameIssuer=profile.certifications.find(c=>normalName(c.issuer)===normalName(details.issuer));
          if(sameIssuer)details.issuer=sameIssuer.issuer;
          applyFields(details);
          info.textContent='Details from '+details.provider+' are ready. Loading image…';
        }
      }
      if(!current())return;
      const image=JSON.parse(buffer);
      if(image){
        setBadge(image);
        info.textContent=details.provider==='NetCredential'
          ?'Review the full certificate image below before publishing.'
          :'Badge imported from Credly. Check the details before saving.';
      }else info.textContent='Check the detected details. No new image was available.';
    }catch{
      if(current())info.textContent='Could not complete the import. Try Detect again or enter the details manually.';
    }finally{
      pendingSelections--;
      if(controller===task){controller=null;idle()}
    }
  }
  detect.onclick=()=>{
    if(controller){cancel();info.textContent='Import cancelled. Review any details already filled in.'}
    else lookup();
  };
  function resetLink(){
    cancel();
    clearBadge();
    suggestion.replaceChildren();
    info.textContent=hint;
    for(const key of suggested.keys())row.elements.namedItem(key).value='';
    suggested.clear();
    row.elements.namedItem('issuer').dispatchEvent(new Event('input',{bubbles:true}));
  }
  box.onLinkReplaced=resetLink;
  row.cancelLookup=cancel;
  link.addEventListener('input',()=>{
    resetLink();
    if(localServer&&supported()){
      info.textContent='Checking link…';
      pendingSelections++;
      timer=setTimeout(lookup,400);
    }
  });
}

if(typeof module!=='undefined')module.exports={certificateFields};
