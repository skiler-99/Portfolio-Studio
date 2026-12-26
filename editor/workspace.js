// Editor navigation and preflight checks. Keep queries and review details in memory.
(()=>{
 const by=id=>document.getElementById(id);
 const paths={
  sections:'M3 4h18v5H3ZM3 13h7v7H3ZM14 13h7v7h-7Z',
  appearance:'M12 3C6 3 2 7 2 13s6 9 10 8c3-1-1-5 3-5 9 1 9-13-3-13ZM7 12h.2M10 8h.2M15 8h.2M18 12h.2',
  profile:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
  skills:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  projects:'M3 5h7l2 3h9v12H3ZM4 11h16',
  experience:'M3 7h18v13H3ZM9 7V4h6v3M3 12q9 5 18 0m-9 0v4',
  education:'M1 9l11-5 11 5-11 6ZM5 12v5q7 6 14 0v-5m3-2v7',
  certifications:'M19 9A7 7 0 1 1 5 9a7 7 0 0 1 14 0ZM8 15l-1 7 5-3 5 3-1-7M9 9l2 2 4-4',
  contact:'M3 5h18v14H3ZM3 6l9 7 9-7',
  go:'M4 12h15m-6-6 6 6-6 6'
 };
 function mark(key){
  const span=create('span');span.className='studio-mark';
  span.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';return span;
 }
 const sections=[...form.querySelectorAll(':scope>details')];
 const jump=by('jump-dialog'),query=by('jump-query'),list=by('jump-list'),review=by('privacy-dialog');
 function openPart(key,row){
   const part=by('edit-'+(key==='contact'||key==='home'?'profile':key));
   part.open=true;
   row?.expandRecord?.();
   const target=row|| (key==='contact'?part.querySelector('[name=email]'):part.querySelector('summary'));
   requestAnimationFrame(()=>{
     (target.querySelector('.record-title')||target).focus({preventScroll:true});
     target.scrollIntoView({block:'start'});
     if(key==='contact')followField(target);
   });
 }
 for(const part of sections){
   const head=part.querySelector('summary'),key=part.id.slice(5);
   head.dataset.title=head.textContent;
   head.prepend(mark(key));
   if(groups[key]?.[2]){
     const badge=create('span');badge.className='rows-count';head.append(badge);
     const count=()=>badge.textContent=part.querySelectorAll('fieldset').length;
     new MutationObserver(count).observe(part,{childList:true});count();
   }
 }
 for(const row of by('section-list').children){
   const id=row.dataset.section,label=row.querySelector('.section-label');
   const button=create('button');button.type='button';button.className='edit-link';
   button.title='Edit '+portfolioSections.labels[id];button.append(mark(id==='home'?'profile':id),label);
   row.querySelector('.move-up').before(button);
   button.onclick=()=>openPart(id);
 }
 let actions=[],selectedIndex=0;
 const choose=(item)=>{jump.close();item.run()};
 function render(){
   const text=query.value.trim().toLowerCase();
   list.replaceChildren();selectedIndex=0;
   const visible=actions.filter(item=>(item.title+' '+item.type).toLowerCase().includes(text));
   if(!visible.length)list.append(create('p','No results. Try a section name or a different word.'));
   for(const item of visible){
     const button=create('button');button.type='button';
     button.append(mark(item.icon),create('span',item.title),create('small',item.type));
     button.onclick=()=>choose(item);list.append(button);
   }
   highlight();
 }
 function highlight(){
   const buttons=list.querySelectorAll('button');
   buttons.forEach((button,i)=>button.classList.toggle('active',i===selectedIndex));
   buttons[selectedIndex]?.scrollIntoView({block:'nearest'});
 }
 function showJump(){
   actions=[];
   const add=(title,type,icon,run)=>actions.push({title,type,icon,run});
   for(const part of sections){
     const key=part.id.slice(5);
     add(part.querySelector('summary').dataset.title,'Section',key,()=>openPart(key));
   }
   add('Contact & social accounts','Section','contact',()=>openPart('contact'));
   for(const [id,title] of [['create-resume','Build PDF résumé'],['open-backups','Backups'],['open-site','Open folder'],['export-site','Export files'],['connect-site','Connect GitHub'],['privacy-check','Sharing review']]){
     add(title,'Action','go',()=>by(id).click());
   }
   for(const row of form.querySelectorAll('.entry-panel')){
     const key=row.parentElement.id.slice(5);
     add(row.querySelector('.record-title').textContent,groups[key][0],key,()=>openPart(key,row));
   }
   query.value='';jump.showModal();render();query.focus();
 }
 by('quick-find').onclick=showJump;
 query.oninput=render;
 query.onkeydown=e=>{
   const len=list.querySelectorAll('button').length;
   if(!len)return;
   if(e.key==='Enter'){e.preventDefault();list.children[selectedIndex].click()}
   else if(['ArrowUp','ArrowDown'].includes(e.key)){
     e.preventDefault();selectedIndex=(selectedIndex+(e.key==='ArrowDown'?1:-1)+len)%len;highlight();
   }
 };
 window.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.repeat&&!document.querySelector('dialog[open]')&&!document.body.matches('.is-cv,.preview-expanded')){
     e.preventDefault();showJump();
   }
 });
 for(const dialog of [jump,review])dialog.querySelector('button').onclick=()=>dialog.close();
 jump.onclose=()=>{actions=[];list.replaceChildren();query.value=''};
 by('privacy-edit').onclick=()=>{review.close();openPart('sections')};
 by('privacy-check').onclick=()=>{
   const data=readProfile(),out=by('privacy-content');
   out.replaceChildren();
   const visible=new Set(portfolioSections.visibleIds(data));
   function line(title,text,warn=false){
     const row=create('div');row.classList.toggle('attention',warn);
     row.append(create('strong',title),create('span',text));out.append(row);
   }
   const needed=[...form.querySelectorAll(':invalid')].filter(n=>n.matches('input,textarea,select'));
   if(needed.length)line('Before saving',needed.length+' fields need attention. Choose Save changes to find the first one.',true);
   if(data.email.endsWith('@example.com')||data.name==='Alex Morgan')line('Sample details','Replace the demo profile before publishing.',true);
   if(!visible.size)line('Empty page','Show at least one section.',true);
   line('Name on the site',data.name||'No name entered');
   line('Public sections',[...visible].map(id=>portfolioSections.labels[id]).join(' · ')||'None');
   const hidden=data.sections.filter(item=>!item.visible);
   if(hidden.length)line('Excluded from new copies',hidden.map(item=>portfolioSections.labels[item.id]).join(' · '));
   line('Contact details',visible.has('contact')?[data.email,data.phone,data.location,data.linkedin,data.github,data.otherSocial].filter(Boolean).join(' · ')||'None':'Hidden');
   const attachments=[
     ...(visible.has('home')?[data.portrait,data.resume]:[]),
     ...(visible.has('projects')?data.projects.flatMap(item=>[item.image,...item.screenshots||[]]):[]),
     ...(visible.has('certifications')?data.certifications.flatMap(item=>[item.badge,item.link]):[])
   ].filter(Boolean);
   line('Media and credential links',attachments.length?attachments.map(item=>item==='assets/portrait.png'?'Sample portrait':item).join(' · '):'None');
   if(visible.has('home')&&data.resume)line('Public résumé','Anyone can view the attached file, including any personal details inside it.',true);
   review.showModal();
 };
 review.onclose=()=>by('privacy-content').replaceChildren();
 const theme=by('flip-theme');
 function reflectTheme(){
   const dark=readAppearance().theme==='dark';
   theme.setAttribute('aria-pressed',dark);
   theme.title=dark?'Switch portfolio to light theme':'Switch portfolio to dark theme';
   theme.setAttribute('aria-label',theme.title);
 }
 theme.onclick=()=>{form.querySelector('input[name=theme]:not(:checked)').click();reflectTheme()};
 form.addEventListener('draftchange',reflectTheme);reflectTheme();
 if(!saveStatus.textContent)statusMessage('Saved locally','success');
})();
