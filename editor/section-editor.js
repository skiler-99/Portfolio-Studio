function setupSectionEditor(form,initial,changed){
  const {labels,layout}=portfolioSections;
  const list=form.querySelector('#section-list');
  const status=form.querySelector('#layout-status');
  const count=form.querySelector('#layout-count');
  const rows=new Map();
  let draft=layout(initial);
  let drag=null;

  function updateCount(){
    let shown=0;
    for(const {id,visible} of draft){
      const empty=id!=='home' && id!=='contact' && !form.querySelector('#edit-'+id+' fieldset');
      rows.get(id).querySelector('small').hidden=!empty;
      if(visible && !empty)shown++;
    }
    count.textContent=shown?shown+' of '+draft.length+' sections shown':'No sections to display';
  }
  function refresh(){
    draft.forEach(({id,visible},i)=>{
      const row=rows.get(id);
      if(list.children[i]!==row)list.insertBefore(row,list.children[i]||null);
      row.querySelector('.move-up').disabled=i===0;
      row.querySelector('.move-down').disabled=i===draft.length-1;
      const toggle=row.querySelector('[role=switch]');
      toggle.setAttribute('aria-checked',visible);
      toggle.title=(visible?'Hide ':'Show ')+labels[id];
    });
    updateCount();
  }
  function commit(id,message){
    refresh();
    status.textContent=message;
    changed();
    form.dispatchEvent(new CustomEvent('layoutchange',{detail:id}));
  }
  function move(id,to){
    const from=draft.findIndex(item=>item.id===id);
    if(to===from || to<0 || to>=draft.length)return;
    draft.splice(to,0,draft.splice(from,1)[0]);
    commit(id,labels[id]+' moved to position '+(to+1)+' of '+draft.length);
  }
  for(const [id,name] of Object.entries(labels)){
    const row=document.createElement('li');
    rows.set(id,row);
    row.dataset.section=id;
    row.innerHTML=`
      <span class="section-grip" aria-hidden="true"><svg viewBox="0 0 16 24">
        <circle cx="5" cy="6" r="1.6"/><circle cx="11" cy="6" r="1.6"/>
        <circle cx="5" cy="12" r="1.6"/><circle cx="11" cy="12" r="1.6"/>
        <circle cx="5" cy="18" r="1.6"/><circle cx="11" cy="18" r="1.6"/>
      </svg></span>
      <span class="section-label">${name}<small hidden>Empty</small></span>
      <button class="move-up" type="button" aria-label="Move ${name} up" title="Move up">${icon('up')}</button>
      <button class="move-down" type="button" aria-label="Move ${name} down" title="Move down">${icon('down')}</button>
      <button type="button" role="switch" aria-label="Show ${name}"></button>`;
    for(const step of [-1,1]){
      const button=row.querySelector(step<0?'.move-up':'.move-down');
      button.onclick=()=>{
        if(drag)return;
        move(id,draft.findIndex(item=>item.id===id)+step);
        (button.disabled?row.querySelector(step<0?'.move-down':'.move-up'):button).focus({preventScroll:true});
      };
    }
    row.querySelector('[role=switch]').onclick=()=>{
      if(drag)return;
      const item=draft.find(entry=>entry.id===id);
      item.visible=!item.visible;
      commit(id,name+(item.visible?' enabled':' hidden'));
    };
  }

  // During a drag only the list moves. Commit on release so cancellation is lossless.
  function position(){
    const {row,y,offset}=drag;
    const center=y-offset+row.offsetHeight/2;
    row.style.transform='';
    while(row.nextElementSibling && center>row.nextElementSibling.getBoundingClientRect().top){
      list.insertBefore(row.nextElementSibling,row);
    }
    while(row.previousElementSibling && center<row.previousElementSibling.getBoundingClientRect().bottom){
      list.insertBefore(row,row.previousElementSibling);
    }
    const bounds=list.getBoundingClientRect();
    const top=Math.max(bounds.top,Math.min(y-offset,bounds.bottom-row.offsetHeight));
    row.style.transform='translateY('+(top-row.getBoundingClientRect().top)+'px)';
  }
  function scrollEdge(){
    const top=document.querySelector('header').getBoundingClientRect().bottom+28;
    const bounds=list.getBoundingClientRect();
    const delta=drag.y<top && bounds.top<top?-9:drag.y>innerHeight-32 && bounds.bottom>innerHeight-32?9:0;
    if(delta){
      window.scrollBy({top:delta,behavior:'instant'});
      position();
    }
    drag.frame=requestAnimationFrame(scrollEdge);
  }
  list.addEventListener('pointerdown',event=>{
    const row=event.target.closest('li');
    if(drag || !row || event.button!==0 || !event.isPrimary || event.target.closest('button'))return;
    if(event.pointerType==='touch' && !event.target.closest('.section-grip'))return;
    list.setPointerCapture(event.pointerId);
    drag={row,pointer:event.pointerId,y:event.clientY,offset:event.clientY-row.getBoundingClientRect().top};
    row.classList.add('dragging');
    drag.frame=requestAnimationFrame(scrollEdge);
  });
  list.addEventListener('pointermove',event=>{
    if(drag?.pointer!==event.pointerId)return;
    drag.y=event.clientY;
    position();
  });
  function finish(drop){
    if(!drag)return;
    const {row,pointer,frame}=drag;
    drag=null;
    cancelAnimationFrame(frame);
    if(list.hasPointerCapture(pointer))list.releasePointerCapture(pointer);
    row.classList.remove('dragging');
    row.style.transform='';
    if(drop)move(row.dataset.section,Array.from(list.children).indexOf(row));
    else refresh();
  }
  list.addEventListener('pointerup',event=>{
    if(drag?.pointer!==event.pointerId)return;
    drag.y=event.clientY;
    position();
    finish(true);
  });
  list.addEventListener('lostpointercapture',event=>{if(event.pointerId===drag?.pointer)finish(false)});
  window.addEventListener('keydown',event=>{if(event.key==='Escape')finish(false)});
  window.addEventListener('blur',()=>finish(false));
  form.querySelector('#reset-layout').onclick=()=>{
    finish(false);
    draft=layout();
    commit('home','Default order and visibility restored');
  };
  refresh();
  // Keep empty sections labelled as records are added, removed or restored.
  const observer=new MutationObserver(updateCount);
  for(const id of Object.keys(labels)){
    const section=form.querySelector('#edit-'+id);
    if(section)observer.observe(section,{childList:true});
  }
  return ()=>layout(draft);
}
