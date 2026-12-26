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
const cover=item=>item.image ? `<img class="${item.autoRelease?'release-cover':''}" src="${safePath(item.image)}" alt="">` : careerCover(item);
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
  const railLeft=$('#projects .grid')?.scrollLeft||0;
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
    contact:`<section id="contact"><div class="wrap block connect">
      <div class="reach">
        ${p.location?`<div class="place">${icon('pin')}${h(p.location)}</div>`:''}
        <h2>Let’s connect<span>.</span></h2>
        <div class="contact-row"><a href="${emailLink}">${icon('mail')}${h(p.email)}</a><button id="copy" aria-label="Copy email address" title="Copy email">${icon('copy')}</button><small role="status"></small></div>
        ${p.phone?`<a class="call" href="tel:${h(p.phone)}">${icon('phone')}${h(p.phone)}</a>`:''}
        ${socials.length?`<div class="accounts">${socials.map(([key,name])=>external(p[key],icon(key==='otherSocial'?'link':key)+name+icon('upRight'))).join('')}</div>`:''}
      </div>
      <form class="message" id="message-box">
        <h3>Start a conversation</h3>
        <label>Subject<input name="subject" required maxlength="100" placeholder="Project enquiry"></label>
        <label>Message<textarea name="body" required rows="3" maxlength="1000" placeholder="Hi ${h(p.name.trim().split(/\s+/)[0])}, I’d like to discuss…"></textarea></label>
        <div><button class="btn" type="submit">Open email app ${icon('upRight')}</button><button type="button" id="copy-note">${icon('copy')} Copy message</button></div>
        <small role="status">Review and send in your email app.</small>
      </form>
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
  renderWidgets($('.visual'),p.role,data.appearance?.template,p.widgets);
  $('.visual .ruler')?.remove();
  styleAction(data);
  installRail();installMessage();
  if(menuOpen && nav.length)toggleMenu(true);
  if(selected && selected!=='All' && filters.includes(selected))filterProjects(selected);
  if(selectedIssuer && issuers.includes(selectedIssuer))filterCertificates(selectedIssuer);
  if(railLeft&&$('#projects .grid'))$('#projects .grid').scrollLeft=railLeft;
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
  $('#projects .grid')?.resetRail?.();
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
  const target=event.target.closest('.skill,.project,.cert,#home,#contact,.timeline article');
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

function installMessage(){
  const box=$('#message-box');
  if(!box)return;
  const subject=box.elements.namedItem('subject'),message=box.elements.namedItem('body'),status=box.querySelector('small');
  const validate=input=>input.setCustomValidity(input.value.trim()?'':'Please enter a '+input.name.replace('body','message')+'.');
  for(const field of [subject,message])field.oninput=()=>validate(field);
  box.onsubmit=e=>{
    e.preventDefault();
    if(!box.reportValidity())return;
    if(previewMode){status.textContent='On the published site this opens your email app. No message was sent.';return}
    const href='mailto:'+encodeURIComponent(p.email).replace('%40','@')+'?subject='+encodeURIComponent(subject.value.trim())+'&body='+encodeURIComponent(message.value.trim());
    status.textContent='If your email app didn’t open, copy the message and email address.';
    window.location.href=href;
  };
  $('#copy-note').onclick=async()=>{
    validate(message);
    if(!message.reportValidity())return;
    try{await navigator.clipboard.writeText(message.value.trim());status.textContent='Message copied.'}
    catch{message.select();status.textContent='Message selected. Copy it with your keyboard.'}
  };
}

let railObserver;
function installRail(){
  railObserver?.disconnect();
  const track=$('#projects .grid');
  if(!track)return;
  const box=document.createElement('div');
  box.className='rail-tools';
  box.innerHTML='<span role="status"></span><button aria-label="Previous projects">'+icon('right')+'</button><button aria-label="Next projects">'+icon('right')+'</button>';
  track.before(box);
  const [prev,next]=box.querySelectorAll('button');
  const items=()=>[...track.children].filter(el=>!el.hidden);
  function refresh(){
    const visible=items(),max=track.scrollWidth-track.clientWidth;
    box.hidden=max<3;
    prev.disabled=track.scrollLeft<=2;
    next.disabled=track.scrollLeft>=max-2;
    const bounds=track.getBoundingClientRect();
    const eligible=visible.map((el,i)=>[el.getBoundingClientRect(),i+1]).filter(([b])=>b.left<bounds.right-12&&b.right>bounds.left+12);
    const first=eligible[0]?.[1],last=eligible.at(-1)?.[1];
    box.firstChild.textContent=first?(first===last?first:first+'–'+last)+' of '+visible.length:'';
  }
  function move(dir){
    settle();
    const first=items()[0];
    if(first)track.scrollBy({left:dir*(first.offsetWidth+parseFloat(getComputedStyle(track).columnGap)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  track.setAttribute('aria-label','Project gallery. Drag or scroll to browse, or use arrow keys.');
  track.setAttribute('role','region');
  track.addEventListener('scroll',refresh,{passive:true});
  track.onkeydown=e=>{
    const keys=['ArrowLeft','ArrowRight'];if(!keys.includes(e.key))return;
    e.preventDefault();
    const list=items(),dir=e.key==='ArrowLeft'?-1:1;
    list[list.indexOf(e.target)+dir]?.focus();
  };
  // Native touch scrolling, mouse dragging and wheel gestures share one track.
  // Pass the wheel back to the document at either end of the gallery.
  let drag=null,blockClick=false,releaseTimer=0;
  function settle(){
    clearTimeout(releaseTimer);
    track.classList.remove('free-scroll','dragging');
  }
  track.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||drag||box.hidden)return;
    const dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?track.clientWidth:1);
    const max=track.scrollWidth-track.clientWidth;
    if((dy<0&&track.scrollLeft<=1)||(dy>0&&track.scrollLeft>=max-1))return;
    e.preventDefault();
    clearTimeout(releaseTimer);
    track.classList.add('free-scroll');
    track.scrollLeft+=dy;
    releaseTimer=setTimeout(settle,220);
  },{passive:false});
  track.addEventListener('dragstart',e=>e.preventDefault());
  track.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||e.button!==0||box.hidden)return;
    blockClick=false;
    drag={id:e.pointerId,x:e.clientX,start:track.scrollLeft,pressed:e.target.closest('button')||track};
    drag.pressed.setPointerCapture(e.pointerId);
  };
  track.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=drag.x-e.clientX;
    if(!blockClick&&Math.abs(dx)<6)return;
    clearTimeout(releaseTimer);
    blockClick=true;
    track.classList.add('free-scroll','dragging');
    track.scrollLeft=drag.start+dx;
  };
  track.onpointerup=track.onpointercancel=track.onlostpointercapture=e=>{
    if(e.pointerId!==drag?.id)return;
    drag=null;settle();
  };
  track.addEventListener('click',e=>{
    if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
    blockClick=false;
  },true);
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  railObserver=new ResizeObserver(refresh);railObserver.observe(track);
  track.resetRail=()=>{settle();track.scrollLeft=0;refresh()};
  refresh();
}
function styleAction(data){
  const id=document.documentElement.dataset.template;
  const settings=portfolioAppearance.catalog[id];
  const bio=$('#home .intro'),visual=$('#home .visual');
  if(!bio||!settings?.[3])return;
  const action=document.createElement('button'),notes=document.createElement('span');
  action.className='signature';action.type='button';
  notes.className='signature-note';notes.setAttribute('aria-live','polite');
  const root=$('#home');
  let step=0;
  function deck(list,render){
    const entry=list[step++%list.length];
    notes.textContent=render(entry);
  }
  const features={
    console:p.skills.length?['Run stack',()=>deck(p.skills,s=>'› '+s.name+'  /  '+(s.details||'Skill '+step))]:['Show role',()=>{notes.textContent='› '+p.role}],
    blueprint:['Show dimensions',()=>toggle('dimensioned','Hide dimensions')],
    prism:['Try a new palette',()=>{
      const page=document.documentElement;
      const options=portfolioAppearance.suggestions('prism',page.dataset.theme);
      const shade=portfolioAppearance.readable(options[++step%options.length],page.style.getPropertyValue('--page'));
      root.style.setProperty('--swatch',shade);
      notes.textContent=shade;
    }],
    shutter:['Monochrome',()=>toggle('mono','Full color')],
    pulse:p.certifications.length?['Check credentials',()=>deck(p.certifications,c=>[c.title,c.issuer,c.date].filter(Boolean).join(' · '))]:['Focus mode',()=>toggle('calm','Resume motion')],
    gazette:['Reading mode',()=>toggle('reading','Show portrait')],
    ledger:['Project index',()=>{
      const nav=root.querySelector('.work-index');
      nav.hidden=!nav.hidden;action.setAttribute('aria-expanded',!nav.hidden);
    },p.projects.length],
    forma:['Show grid',()=>toggle('wire','Hide grid')],
    chalk:['Study cards',()=>{
      const item=p.skills[Math.floor(step/2)%p.skills.length];
      notes.textContent=step%2?item.details||item.name:item.name;
      action.textContent=step%2?'Next card':'Flip card';step++;
    },p.skills.length],
    orbit:['Trace orbits',()=>toggle('tracing','Stop tracing')],
    studio:p.skills.length?['My specialties',()=>deck(p.skills,s=>[s.name,s.details].filter(Boolean).join(' · '))]:['Spotlight',()=>toggle('candlelight','Daylight')],
    launch:['Explore work',()=>show('project',step++%p.projects.length),p.projects.length]
  };
  const [label,fn,enabled=1]=features[id];
  function toggle(cls,alt){
    const on=root.classList.toggle(cls);
    action.textContent=on?alt:label;action.setAttribute('aria-pressed',on);
  }
  if(!enabled)return;
  action.textContent=label;
  action.onclick=fn;
  const group=document.createElement('div');group.className='feature-line';
  group.append(action,notes);
  const socials=bio.querySelector('.socials');
  if(socials){
    const links=document.createElement('div');
    links.className='hero-links';links.append(socials,group);bio.append(links);
  }else bio.append(group);
  if(id==='ledger'){
    const links=document.createElement('div');links.className='work-index';links.hidden=true;
    p.projects.forEach((item,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.textContent=String(i+1).padStart(2,'0')+'   '+item.title;
      btn.onclick=()=>show('project',i);links.append(btn);
    });
    bio.append(links);
  }
  if(id==='blueprint'){
    const size=document.createElement('span');size.className='ruler';
    size.textContent='Ø 1.00     /     SCALE 1 : 1';visual.append(size);
  }
}
function careerCover(item){
  const layout=document.documentElement.dataset.template;
  const [id,,names]=careerFor(p.role,layout,p.widgets);
  if(id==='data'&&['classic','spotlight','editorial'].includes(layout))return dashboard(item.cover);
  const i=Math.max(0,p.projects.indexOf(item));
  const list=careers.find(([key])=>key===layout)?.[2]||names||'case bulb target';
  const glyph=list.split(' ')[i%3];
  return '<span class="art-cover tone-'+i%3+'"><svg viewBox="0 0 24 24"><path d="'+glyphs[glyph]+'"/></svg><b>'+h(tools(item)[0]||'Portfolio')+'</b></span>';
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
