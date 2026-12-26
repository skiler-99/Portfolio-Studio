// Only a fixed shell goes into srcdoc. The draft never enters a URL or a saved file.
const previewPanel=document.querySelector('#preview');
const stage=previewPanel.querySelector('.preview-stage');
const viewport=stage.querySelector('.viewport');
const frame=document.createElement('iframe');
frame.id='portfolio-preview';
frame.title='Live portfolio preview';
const openPreview=document.querySelector('#open-preview');
const expandPreview=document.querySelector('#expand-preview');
const backToEditor=document.querySelector('#back-to-editor');
const sizeButtons=previewPanel.querySelectorAll('[data-mode]');
const narrow=matchMedia('(max-width: 999px)');
let mode=matchMedia('(max-width: 600px)').matches?'mobile':'desktop';
let ready=false,scheduled=false,lastContent='',lastTrigger;
let pendingSection=null;

function previewLocation(){
  if(!ready || !stage.clientWidth)return null;
  const win=frame.contentWindow;
  const doc=frame.contentDocument;
  const top=win.scrollY+(doc.querySelector('header')?.offsetHeight||0);
  const section=Array.from(doc.querySelectorAll('main section')).reverse().find(el=>el.offsetTop<=top+2);
  if(!section)return null;
  return {id:section.id,fraction:(top-section.offsetTop)/section.offsetHeight};
}

function jumpTo({id,fraction=0,selector,index}){
  const doc=frame.contentDocument;
  const section=doc.getElementById(id);
  if(!section)return;
  const header=doc.querySelector('header').offsetHeight;
  const item=selector && section.querySelectorAll(selector)[index];
  if(item?.hidden && id==='projects')frame.contentWindow.filterProjects('All');
  let top=section.offsetTop-header+fraction*section.offsetHeight;
  if(item){
    if(id==='projects'){
      const track=item.parentElement;
      track.scrollLeft+=item.getBoundingClientRect().left-track.getBoundingClientRect().left;
    }
    const itemTop=item.getBoundingClientRect().top+frame.contentWindow.scrollY;
    if(itemTop+item.offsetHeight>top+frame.clientHeight)top=itemTop-header-16;
  }
  frame.contentWindow.scrollTo({top,behavior:'instant'});
}

function fitPreview(){
  if(!stage.clientWidth || !stage.clientHeight)return;
  const location=previewLocation();
  const width=mode==='mobile'?390:1280;
  const scale=Math.min(1,stage.clientWidth/width);
  const height=Math.min(mode==='mobile'?844:Infinity,Math.floor(stage.clientHeight/scale));
  viewport.style.width=width*scale+'px';
  viewport.style.height=height*scale+'px';
  frame.style.width=width+'px';
  frame.style.height=height+'px';
  frame.style.transform='scale('+scale+')';
  if(location)jumpTo(location);
}

function selectMode(next){
  mode=next;
  for(const button of sizeButtons)button.setAttribute('aria-pressed',button.dataset.mode===mode);
  fitPreview();
}
for(const button of sizeButtons)button.onclick=()=>selectMode(button.dataset.mode);
new ResizeObserver(fitPreview).observe(stage);
selectMode(mode);

function renderPreview(){
  scheduled=false;
  if(!ready || !stage.clientWidth)return;
  const win=frame.contentWindow;
  const data=readProfile();
  const files=new Map();
  for(const control of activeControls()){
    for(const entry of control.entries()){
      if(entry.preview)files.set(entry.path,entry.preview);
    }
  }
  // Color pickers and the crop slider can fire on every frame. Keep the DOM in place.
  const content=JSON.stringify([{...data,portraitCrop:null,appearance:data.appearance.template||'classic'},Array.from(files)]);
  if(content!==lastContent){
    win.renderPortfolio(data,files);
    lastContent=content;
  }else{
    portfolioAppearance.apply(frame.contentDocument.documentElement,data.appearance);
    const portrait=frame.contentDocument.querySelector('.photo img');
    if(portrait)win.applyPortraitCrop(portrait,data.portraitCrop);
  }
  if(pendingSection){
    const dialog=frame.contentDocument.querySelector('dialog[open]');
    if(dialog && pendingSection.layout)dialog.close();
    else if(dialog && dialog.dataset.kind!=='resume'){
      const {kind,index}=dialog.dataset;
      const section={skill:'skills',project:'projects',certificate:'certifications'}[kind];
      if(section!==pendingSection.id || Number(index)!==pendingSection.index)dialog.close();
    }
    if(pendingSection.id==='certifications' && pendingSection.index>=0){
      const card=frame.contentDocument.querySelectorAll('.cert')[pendingSection.index];
      if(card?.hidden)win.filterCertificates('');
    }
    jumpTo(pendingSection);
    pendingSection=null;
  }
}
function schedulePreview(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(renderPreview);
}
form.addEventListener('draftchange',schedulePreview);
form.addEventListener('layoutchange',event=>{
  pendingSection={id:event.detail,layout:true};
  schedulePreview();
});

// Follow the edited record once, leaving the preview free to scroll while typing.
const targets={
  profile:['home'],skills:['skills','.skill'],projects:['projects','.project'],
  experience:['experience','.timeline article'],
  education:['education','.timeline article'],certifications:['certifications','.cert']
};
function followField(target){
  const group=target.closest('#editor > details');
  const targetInfo=group && targets[group.id.slice(5)];
  if(!targetInfo)return;
  const [id,selector]=targetInfo;
  const index=Array.from(group.querySelectorAll('fieldset')).indexOf(target.closest('fieldset'));
  const contact=['email','phone','linkedin','github','otherSocial'].includes(target.name);
  pendingSection={id:contact?'contact':id,selector,index};
  schedulePreview();
}
form.addEventListener('focusin',event=>followField(event.target));
form.addEventListener('toggle',event=>{
  if(event.target.parentElement===form && event.target.open)followField(event.target);
},true);

function setExpanded(expanded){
  const location=previewLocation();
  document.body.classList.toggle('preview-expanded',expanded);
  document.querySelector('.edit-pane').inert=expanded;
  document.querySelector('header').inert=expanded;
  expandPreview.setAttribute('aria-expanded',String(expanded));
  if(expanded){
    lastTrigger=document.activeElement;
    backToEditor.focus({preventScroll:true});
  }else{
    const trigger=narrow.matches?openPreview:expandPreview;
    (lastTrigger?.offsetWidth?lastTrigger:trigger).focus({preventScroll:true});
  }
  fitPreview();
  if(location && stage.clientWidth)jumpTo(location);
  schedulePreview();
}
openPreview.onclick=expandPreview.onclick=()=>setExpanded(true);
backToEditor.onclick=()=>setExpanded(false);
function escapePreview(event){
  if(event.key==='Escape' && document.body.classList.contains('preview-expanded')
      && !frame.contentDocument.querySelector('dialog[open],nav.open'))setExpanded(false);
}
document.addEventListener('keydown',escapePreview);
narrow.addEventListener('change',schedulePreview);
frame.onload=()=>{
  lastContent='';
  ready=typeof frame.contentWindow.renderPortfolio==='function';
  document.querySelector('#preview-error').hidden=ready;
  if(!ready)return;
  frame.contentDocument.addEventListener('keydown',escapePreview,true);
  fitPreview();
  schedulePreview();
};
frame.srcdoc=`<!doctype html>
<html lang="en" data-preview><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="site/styles.css">
<style>html{overscroll-behavior:contain;scrollbar-width:thin}</style>
<script defer src="site/appearance.js"></script>
<script defer src="site/sections.js"></script>
<script defer src="site/art.js"></script>
<script defer src="site/dashboards.js"></script>
<script defer src="site/releases.js"></script>
<script defer src="site/site.js"></script>
</head><body><div id="site"></div><dialog id="detail" aria-labelledby="detail-title"></dialog></body></html>`;
viewport.append(frame);
