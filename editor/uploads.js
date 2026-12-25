// Keep selected files in memory until the user saves the form.
const fileControls=new WeakMap();
function uploadControl(input,field,title,item){
  const multiple=field==='image';
  const formats=profileFile.formats[field];
  const box=create('div');
  box.className='upload-box'+(multiple||field==='portrait'||field==='resume'?' full':'');
  const header=create('div');
  header.className='upload-header';
  header.append(create('strong',title));
  const picker=create('label',multiple?'Add screenshots':'Choose file');
  picker.className='picker';
  const fileInput=create('input');
  fileInput.type='file';
  fileInput.multiple=multiple;
  fileInput.accept=formats.map(ext=>'.'+ext).join(',');
  fileInput.setAttribute('aria-label','Upload '+title.toLowerCase());
  picker.append(fileInput);
  header.append(picker);
  const hint=create('small',formats.filter(ext=>ext!=='jpeg').join(', ').toUpperCase()+' · 10 MB per file');
  const list=create('div');
  list.className='file-list';
  const alert=create('div');
  alert.className='upload-error';
  alert.setAttribute('role','alert');
  const manual=create('details');
  const manualLabel=create('label',multiple?'Cover path or URL':title+' path or URL');
  input.placeholder='assets/… or https://…';
  manualLabel.append(input);
  manual.append(create('summary','Use a path or URL'),manualLabel);
  if(field==='portrait')input.addEventListener('invalid',()=>{manual.open=true});
  if(field==='link')input.pattern='(?:https?://.+|assets/.+)';
  box.append(header,hint);
  const cropEditor=field==='portrait'?createCropEditor(box,item):null;
  box.append(list,alert,manual);
  if(field==='resume')box.append(create('small','Use Create PDF résumé above to build and attach a copy from your profile.'));
  let entries=[item[field],...(multiple?item.screenshots||[]:[])].filter(Boolean).map(path=>({path}));
  function release(entry){
    if(entry?.preview)URL.revokeObjectURL(entry.preview);
  }
  function render(){
    list.replaceChildren();
    if(!entries.length)cropEditor?.show(null);
    entries.forEach((entry,i)=>{
      if(field==='link' && /^https?:\/\//i.test(entry.path))return;
      const row=create('div');
      row.className='file-row';
      const url=entry.preview||entry.path;
      const safe=entry.preview || /^(?:https?:\/\/|[^:\x00-\x1f]+$)/i.test(url);
      const image=field==='portrait'||multiple||/\.(png|jpe?g|webp)(?:[?#]|$)/i.test(entry.path);
      if(cropEditor)cropEditor.show(safe?entry:null);
      else if(image && safe){
        const img=create('img');
        img.alt='';
        img.src=url;
        img.referrerPolicy='no-referrer';
        row.append(img);
      }
      const description=create('div');
      const stored=/^assets\/(?:portrait|image|resume|link)-[a-f0-9-]{36}\.([a-z]+)$/.exec(entry.path);
      const caption=multiple?'Screenshot '+(i+1):title;
      const name=entry.file?.name||(stored?caption+' ('+stored[1].toUpperCase()+')':entry.path.split('/').pop()||entry.path);
      const link=create('a',name);
      link.title=entry.file?.name||entry.path;
      if(safe){
        link.href=url;
        link.target='_blank';
        link.rel='noopener noreferrer';
      }
      description.append(link);
      if(multiple && i===0)description.append(create('small','Cover'));
      row.append(description);
      if(multiple && i){
        const promote=create('button','Set cover');
        promote.type='button';
        promote.onclick=()=>{entries.unshift(...entries.splice(i,1));sync()};
        row.append(promote);
      }
      if(field!=='portrait'||entry.path!=='assets/portrait.png'){
        const remove=create('button',field==='portrait'?'Use sample picture':'Remove');
        remove.type='button';
        remove.className='remove';
        if(field!=='portrait')remove.setAttribute('aria-label',remove.textContent+' '+name);
        remove.onclick=()=>{
          release(entry);
          entries.splice(i,1);
          if(field==='portrait')entries.push({path:'assets/portrait.png'});
          sync();
        };
        row.append(remove);
      }
      list.append(row);
    });
  }
  function sync(){
    const next=entries[0]?.path||'';
    if(field==='link'&&next!==input.value.trim())box.onLinkReplaced?.();
    input.value=next;
    input.setCustomValidity('');
    alert.textContent='';
    render();
    changed();
  }
  input.addEventListener('input',()=>{
    cropEditor?.show(null);
    release(entries[0]);
    entries[0]={path:input.value.trim()};
    alert.textContent='';
    list.replaceChildren();
  });
  input.addEventListener('change',()=>{
    if(!entries[0]?.path)entries.shift();
    sync();
  });
  fileInput.addEventListener('input',e=>e.stopPropagation());
  fileInput.onchange=async()=>{
    const selected=Array.from(fileInput.files);
    fileInput.value='';
    if(!selected.length)return;
    box.inert=true;
    pendingSelections++;
    try{
      const additions=[];
      for(const file of selected){
        const ext=file.name.split('.').pop().toLowerCase();
        if(file.size>profileFile.maxFile)throw new Error(file.name+' exceeds 10 MB.');
        if(!formats.includes(ext)||!profileFile.validFile(field,ext,new Uint8Array(await file.arrayBuffer()))){
          throw new Error('Unsupported file. Choose one of the formats listed above.');
        }
        additions.push({file,path:'assets/'+field+'-'+crypto.randomUUID()+'.'+ext});
      }
      if(!multiple){entries.forEach(release);entries=[]}
      for(const entry of additions){
        entry.preview=URL.createObjectURL(entry.file);
        entries.push(entry);
      }
      manual.open=false;
      sync();
      if(field==='link')await box.readFile(additions[0].file);
      if(cropEditor)box.scrollIntoView({block:'nearest'});
    }catch(error){
      alert.textContent=error.message;
    }finally{
      pendingSelections--;
      box.inert=false;
    }
  };
  fileControls.set(input,{
    cropEditor,
    entries:()=>entries,
    attachPdf(file){
      if(field!=='resume'||file.type!=='application/pdf'||file.size>profileFile.maxFile)return;
      entries.forEach(release);
      entries=[{file,path:'assets/resume-'+crypto.randomUUID()+'.pdf',preview:URL.createObjectURL(file)}];
      manual.open=false;
      sync();
    },
    committed(){
      for(const entry of entries){
        release(entry);
        delete entry.file;
        delete entry.preview;
      }
      render();
    }
  });
  render();
  return box;
}
let pendingSelections=0;
function activeControls(){
  return Array.from(form.elements).map(input=>fileControls.get(input)).filter(Boolean);
}
function encodeUpload({path,file}){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve({path,content:reader.result.split(',')[1]});
    reader.onerror=()=>reject(new Error('Could not read '+file.name+'. Select it again.'));
    reader.readAsDataURL(file);
  });
}
