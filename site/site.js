const previewMode=document.documentElement.hasAttribute('data-preview');
let p, socials, previewFiles;
if(!previewMode && ['127.0.0.1','localhost'].includes(location.hostname) && 'BroadcastChannel' in window){
  const channel=new BroadcastChannel('portfolio');
  channel.onmessage=event=>{if(event.data==='saved')location.reload()};
}
const $=s=>document.querySelector(s);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safePath=s=>/^(https?:\/\/|[^:\x00-\x1f]+$)/i.test(s) ? h(previewFiles?.get(s)||s) : '';
const external=(url,text,cl='')=>`<a class="${cl}" href="${safePath(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const tools=project=>project.tools.split(',').map(s=>s.trim()).filter(Boolean);
const badgeFile=cert=>/^assets\/[\w.-]+\.(png|jpe?g|webp)$/i.test(cert.badge)?cert.badge:'';
const mark=(item,issuer=false)=>issuer&&badgeFile(item)
  ? `<span class="mark badge-mark"><img src="${safePath(item.badge)}" alt="" loading="lazy"></span>`
  : `<span class="mark">${logo(issuer?item.issuer:item.name,issuer?'medal':'code',item.icon)}</span>`;
const usesSkill=(item,skill)=>tools(item).some(t=>normalName(t)===normalName(skill.name));
const tags=item=>`<span class="tags">${tools(item).map(t=>`<span>${h(t)}</span>`).join('')}</span>`;
const cover=item=>item.image ? `<img class="${item.autoRelease?'release-cover':''}" src="${safePath(item.image)}" alt="">` : dashboard(item.cover);
const badge='<span class="in-progress"><i></i>In progress</span>';
const dialog=$('#detail');


let starTimer;
function updateCardStars(){
  clearTimeout(starTimer);
  if(typeof portfolioStars==='undefined')return;
  // Wait for typing to pause in the editor before checking a repository.
  starTimer=setTimeout(()=>{
    document.querySelectorAll('.project[data-id]').forEach(async card=>{
      const slug=portfolioReleases.repository(p.projects[card.dataset.id]?.link);
      if(!slug)return;
      const count=await portfolioStars.count(slug);
      if(count===null||!card.isConnected||card.querySelector('.repo-stars'))return;
      const tag=document.createElement('span');
      tag.className='repo-stars';
      tag.title=count.toLocaleString()+' GitHub star'+(count===1?'':'s');
      tag.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 3 6.4 7 1-5 5 .99 7L12 18l-6.1 3.4 1.1-7-5-5 7-1Z"/></svg>';
      tag.append(count.toLocaleString());
      const label=document.createElement('span');
      label.className='sr-only';
      label.textContent=count===1?' GitHub star':' GitHub stars';
      tag.append(label);
      card.querySelector('.cover').append(tag);
    });
  },previewMode?650:0);
}

// The editor supplies its unsaved profile and temporary file URLs to this same renderer.
function renderPortfolio(data,files){
  portfolioAppearance.apply(document.documentElement,data.appearance);
  const previousPortrait=p && (previewFiles?.get(p.portrait)||p.portrait);
  const previousVisual=$('.visual');
  const selected=$('.filters [aria-pressed="true"]')?.textContent;
  const selectedIssuer=$('.issuer-filters [aria-pressed="true"]')?.dataset.issuer;
  const menuOpen=$('nav')?.classList.contains('open');
  const order=portfolioSections.visibleIds(data);
  const shown=id=>order.includes(id);
  // Filter a copy for all public views, including linked projects and the generated résumé.
  p={...data};
  for(const id of ['skills','projects','experience','education','certifications']){
    if(!shown(id))p[id]=[];
  }
  if(!shown('contact'))p.email=p.phone=p.location='';
  previewFiles=files;
  const socialName=/^https?:\/\/(www\.)?youtube\.com\//i.test(p.otherSocial)?'YouTube':'Social profile';
  socials=shown('contact')?[['linkedin','LinkedIn'],['github','GitHub'],['otherSocial',socialName]].filter(([key])=>p[key]):[];
  const emailLink='mailto:'+h(p.email);
  const brand=`<a class="brand" href="#site"><svg viewBox="0 0 36 36" aria-hidden="true"><g transform="translate(6 0) skewX(-10)" fill="currentColor"><rect y="19" width="8" height="14" rx="2" opacity=".52"/><rect x="11" y="11" width="8" height="22" rx="2" opacity=".8"/><rect x="22" y="2" width="8" height="31" rx="2"/></g></svg>${h(p.name)}</a>`;
  const names={...portfolioSections.labels,home:'Home',skills:'Skills'};
  const contactButton=order.at(-1)==='contact';
  const nav=contactButton?order.slice(0,-1):order;
  const target=shown('projects')?'projects':shown('contact')?'contact':null;
  const primary=target?`<a class="btn blue" href="#${target}">${target==='projects'?'View Projects':'Contact Me'} ${icon(order.indexOf(target)<order.indexOf('home')?'up':'down')}</a>`:'';
  const filters=[...new Set(p.projects.flatMap(tools))].sort((a,b)=>p.skills.findIndex(s=>s.name===a)-p.skills.findIndex(s=>s.name===b));
  const issuers=[...new Set(p.certifications.map(c=>c.issuer.trim()).filter(Boolean))];
  const socialIcons=socials.map(([key,name])=>external(p[key],icon(key==='otherSocial'?'link':key)+`<span class="sr-only">${name}</span>`)).join('');
  function timeline(id){
    return `<section id="${id}" class="timeline block">
      <h2>${icon(id==='education'?'school':'work')}${names[id]}</h2>
      ${p[id].map(e=>`<article><small>${h(e.dates)}</small><h3>${h(e.title)}</h3><strong>${h(e.organization)}</strong><p>${h(e.description)}</p></article>`).join('')}
    </section>`;
  }
  const blocks={
    home:`<section id="home">
      <div class="wrap hero">
        <div class="intro">
          ${p.status?`<span class="availability"><i></i>${h(p.status)}</span>`:''}
          <h1>Hi, I’m <span class="first">${h(p.name.trim().split(/\s+/)[0])}<svg viewBox="0 0 44 44" aria-hidden="true"><path d="m6 22 4-17M18 27 33 11M24 38l16-4" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg></span><br><span class="role">${h(p.role)}.</span></h1>
          <p>${h(p.intro)}</p>
          <div class="actions">
            ${primary}
            ${p.resume?external(p.resume,icon('file')+(/\.docx$/i.test(p.resume)?' Download Resume':' View Resume'),'btn outline'):`<button class="btn outline" data-show="resume">${icon('file')} View Resume</button>`}
            ${/^assets\/[^/]+\.pdf$/i.test(p.resume)?`<a class="btn outline resume-file" href="${safePath(p.resume)}" download="Resume.pdf">${icon('download')} Download PDF</a>`:''}
          </div>
          ${shown("contact")?`<div class="socials">${socialIcons}<a href="${emailLink}" aria-label="Email">${icon('mail')}</a>${p.location?`<span>${icon('pin')}${h(p.location)}</span>`:''}</div>`:''}
        </div>
        <div class="visual" aria-hidden="true">${portraitMarkup}</div>
      </div>
    </section>`,
    skills:`<section id="skills"><div class="wrap skills"><h2>Skills &amp; Tools</h2>
      <div class="logos">${p.skills.map((s,i)=>`<button class="skill" data-show="skill" data-id="${i}" aria-label="${h(s.name)} skill details">${mark(s)}<span>${h(s.name)}</span>${icon('upRight')}</button>`).join('')}</div>
    </div></section>`,
    projects:`<section id="projects" class="wrap block">
      <div class="section-top"><h2>Featured Projects</h2>
        ${p.projects.length>1?`<div class="filters" role="group" aria-label="Filter by tool">${['All',...filters].map((s,i)=>`<button aria-pressed="${i===0}">${h(s)}</button>`).join('')}</div>`:''}
      </div>
      <div class="grid">${p.projects.map((item,i)=>`
        <button class="project" data-show="project" data-id="${i}">
          <span class="cover">${cover(item)}${item.current?badge:''}</span>
          <span class="project-body"><span class="item-title">${h(item.title)}${icon('upRight')}</span>
          <span class="description">${h(item.summary)}</span>${tags(item)}</span>
        </button>`).join('')}</div>
    </section>`,
    certifications:`<section id="certifications" class="wrap block">
      <div class="section-top"><h2>Certifications</h2>
      ${issuers.length>1?`<div class="issuer-filters" role="group" aria-label="Filter certificates by issuer">
        <button data-issuer="" aria-pressed="true">All (${p.certifications.length})</button>
        ${issuers.map(name=>`<button data-issuer="${h(name)}" aria-pressed="false">${h(name)}</button>`).join('')}
      </div>`:''}</div>
      <div class="grid">${p.certifications.map((c,i)=>`<button class="cert" data-show="certificate" data-id="${i}">
        <span class="issuer">${mark(c,true)}${h(c.issuer)}</span>
        <span class="item-title">${h(c.title)}</span>
        ${c.description?`<span class="description">${h(c.description)}</span>`:''}
        <span class="cert-foot"><small>${c.date?`Issued ${h(c.date)}`:''}</small><span>View details ${icon('right')}</span></span>
      </button>`).join('')}</div></section>`,
    contact:`<section id="contact"><div class="wrap block">
      <h2>Let’s connect<span>.</span></h2>
      <div class="contact-row"><a href="${emailLink}">${icon('mail')}${h(p.email)}</a><button id="copy" aria-label="Copy email address">${icon('copy')}</button><small role="status"></small></div>
      ${p.phone?`<a href="tel:${h(p.phone)}">${h(p.phone)}</a>`:''}
      <div class="accounts">${socials.map(([key,name])=>external(p[key],name+' '+icon('upRight'))).join('')}</div>
    </div></section>`
  };
  const content=[];
  for(let i=0;i<order.length;i++){
    const id=order[i];
    if(id==='experience' || id==='education'){
      let columns=timeline(id);
      if(order[i+1]==='experience' || order[i+1]==='education')columns+=timeline(order[++i]);
      content.push(`<div class="timeline-band"><div class="wrap timelines">${columns}</div></div>`);
    }else content.push(blocks[id]);
  }
  document.title=p.name+' | '+p.role;
  $('#site').innerHTML=`
  <a class="skip" href="#content">Skip to content</a>
  <header><div class="wrap topbar">
    ${brand}
    <nav id="navigation" aria-label="Main">${nav.map(id=>`<a href="#${id}">${names[id]}</a>`).join('')}</nav>
    ${contactButton?`<a class="btn dark" href="#contact">Contact Me ${icon('upRight')}</a>`:''}
    ${nav.length?`<button class="menu" aria-expanded="false" aria-controls="navigation" aria-label="Toggle navigation">${icon('menu')}</button>`:''}
  </div></header>
  <main id="content">${shown('home')?'':`<h1 class="sr-only">${h(document.title)}</h1>`}${content.join('')}</main>
  <footer><div class="wrap">© ${new Date().getFullYear()} ${h(p.name)}<a href="#site">Back to top ${icon('up')}</a></div></footer>`;

  updateCardStars();
  const portrait=files?.get(p.portrait)||p.portrait;
  if(shown('home')){
    if(previousVisual && previousPortrait===portrait){
      $('.visual').replaceWith(previousVisual);
      applyPortraitCrop(previousVisual.querySelector('img'),p.portraitCrop||defaultCrop(p.portrait));
    }else if(safePath(p.portrait))setPortrait($('.visual'),portrait,p.portrait,p.portraitCrop);
  }
  if(menuOpen && nav.length)toggleMenu(true);
  if(selected && selected!=='All' && filters.includes(selected))filterProjects(selected);
  if(selectedIssuer && issuers.includes(selectedIssuer))filterCertificates(selectedIssuer);
  if(dialog.open){
    const {kind,index}=dialog.dataset;
    const list={skill:p.skills,project:p.projects,certificate:p.certifications}[kind];
    if(list ? !list[index] : !shown('home'))dialog.close();
    else show(kind,Number(index),true);
  }
  activeSection();
}

function resume(){
  const entries=items=>items.map(e=>`<article><small>${h(e.dates)}</small><h4>${h(e.title)} · ${h(e.organization)}</h4><p>${h(e.description)}</p></article>`).join('');
  return `<div class="resume"><h2 id="detail-title">${h(p.name)}</h2><strong>${h(p.role)}</strong>
    <p>${[p.location,p.email,p.phone].filter(Boolean).map(h).join(' · ')}</p>
    <p>${socials.map(([key])=>external(p[key],h(p[key].replace(/^https?:\/\//,'')))).join(' · ')}</p>
    <p>${h(p.intro)}</p>
    ${p.skills.length?'<h3>Skills</h3>'+p.skills.map(s=>h(s.name)).join(', '):''}
    ${p.experience.length?'<h3>Experience</h3>'+entries(p.experience):''}
    ${p.projects.length?'<h3>Projects</h3>'+p.projects.map(item=>`<article><h4>${h(item.title)}${item.current?' (in progress)':''} · ${h(item.tools)}</h4><p>${h(item.summary)}</p></article>`).join(''):''}
    ${p.education.length?'<h3>Education</h3>'+entries(p.education):''}
    ${p.certifications.length?'<h3>Certifications</h3>'+p.certifications.map(c=>`<p>${h(c.title)} · ${[c.issuer,c.date].filter(Boolean).map(h).join(' · ')}</p>`).join(''):''}
    <button id="print" class="btn blue">Print / Save PDF</button></div>`;
}
// The editor shares its pending lookups and cache with its own preview iframe.
const releaseClient = previewMode && window.parent !== window
  ? window.parent.portfolioReleaseClient : (typeof portfolioReleases==='undefined' ? null : portfolioReleases);

function projectRepo(item){
  return item?.autoRelease === true && releaseClient ? releaseClient.repository(item.link) : null;
}

function activeReleaseRepo(){
  return dialog.open && dialog.dataset.kind==='project' ? projectRepo(p.projects[dialog.dataset.index]) : null;
}

function paintRelease(release){
  if(!release)return;
  const badge=dialog.querySelector('.release-version');
  const zip=dialog.querySelector('.project-zip');
  const exe=dialog.querySelector('.project-exe');
  const notes=dialog.querySelector('.release-notes');
  if(!badge || !zip || !exe || !notes)return;
  badge.textContent=release.tag;
  badge.hidden=false;
  notes.hidden=!release.notes;
  if(release.notes)notes.href=release.notes;
  function update(link,url,title,bytes,platform=''){
    link.hidden=!url;
    if(!url){link.removeAttribute('href');return;}
    link.href=url;
    link.querySelector('strong').textContent=title;
    link.querySelector('small').textContent=[platform,releaseClient.formatSize?.(bytes)].filter(Boolean).join(' · ');
  }
  update(exe,release.windows,'Download EXE',release.exeBytes,release.x64?'Windows x64':'Windows');
  update(zip,release.url,release.source?'Source ZIP':'Download ZIP',release.zipBytes);
}

async function syncProjectRelease(){
  const slug=activeReleaseRepo();
  if(!slug || document.hidden)return;
  const result=await releaseClient.refresh(slug);
  // The user may have switched projects or edited the link during the request.
  if(activeReleaseRepo()===slug)paintRelease(result?.release);
}

let releaseTimer;
function followRelease(refresh){
  clearInterval(releaseTimer);
  const slug=activeReleaseRepo();
  if(!slug)return;
  const item=p.projects[dialog.dataset.index];
  paintRelease(releaseClient.current(slug) || releaseClient.fallback?.(slug,item.releaseSnapshot));
  if(!previewMode || !refresh)syncProjectRelease();
  releaseTimer=setInterval(syncProjectRelease,releaseClient.interval);
}
dialog.addEventListener('close',()=>{if(!dialog.open)clearInterval(releaseTimer)});
document.addEventListener('visibilitychange',syncProjectRelease);
window.addEventListener('online',syncProjectRelease);

function projectActions(item){
  const slug=projectRepo(item);
  if(!slug){
    const link=item.link?external(item.link,'Open project '+icon('upRight'),'btn blue'):'';
    if(!/^https?:\/\//i.test(item.downloadUrl||''))return link;
    return '<div class="project-actions">'+link+external(item.downloadUrl,icon('download')+' Download','btn outline')+'</div>';
  }
  const github=external('https://github.com/'+slug,icon('github')+' GitHub','project-repo');
  const file=(kind,style)=>'<a class="btn project-download project-'+kind+' '+style+'" hidden download>'+
    icon('download')+'<span><strong></strong><small></small></span></a>';
  return '<div class="release-links">'+github+
    '<a class="release-notes" hidden target="_blank" rel="noopener noreferrer">Release notes '+icon('upRight')+'</a></div>'+
    '<div class="project-actions release-files">'+file('exe','blue')+file('zip','outline')+'</div>';
}

function show(kind,index,refresh=false){
  const offset=dialog.scrollTop;
  dialog.dataset.kind=kind;
  dialog.dataset.index=index;
  let body='';
  if(kind==='project'){
    const item=p.projects[index];
    const shots=[item.image,...(item.screenshots||[])].filter(Boolean);
    const gallery=shots.length?`<div class="screenshots">${shots.map((src,i)=>
      external(src,`<img src="${safePath(src)}" alt="Open screenshot ${i+1} of ${shots.length} in full size">${icon('upRight')}`)).join('')}</div>`:'';
    body=`<div class="cover">${cover(item)}${item.current?badge:''}</div>${gallery}
      <h2 id="detail-title">${h(item.title)}${projectRepo(item)?' <span class="release-version" hidden></span>':item.releaseVersion?' <span class="release-version">'+h(item.releaseVersion)+'</span>':''}</h2>${projectRepo(item)?projectActions(item):''}${tags(item)}<p>${h(item.summary)}</p>
      ${item.method?'<h3>Approach</h3><p>'+h(item.method)+'</p>':''}
      ${item.result?`<h3>${item.current?'Next steps':'Findings'}</h3><p>${h(item.result)}</p>`:''}
      ${projectRepo(item)?'':projectActions(item)}`;
  } else if(kind==='skill'){
    const s=p.skills[index];
    const linked=p.projects.map((item,i)=>usesSkill(item,s)?`<button class="related" data-show="project" data-id="${i}">${h(item.title)}${icon('right')}</button>`:'').join('');
    body=`${mark(s)}<h2 id="detail-title">${h(s.name)}</h2><p>${h(s.details)}</p>${linked?'<h3>Projects</h3>'+linked:''}`;
  } else if(kind==='certificate'){
    const c=p.certifications[index];
    const preview=badgeFile(c)?`<img class="credential-preview" alt="${h(c.title)} badge" src="${safePath(c.badge)}">`:/^assets\/[^/]+\.(png|jpe?g|webp)$/i.test(c.link)?`<img class="credential-preview" alt="${h(c.title)} certificate" src="${safePath(c.link)}">`:'';
    body=`${badgeFile(c)?'':mark(c,true)}<h2 id="detail-title">${h(c.title)}</h2><strong>${[c.issuer,c.date].filter(Boolean).map(h).join(' · ')}</strong><p>${h(c.description)}</p>${preview}
      ${c.link?external(c.link,'View credential '+icon('upRight'),'btn blue'):''}`;
  } else body=resume();
  dialog.classList.toggle('wide',kind==='resume');
  dialog.innerHTML=`<button class="close" aria-label="Close">${icon('close')}</button>${body}`;
  if(!dialog.open) dialog.showModal();
  if(!refresh)$('.close').focus({preventScroll:true});
  dialog.scrollTop=refresh?offset:0;
  if(!previewMode && kind==='project' && !refresh){
    const hash=projectHash(p.projects[index]);
    if(p.projects.filter(item=>projectHash(item)===hash).length===1 && location.hash!==hash)
      history.replaceState(null,'',hash);
  }
  followRelease(refresh);
}
dialog.addEventListener('click',e=>{
  if(e.target.closest('.close'))return dialog.close();
  if(e.target.id==='print')return window.print();
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dialog.close();
});
function toggleMenu(open){
  $('nav').classList.toggle('open',open);
  $('.menu').setAttribute('aria-expanded',open);
  $('.menu').innerHTML=icon(open?'close':'menu');
}
document.addEventListener('click',e=>{
  const anchor=e.target.closest('a[href^="#"]');
  if(previewMode && anchor){
    e.preventDefault();
    const target=document.getElementById(anchor.hash.slice(1));
    if(target)window.scrollTo({top:target.offsetTop-$('header').offsetHeight});
  }
  const filter=e.target.closest('.filters button');
  if(filter)filterProjects(filter.textContent);
  const issuer=e.target.closest('.issuer-filters button');
  if(issuer)filterCertificates(issuer.dataset.issuer);
  if(e.target.closest('#copy'))copyEmail();
  const trigger=e.target.closest('[data-show]');
  if(trigger)show(trigger.dataset.show,Number(trigger.dataset.id));
  if(e.target.closest('.menu'))toggleMenu(!$('nav').classList.contains('open'));
  else if($('nav').classList.contains('open'))toggleMenu(false);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('nav').classList.contains('open')){toggleMenu(false);$('.menu').focus()}});
function filterProjects(selected){
  document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===selected));
  document.querySelectorAll('.project').forEach((card,i)=>card.hidden=selected!=='All' && !tools(p.projects[i]).includes(selected));
}
function filterCertificates(issuer){
  document.querySelectorAll('.issuer-filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.issuer===issuer));
  document.querySelectorAll('.cert').forEach((card,i)=>card.hidden=!!issuer && p.certifications[i].issuer.trim()!==issuer);
}

// One frame per paint, even on a high refresh-rate mouse. Touch keeps the static layout.
const pointerMotion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
let hovered=null,pointerFrame=0;
function resetPointer(){
  cancelAnimationFrame(pointerFrame);
  if(!hovered)return;
  for(const prop of ['--px','--py','--dx','--dy'])hovered.style.removeProperty(prop);
  hovered=null;
}
document.addEventListener('pointermove',event=>{
  if(!pointerMotion.matches || event.pointerType==='touch')return;
  const target=event.target.closest('.skill,.project,.cert,#home');
  if(hovered!==target)resetPointer();
  if(!target)return;
  hovered=target;
  cancelAnimationFrame(pointerFrame);
  pointerFrame=requestAnimationFrame(()=>{
    const r=target.getBoundingClientRect();
    const x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;
    target.style.setProperty('--px',x*100+'%');
    target.style.setProperty('--py',y*100+'%');
    if(target.id==='home'){
      target.style.setProperty('--dx',(x-.5)*24+'px');
      target.style.setProperty('--dy',(y-.5)*20+'px');
    }
  });
},{passive:true});
document.documentElement.addEventListener('pointerleave',resetPointer);
window.addEventListener('blur',resetPointer);
pointerMotion.addEventListener('change',resetPointer);
function activeSection(){
  if(!p)return;
  const threshold=$('header').offsetHeight+40;
  const sections=[...document.querySelectorAll('main section')];
  const section=sections.findLast(s=>s.getBoundingClientRect().top<=threshold);
  const atBottom=scrollY>0 && scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  const range=document.documentElement.scrollHeight-innerHeight;
  $('#site').style.setProperty('--progress',range>0?Math.min(1,Math.max(0,scrollY/range)):0);
  const linked=sections.find(s=>location.hash==='#'+s.id && s.getBoundingClientRect().top>=threshold-42);
  const id=linked?.id || (atBottom?sections.at(-1):section)?.id;
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',activeSection,{passive:true});
window.addEventListener('hashchange',activeSection);
window.addEventListener('resize',activeSection);
async function copyEmail(){
  const status=$('.contact-row small');
  try{await navigator.clipboard.writeText(p.email);status.textContent='Copied!'}
  catch{const range=document.createRange();range.selectNodeContents($('.contact-row a'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Email selected'}
  setTimeout(()=>status.textContent='',2500);
}
function projectHash(item){
  const name=item.title.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return '#project/'+(name || encodeURIComponent(item.title.trim()));
}
function openSharedProject(){
  if(previewMode || !location.hash.startsWith('#project/') || !$('#projects'))return;
  const index=p.projects.findIndex(item=>projectHash(item)===location.hash);
  if(index<0)return;
  $('#projects').scrollIntoView({behavior:'instant'});
  show('project',index);
}
if(!previewMode){
  renderPortfolio(window.portfolio);
  window.addEventListener('hashchange',openSharedProject);
  dialog.addEventListener('close',()=>{
    if(!dialog.open && location.hash.startsWith('#project/'))history.replaceState(null,'','#projects');
  });
  openSharedProject();
}
