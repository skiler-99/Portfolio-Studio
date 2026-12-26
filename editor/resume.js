// The same ordered text feeds the preview, PDF and system print fallback.
function resumeContent(data){
  const sections=typeof module==='undefined'?portfolioSections:require('../site/sections.js');
  const visible=new Set(sections.visibleIds(data));
  const rows=[],tips=[];
  const line=(text,style='body')=>{
    if(typeof text==='string'&&text.trim())rows.push({text:text.trim(),style});
  };
  const join=items=>items.filter(Boolean).join('  |  ');
  line(data.name,'name');
  line(data.role,'role');
  if(visible.has('contact')){
    line(join([data.email,data.phone,data.location]),'contact');
    for(const url of [data.linkedin,data.github,data.otherSocial])if(/^https?:\/\//i.test(url))line(url,'contact');
  }else tips.push('Contact is hidden. Show it to include your email and phone.');
  if(visible.has('home')&&data.intro){
    line('Professional Summary','section');
    line(data.intro);
  }
  if(visible.has('skills')){
    line('Skills','section');
    line(data.skills.map(s=>s.name).filter(Boolean).join(', '));
  }else tips.push('List relevant tools and skills you can demonstrate.');
  function history(key,title){
    if(!visible.has(key))return;
    line(title,'section');
    for(const item of data[key]){
      line(join([item.title,item.organization,item.dates]),'entry');
      line(item.description);
    }
    if(data[key].some(e=>!e.dates))tips.push('Include dates for each '+title.toLowerCase()+' entry.');
  }
  history('experience','Experience');
  if(visible.has('projects')){
    line('Projects','section');
    for(const item of data.projects){
      line(item.title+(item.current?' (in progress)':''),'entry');
      line(item.tools,'tools');
      for(const text of [item.summary,item.method,item.result])line(text);
      if(/^https?:\/\//i.test(item.link))line(item.link,'contact');
    }
    if(data.projects.some(item=>!item.result))tips.push('Add project outcomes where available. Use numbers you can verify.');
  }
  history('education','Education');
  if(visible.has('certifications')){
    line('Certifications','section');
    for(const c of data.certifications)line(join([c.title,c.issuer,c.date]),'body');
  }
  if(!visible.has('experience')&&!visible.has('projects'))tips.push('Include projects or experience that show how you applied your skills.');
  return {rows,tips};
}
function resumeDefinition(rows){
  return {
    info:{title:rows[0].text+' - Resume',author:rows[0].text},
    pageSize:'A4',pageMargins:[43,38,43,40],
    defaultStyle:{font:'Roboto',fontSize:10.5,lineHeight:1.22,color:'#202d3d'},
    styles:{
      name:{fontSize:23,bold:true,color:'#112a47'},
      role:{fontSize:13,bold:true,color:'#1c5079',margin:[0,0,0,4]},
      contact:{fontSize:10,color:'#304966',margin:[0,1,0,0]},
      section:{fontSize:13,bold:true,color:'#143e65',margin:[0,11,0,2]},
      entry:{fontSize:11,bold:true,color:'#132944',margin:[0,4,0,1]},
      tools:{fontSize:10,color:'#304966',margin:[0,0,0,2]},
      body:{margin:[0,1,0,1]}
    },
    content:rows.map(row=>({...row})),
    pageBreakBefore(node,context){
      if(!['section','entry'].includes(node.style))return false;
      const following=context.getFollowingNodesOnPage();
      return !following.length||node.style==='section'&&following.length===1&&following[0].style==='entry';
    }
  };
}

if(typeof module!=='undefined')module.exports={resumeContent,resumeDefinition};
if(typeof document!=='undefined')(()=>{
 const el=id=>document.getElementById('cv-'+id),page=el('page'),stage=el('stage'),panel=el('workspace'),status=el('status');
 const fontNames=['Segoe UI','Arial','Calibri','Cambria','Georgia','Times New Roman','Verdana','Trebuchet MS','Consolas','Tahoma','Garamond','Courier New'];
 const colors={clean:'#215382',journal:'#633833',modern:'#0c6667',atlas:'#294ea4',folio:'#9b402c',slate:'#463389'};
 let revision=null;
 let selected=null,section=null,history=[],pos=-1,scroll=0,owner='',saved='',timer,writing=Promise.resolve(),busy=false,loading=false;
 const active=()=>!panel.hidden;
 if(!window.chrome?.webview){
   el('attach').hidden=true;
   el('download').textContent='Print / Save PDF';
   el('print').hidden=true;
 }
 const say=(text,error=false)=>{status.textContent=text;status.style.color=error?'#a42424':''};
 const btn=(title,html,action)=>{
   const b=create('button');b.type='button';b.innerHTML=html;b.title=title;b.setAttribute('aria-label',title);
   b.onmousedown=e=>e.preventDefault();b.onclick=action;return b;
 };
 const glyph=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const count=()=>{paginate();el('count').textContent=(page.innerText.trim().match(/\S+/g)||[]).length+' words'};
 const name=()=>readProfile().name.replace(/[^\p{L}\p{N}_ -]/gu,'').trim().slice(0,70)||'Portfolio';
 function validAddress(address){
   try{const u=new URL(address);return ['https:','http:','mailto:','tel:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}
 }
 function clean(html){
   const temp=document.createElement('template');
   temp.innerHTML=html;
   for(const item of temp.content.querySelectorAll('*')){
     if(!/^(P|B|DIV|EM|I|U|STRIKE|S|SUB|SUP|BR|STRONG|SPAN|A|H2|H3|OL|UL|LI|FONT|BLOCKQUOTE)$/.test(item.tagName)){
       item.replaceWith(...item.childNodes);continue;
     }
     const safe=document.createElement('span');
     for(const k of ['font-family','font-size','font-weight','font-style','color','background-color','text-align','text-decoration','text-decoration-line','line-height','margin-left','letter-spacing','vertical-align']){
       const value=item.style.getPropertyValue(k);
       if(value&&!/url|var\(/i.test(value))safe.style.setProperty(k,value);
     }
     for(const attr of [...item.attributes]){
       const k=attr.name,v=attr.value;
       if(k==='class'&&/^(cv-(name|role|entry|summary|contact|body|tools|section)|break-before)( break-before)?$/.test(v))continue;
       if(k==='href'&&item.tagName==='A'&&validAddress(v))continue;
       if(item.tagName==='FONT'&&['face','size','color'].includes(k))continue;
       item.removeAttribute(k);
     }
     if(safe.style.cssText)item.style.cssText=safe.style.cssText;
   }
   return temp.innerHTML;
 }
 function newPart(){
   const part=create('section');part.contentEditable='true';part.setAttribute('role','textbox');part.setAttribute('aria-multiline','true');
   page.append(part);return part;
 }
 function seed(){
   const source=resumeContent(readProfile());
   page.replaceChildren();
   let part=newPart();
   for(const {style,text} of source.rows){
     if(style==='section')part=newPart();
     const p=create(style==='section'?'h2':style==='entry'?'h3':'p');
     p.className='cv-'+style;
     if(validAddress(text)){const link=create('a',text);link.href=text;p.append(link)}else p.textContent=text;
     part.append(p);
   }
   el('tips').textContent=source.tips.join(' ')||'Keep dates, links and contact details current.';
   section=page.firstChild;selected=null;stage.scrollTop=0;
 }
 function options(){
   for(const b of panel.querySelectorAll('[data-cv]'))b.setAttribute('aria-pressed',b.dataset.cv===page.dataset.design);
   const letter=el('paper').value==='Letter';
   const canvas=el('canvas');
   page.dataset.spacing=el('spacing').value;
   canvas.style.setProperty('--sheet-width',letter?'215.9mm':'210mm');
   canvas.style.setProperty('--sheet-height',letter?'279.4mm':'297mm');
   canvas.style.setProperty('--inset',el('margin').value+'mm');
   page.style.setProperty('--cv',el('accent').value);
   el('print-rule').textContent='@page{size:'+(letter?'letter':'A4')+';margin:'+el('margin').value+'mm;'+(el('numbers').checked?'@bottom-right{content:counter(page) " / " counter(pages);font:9pt Arial;color:#586375}':'')+'}';
   fit();
 }
 // Native fragmentation preserves the caret, lists and hyperlinks across sheets.
 // Scale the outside only. Changing zoom must never change line or page breaks.
 const canvas=el('canvas'),sizeBox=el('size-box'),sheets=el('sheets');
 const wraps=CSS.supports('column-wrap:wrap')&&CSS.supports('column-height:100px');
 const gap=26;
 let scale=1,pages=1,current=1,stride=1,caretFrame;
 function pageLabel(){
   const at=stage.scrollTop+stage.clientHeight/2-sizeBox.offsetTop;
   current=Math.min(pages,Math.max(1,Math.floor(at/stride)+1));
   const label=wraps?'Page '+current+' of '+pages:'Continuous';
   if(el('position').textContent!==label)el('position').textContent=label;
   el('prev').disabled=current<=1;el('next').disabled=current>=pages;
 }
 function jump(index){
   stage.scrollTop=sizeBox.offsetTop+stride*(index-1)-14;
   pageLabel();
 }
 el('prev').onclick=()=>jump(current-1);
 el('next').onclick=()=>jump(current+1);
 stage.addEventListener('scroll',pageLabel,{passive:true});
 function paginate(){
   if(!active()||matchMedia('print').matches)return;
   const height=(el('paper').value==='Letter'?279.4:297)*96/25.4;
   const width=page.offsetWidth,layout=page.offsetHeight;
   stride=(height+gap)*scale;
   pages=wraps?Math.max(1,Math.round((layout+gap)/(height+gap))):1;
   sizeBox.style.width=Math.ceil(width*scale)+'px';
   sizeBox.style.height=Math.ceil(layout*scale)+'px';
   if(sheets.childElementCount!==pages||sheets.dataset.numbered!==String(el('numbers').checked)){
     sheets.replaceChildren();sheets.dataset.numbered=el('numbers').checked;
     for(let n=1;n<=pages;n++){
       const sheet=create('div');
       if(wraps&&el('numbers').checked)sheet.append(create('small',n+' / '+pages));
       sheets.append(sheet);
     }
   }
   pageLabel();
 }
 function fit(){
   if(!active()||matchMedia('print').matches)return;
   const mode=el('zoom').value,letter=el('paper').value==='Letter';
   const wide=Math.min(1.18,(stage.clientWidth-50)/(letter?816:794));
   scale=mode==='fit'?wide:mode==='sheet'?Math.min(wide,(stage.clientHeight-52)/(letter?1056:1123)):Number(mode);
   scale=Math.max(.2,scale);
   canvas.style.transform='scale('+scale+')';
   paginate();
 }
 new ResizeObserver(fit).observe(stage);
 new ResizeObserver(paginate).observe(page);
 function followCaret(){
   cancelAnimationFrame(caretFrame);
   caretFrame=requestAnimationFrame(()=>{
     const selection=getSelection();
     if(!active()||!selection.rangeCount||!selection.isCollapsed||!page.contains(selection.focusNode))return;
     const caret=selection.getRangeAt(0).getBoundingClientRect(),box=stage.getBoundingClientRect();
     if(!caret.height)return;
     const sheet=Math.min(pages,Math.max(1,1+Math.floor((caret.top-sizeBox.getBoundingClientRect().top)/stride)));
     if(sheet!==current&&caret.height<box.height){
       const top=sizeBox.offsetTop+(sheet-1)*stride-12;
       stage.scrollTop=Math.min(stage.scrollTop+caret.top-box.top-25,Math.max(top,stage.scrollTop+caret.bottom-box.bottom+60));
       pageLabel();return;
     }
     if(caret.bottom>box.bottom-28)stage.scrollTop+=caret.bottom-box.bottom+54;
     if(caret.top<box.top+20)stage.scrollTop+=caret.top-box.top-44;
   });
 }
 function insertBreak(){
   focus();remember();
   if(!section||!selected||!section.contains(selected.startContainer))return;
   const tail=selected.cloneRange();
   tail.collapse(true);tail.setEnd(section,section.childNodes.length);
   const next=newPart();
   next.append(tail.extractContents());section.after(next);next.classList.add('break-before');
   next.style.lineHeight=section.style.lineHeight;
   if(!next.textContent.trim())next.innerHTML='<p><br></p>';
   if(!section.textContent.trim())section.innerHTML='<p><br></p>';
   section=next;selected=document.createRange();
   selected.selectNodeContents(next.firstChild);selected.collapse(true);
   focus();commit();next.scrollIntoView({block:'start',behavior:'instant'});followCaret();
 }
 el('break').onmousedown=e=>e.preventDefault();
 el('break').onclick=insertBreak;
 el('plain').onclick=async()=>{
   try{await navigator.clipboard.writeText(page.innerText.trim());say('Copied plain text for application forms.')}
   catch{say('Clipboard access is unavailable. Select the text and press Ctrl+C.',true)}
 };
 function snapshot(){
   return JSON.stringify({design:page.dataset.design,accent:el('accent').value,paper:el('paper').value,margin:el('margin').value,spacing:el('spacing').value,numbers:el('numbers').checked,
     parts:[...page.children].map(s=>({html:s.innerHTML,line:s.style.lineHeight,break:s.classList.contains('break-before')}))});
 }
 function restore(value){
   const doc=JSON.parse(value);
   if(!Array.isArray(doc?.parts)||!doc.parts.length||!Object.hasOwn(colors,doc.design))throw Error('Invalid draft');
   page.dataset.design=doc.design;
   el('paper').value=doc.paper==='Letter'?'Letter':'A4';
   el('margin').value=['10','15','21'].includes(doc.margin)?doc.margin:'15';
   el('accent').value=doc.accent;
   el('spacing').value=['compact','airy'].includes(doc.spacing)?doc.spacing:'normal';el('numbers').checked=doc.numbers===true;
   page.replaceChildren();
   for(const part of doc.parts){
     const item=newPart();item.innerHTML=clean(part.html);item.style.lineHeight=part.line||'';
     item.classList.toggle('break-before',!!part.break&&item!==page.firstChild);
   }
   selected=null;section=page.firstChild;
   options();list();count();
 }
 async function request(key,content){
   const r=await fetch('/api/resume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,content,revision})});
   if(r.status===409)throw Error('Conflict');
   if(!r.ok)throw Error('Draft unavailable');return r.json();
 }
 async function save(){
   if(!active()||loading)return true;
   clearTimeout(timer);
   const key=owner,value=snapshot();
   writing=writing.then(async()=>{
     if(saved===value)return true;
     try{
       const result=await request(key,value);
       revision=result.revision;
       if(owner===key)saved=value;
       if(!busy&&active()&&snapshot()===value)say('Draft saved on this device.');
       return true;
     }catch(error){say(error.message==='Conflict'?'Draft changed elsewhere. Save a PDF or copy the text before leaving.':'Could not save the draft. Check free space and save a PDF before leaving.',true);return false}
   });
   return writing;
 }
 function updateHistory(){
   el('undo').disabled=pos<=0;el('redo').disabled=pos>=history.length-1;
 }
 function commit(){
   if(!active()||loading)return;
   const value=snapshot();
   if(value===history[pos])return;
   history.splice(pos+1);history.push(value);if(history.length>65)history.shift();
   pos=history.length-1;
   count();list();updateHistory();
   say('Saving draft…');clearTimeout(timer);timer=setTimeout(save,450);
 }
 function travel(delta){
   if(!history[pos+delta])return;
   restore(history[pos+=delta]);updateHistory();save();
 }
 el('undo').onclick=()=>travel(-1);el('redo').onclick=()=>travel(1);
 function list(){
   const list=el('list');list.replaceChildren();
   const all=[...page.children];
   for(const [i,s] of all.entries()){
     const row=create('div'),label=i===0?'Profile':s.innerText.trim().split('\n')[0].slice(0,46)||'Untitled';
     s.setAttribute('aria-label',label);
     const focus=btn('Edit '+label,'',()=>{s.focus({preventScroll:true});(s.firstElementChild||s).scrollIntoView({block:'start'})});
     focus.textContent=label;
     row.append(focus);
     if(i){
       const up=btn('Move up','↑',()=>{all[i-1].before(s);commit()});
       const down=btn('Move down','↓',()=>{all[i+1].after(s);commit()});
       up.disabled=i===1;down.disabled=i===all.length-1;
       const split=btn('Start on new page',glyph('M5 9V3h14v6M5 15v6h14v-6M2 12h4m4 0h4m4 0h4'),()=>{s.classList.toggle('break-before');commit()});
       split.setAttribute('aria-pressed',s.classList.contains('break-before'));
       row.append(up,down,split,btn('Remove section',glyph('M6 6l12 12M18 6 6 18'),()=>{s.remove();selected=null;section=page.firstChild;commit()}));
     }
     list.append(row);
   }
 }
 el('new').onclick=()=>{
   const s=newPart();s.innerHTML='<h2>New section</h2><p>Write here</p>';commit();s.focus();
   const range=document.createRange();range.selectNodeContents(s.firstChild);getSelection().removeAllRanges();getSelection().addRange(range);s.scrollIntoView({block:'nearest'});
 };
 function design(key){
   page.dataset.design=key;el('accent').value=colors[key];options();commit();
 }
 panel.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>design(b.dataset.cv));
 el('refresh').onclick=()=>{if(confirm('Replace résumé text with your current visible portfolio details? You can undo this change.')){seed();commit()}};
 for(const id of ['margin','paper','accent','spacing','numbers'])el(id).oninput=()=>{options();commit()};
 el('zoom').onchange=fit;

 const findPanel=el('search'),term=el('query'),replacement=el('replacement');
 let found=0;
 function matches(){
   const needle=term.value;
   if(!needle.length)return [];
   const all=[];
   const walker=document.createTreeWalker(page,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
     const node=walker.currentNode,hay=node.data.toLowerCase();
     for(let i=hay.indexOf(needle.toLowerCase());i>=0;i=hay.indexOf(needle.toLowerCase(),i+needle.length)){
       const range=document.createRange();
       range.setStart(node,i);range.setEnd(node,i+needle.length);all.push(range);
     }
   }
   return all;
 }
 function find(delta=0){
   const results=matches();
   if(!results.length){el('matches').textContent=term.value?'No matches':'';return}
   found=(found+delta+results.length)%results.length;
   el('matches').textContent=(found+1)+' / '+results.length;
   const range=results[found];
   selected=range;section=range.startContainer.parentElement.closest('section');
   range.startContainer.parentElement.scrollIntoView({block:'center',behavior:'instant'});
   if(window.Highlight)CSS.highlights.set('cv-search',new Highlight(range));
 }
 function search(on){
   findPanel.hidden=!on;
   if(on){term.focus();term.select();find()}
   else if(window.Highlight)CSS.highlights.delete('cv-search');
 }
 el('find').onclick=()=>search(findPanel.hidden);
 el('close-search').onclick=()=>search(false);
 term.oninput=()=>{found=0;find()};
 el('next-match').onclick=()=>find(1);
 term.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();find(1)}};
 el('replace').onclick=()=>{
   const all=matches();
   for(const range of all.reverse()){
     const node=range.startContainer;
     node.replaceData(range.startOffset,range.endOffset-range.startOffset,replacement.value);
   }
   if(all.length)commit();
   search(false);say('Replaced '+all.length+' matches.');
 };
 el('save-draft').onclick=async()=>{if(await save())say('Draft saved on this device.')};

 const tools=new Map();
 function remember(){
   if(!active())return;
   const sel=getSelection();
   if(!sel.rangeCount||!page.contains(sel.anchorNode)||!page.contains(sel.focusNode))return;
   const node=sel.anchorNode,part=(node.nodeType===1?node:node.parentElement)?.closest('section');
   if(!part||part.parentNode!==page||!part.contains(sel.focusNode))return;
   selected=sel.getRangeAt(0).cloneRange();section=part;
   for(const [cmd,b] of tools)b.setAttribute('aria-pressed',document.queryCommandState(cmd));
 }
 document.addEventListener('selectionchange',remember);
 function focus(){
   const range=selected?.cloneRange();
   if(!section?.isConnected)section=page.firstChild;
   section.focus({preventScroll:true});
   if(range&&section.contains(range.commonAncestorContainer)){
     getSelection().removeAllRanges();getSelection().addRange(range);
   }
 }
 function command(cmd,arg){
   focus();document.execCommand('styleWithCSS',false,true);
   document.execCommand(cmd,false,arg??null);remember();commit();
 }
 function tool(container,cmd,title,html){
   const button=btn(title,html,()=>command(cmd));
   tools.set(cmd,button);el(container).append(button);
 }
 for(const [cmd,title,html] of [
   ['bold','Bold (Ctrl+B)','<b>B</b>'],['italic','Italic (Ctrl+I)','<i>I</i>'],['underline','Underline (Ctrl+U)','<u>U</u>'],['strikeThrough','Strikethrough','<s>S</s>']
 ])tool('emphasis',cmd,title,html);
 function link(){
   focus();remember();
   const node=getSelection().anchorNode;
   const a=(node?.parentElement)?.closest('a');
   if(a&&page.contains(a)){selected=document.createRange();selected.selectNodeContents(a)}
   document.getElementById('link-label').value=selected?.toString()||'';
   const url=document.getElementById('link-address');url.value=a?.href||'';url.setCustomValidity('');
   el('link').showModal();url.focus();
 }
 el('emphasis').append(btn('Insert or edit link (Ctrl+K)',glyph('M10 14l4-4m-3-3 3-3a5 5 0 0 1 7 7l-3 3m-5 3-3 3a5 5 0 0 1-7-7l3-3'),link));
 tool('emphasis','unlink','Remove link',glyph('M7 7 4 10a5 5 0 0 0 7 7l1-1M12 6l1-1a5 5 0 0 1 7 7l-2 2M3 3l18 18'));
 tool('emphasis','removeFormat','Clear formatting',glyph('M3 5h14M10 5v14M6 19h6M15 14l6 6m0-6-6 6'));
 document.getElementById('cancel-link').onclick=()=>el('link').close();
 document.getElementById('link-address').oninput=e=>e.target.setCustomValidity('');
 el('link').querySelector('form').onsubmit=e=>{
   e.preventDefault();
   const field=document.getElementById('link-address'),url=field.value.trim(),text=document.getElementById('link-label').value.trim();
   if(!validAddress(url)||!text){field.setCustomValidity('Use a valid web, email or phone address with a label.');field.reportValidity();return}
   const a=create('a',text);a.href=url;const range=selected?.cloneRange();el('link').close();selected=range;
   if(text===range?.toString())command('createLink',url);else command('insertHTML',a.outerHTML);
 };
 for(const [cmd,title,d] of [
   ['justifyLeft','Align left','M3 5h18M3 10h12M3 15h18M3 20h11'],
   ['justifyCenter','Center','M3 5h18M6 10h12M3 15h18M6 20h12'],
   ['justifyRight','Align right','M3 5h18M9 10h12M3 15h18M10 20h11'],
   ['justifyFull','Justify','M3 5h18M3 10h18M3 15h18M3 20h18'],
   ['insertUnorderedList','Bullet list','M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4'],
   ['insertOrderedList','Numbered list','M9 6h12M9 12h12M9 18h12M3 4h1v5M2 14q2-3 4 0l-4 5h4'],
   ['outdent','Decrease indent','M3 5h18M11 10h10M11 15h10M3 20h18M7 9l-4 3 4 3'],
   ['indent','Increase indent','M3 5h18M11 10h10M11 15h10M3 20h18M3 9l4 3-4 3']
 ])tool('paragraph',cmd,title,glyph(d));
 for(const font of fontNames)el('font').add(new Option(font,font));
 for(const size of [8,9,10,10.5,11,12,13,14,15,16,18,20,22,24,26,28,30,32,36,40,44,48])el('size').add(new Option(size+' pt',size));
 function applySize(size){
   focus();
   if(getSelection().isCollapsed){say('Select the words you want to resize first.');return}
   document.execCommand('styleWithCSS',false,false);
   document.execCommand('fontSize',false,'7');
   for(const font of section.querySelectorAll('font[size="7"]')){
     font.removeAttribute('size');font.style.fontSize=size+'pt';
   }
   commit();
 }
 for(const id of ['font','size','type','line']){
   el(id).onchange=e=>{
     const value=e.target.value;if(!value)return;
     if(id==='size')applySize(value);
     else if(id==='line'){
       focus();const blocks=[...section.querySelectorAll('p,h2,h3,li,div')].filter(n=>getSelection().containsNode(n,true));
       for(const n of blocks.length?blocks:[section])n.style.lineHeight=value;
       commit();
     }else command(id==='type'?'formatBlock':'fontName',value);
     e.target.selectedIndex=0;
   };
 }
 el('color').onchange=e=>command('foreColor',e.target.value);
 el('highlight').onchange=e=>command('hiliteColor',e.target.value);
 page.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
 page.ondrop=e=>e.preventDefault();
 page.onclick=e=>{if(e.target.closest('a'))e.preventDefault()};
 page.oninput=()=>{remember();commit();followCaret()};
 page.onbeforeinput=e=>{if(['historyUndo','historyRedo'].includes(e.inputType)){e.preventDefault();travel(e.inputType==='historyUndo'?-1:1)}};
 document.addEventListener('keydown',e=>{
   if(!active()||el('link').open)return;
   if(e.key==='Escape'&&!findPanel.hidden){search(false);return}
   if(!(e.ctrlKey||e.metaKey))return;
   if(e.key.toLowerCase()==='f'){e.preventDefault();search(true);return}
   if(findPanel.contains(e.target)&&['z','y'].includes(e.key.toLowerCase()))return;
   const k=e.key.toLowerCase();
   if(k==='enter'&&page.contains(e.target)){e.preventDefault();insertBreak();return}
   if(!['z','y','s','k','p'].includes(k))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(k==='s')save();else if(k==='p')window.print();else if(k==='k')link();else travel(k==='y'||e.shiftKey?1:-1);
 },true);
 function leave(){
   search(false);term.value=replacement.value='';panel.hidden=true;el('sheets').replaceChildren();document.body.classList.remove('is-cv');
   page.replaceChildren();el('list').replaceChildren();history=[];selected=section=null;owner=saved='';
   window.scrollTo({top:scroll,behavior:'instant'});schedulePreview();
 }
 el('back').onclick=async()=>{if(!busy&&!loading&&(await save()||confirm('Your draft could not be saved. Leave and discard unsaved résumé edits?')))leave()};
 el('print').onclick=()=>window.print();
 document.getElementById('create-resume').onclick=async()=>{
   if(publishing||pendingSelections||saveButton.disabled||active())return;
   if(!form.reportValidity())return;
   scroll=scrollY;window.scrollTo({top:0,behavior:'instant'});
   const data=readProfile();owner=JSON.stringify([data.name,data.email]);
   loading=true;panel.hidden=false;document.body.classList.add('is-cv');panel.inert=true;
   try{
     el('spacing').value='normal';el('numbers').checked=false;seed();design('clean');
     revision=null;const old=await request(owner);
     if(old.content)restore(old.content);
     saved=old.content||'';revision=old.revision??null;
     say(old.content?'Opened your local résumé draft. Use Rebuild from portfolio to refresh the text.':'Edit the page directly. Your résumé is saved separately from the portfolio.');
   }catch{say('Could not open a saved draft. Check your details before editing.',true)}
   finally{
     panel.inert=false;loading=false;
     pos=0;history=[snapshot()];list();count();fit();updateHistory();
   }
 };
 function nativePDF(mode){
   if(busy||loading)return;
   search(false);
   if(!page.innerText.trim())return say('Add résumé text before exporting.',true);
   if(!window.chrome?.webview){window.print();return}
   if(mode==='attach'&&readProfile().resume&&!confirm('Replace the current résumé attachment with this PDF?'))return;
   busy=true;
   panel.inert=true;el('actions').inert=true;
   say('Preparing PDF…');
   save();
   document.fonts.ready.then(()=>window.chrome.webview.postMessage('resume:'+mode+':'+el('paper').value));
 }
 el('download').onclick=()=>nativePDF('save');
 el('attach').onclick=()=>nativePDF('attach');
 window.resumeFinished=async(result,encoded)=>{
   busy=false;panel.inert=false;el('actions').inert=false;
   if(result==='attach'){
     const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
     if(!await save())return;
     fileControls.get(form.querySelector('input[name=resume]')).attachPdf(new File([bytes],name()+'-Resume.pdf',{type:'application/pdf'}));
     leave();statusMessage('Résumé attached. Save changes to keep it.','pending');
   }else say(result,result.startsWith('Unable'));
 };
 window.cvEditor={save,get busy(){return busy||loading},get open(){return active()}};
})();
