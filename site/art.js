const symbols = {
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  upRight:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  mail:'<rect x="2.5" y="4.5" width="19" height="15" rx="2.4"/><path d="m3 6 8 6a2 2 0 0 0 2 0l8-6"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8m-8 4h8"/>',
  linkedin:'<path stroke="none" fill="currentColor" d="M4 1.8A2.2 2.2 0 0 0 1.8 4v16A2.2 2.2 0 0 0 4 22.2h16a2.2 2.2 0 0 0 2.2-2.2V4A2.2 2.2 0 0 0 20 1.8zM6.5 4.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 1 1 0-3.6M5 9.6h3v9.5H5zm5 0h2.9v1.3c.5-.9 1.5-1.6 3-1.6 3 0 3.7 1.9 3.7 4.5v5.3h-3v-4.8c0-1.2 0-2.6-1.7-2.6-1.6 0-1.9 1.2-1.9 2.5v4.9h-3z"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 1a11.2 11.2 0 0 0-3.54 21.82c.56.1.76-.24.76-.54v-2.1c-3.12.68-3.78-1.32-3.78-1.32-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.68.08-.68 1.13.08 1.73 1.15 1.73 1.15 1 1.72 2.63 1.22 3.27.94.1-.73.39-1.22.71-1.5-2.49-.28-5.11-1.24-5.11-5.54 0-1.23.44-2.23 1.16-3.01-.12-.29-.5-1.43.11-2.97 0 0 .94-.3 3.08 1.15a10.66 10.66 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.97.72.78 1.16 1.78 1.16 3.01 0 4.31-2.62 5.25-5.12 5.53.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 1z"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  work:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M9 7V3h6v4M2 12q10 4 20 0M12 12v3"/>',
  school:'<path d="m1 9 11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-2v7"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V3h13v1"/>',
  link:'<path d="m10 14 4-4m-4-3 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3"/>',
  medal:'<circle cx="12" cy="9" r="7"/><path d="m8 15-1 7 5-3 5 3-1-7"/>',
  code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">'+symbols[name]+'</svg>';
}

const logos = {
  sql:'<g fill="#2f87cf" stroke="white" stroke-width="1.6"><path d="M4 17v8c0 8 24 8 24 0v-8"/><path d="M4 9v8c0 8 24 8 24 0V9"/><path d="M4 7v3c0 8 24 8 24 0V7"/><ellipse cx="16" cy="6" rx="12" ry="5"/></g>',
  python:['#3775a6','#ffcf39'].map((c,i)=>`<g transform="rotate(${i*180} 16 16)"><path fill="${c}" d="M16 1c-7 0-7.2 2.2-7.2 4v3H16v1H6C2 9 1 12 1 16s1 7 5 7h2v-3a5 5 0 0 1 5-5h6c2 0 4-1.5 4-4V5c0-3-3-4-7-4"/><circle fill="#fff" cx="12.5" cy="4.6" r="1.45"/></g>`).join(''),
  excel:'<rect x="10" y="2" width="21" height="28" rx="2" fill="#1c7144"/><path fill="#35b779" d="M20 2h9q2 0 2 2v5H20z"/><path fill="#20a366" d="M20 9h11v7H20zM10 4q0-2 2-2h8v7H10z"/><path fill="#105633" d="M10 16h10v14H10z"/><rect x="1" y="8" width="17" height="17" rx="1.5" fill="#107a45"/><path stroke="white" stroke-width="2.4" d="m6 12 7 9m-7 0 7-9"/>',
  'power bi':'<rect x="19" y="1" width="10" height="30" rx="2" fill="#e6a500"/><rect x="11" y="8" width="10" height="23" rx="2" fill="#fac313"/><rect x="3" y="16" width="10" height="15" rx="2" fill="#ffda46"/>',
  tableau:[[16,16,6,'#21548a'],[7,7,4,'#5a91bd'],[25,7,4,'#e77624'],[7,25,4,'#ee8629'],[25,25,4,'#245381'],[16,3,3,'#5b8fb2'],[3,16,3,'#5792b6'],[29,16,3,'#65a6c8'],[16,29,3,'#e87624']].map(([x,y,r,c])=>`<path stroke="${c}" stroke-width="${r/2}" d="M${x} ${y-r}v${2*r}m${-r} -${r}h${2*r}"/>`).join(''),
  pandas:'<path stroke="#130754" stroke-width="4" d="M5 8v18M12 1v9m0 6v9M20 7v9m0 6v9M27 6v18"/><path stroke="#f7be00" stroke-width="4" d="M12 11.5V15"/><path stroke="#e70488" stroke-width="4" d="M20 17v3.5"/>',
  microsoft:'<path fill="#f1511b" d="M2 2h13v13H2z"/><path fill="#80cc28" d="M17 2h13v13H17z"/><path fill="#00adef" d="M2 17h13v13H2z"/><path fill="#fbbc09" d="M17 17h13v13H17z"/>',
  google:'<g fill="none" stroke-width="5.4"><path stroke="#4285f4" d="M16 16h12q0 6-5 10"/><path stroke="#34a853" d="M24 25.4A12 12 0 0 1 5 21"/><path stroke="#fbbc05" d="M5 21A12 12 0 0 1 5 11"/><path stroke="#ea4335" d="M5 11A12 12 0 0 1 24 7"/></g>',
  hackerrank:'<path fill="#1bad65" d="m16 0 14 8v16l-14 8-14-8V8z"/><path stroke="white" stroke-width="3.5" d="M11 8v16M21 8v16M11 16h10"/>'
};
// The editor and the published page use the same offline icon catalogue.
const strokeMark=(color,paths)=>`<g fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
const letters=(label,color)=>`<rect x="1" y="1" width="30" height="30" rx="8" fill="${color}"/><text x="16" y="21" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="${label.length>2?11:15}" font-weight="bold">${label}</text>`;
Object.assign(logos,{
  streamlit:'<path fill="#ff4b4b" d="M1 9q-1-3 2-1l13 8 13-8q3-2 2 1l-5 15H6z"/><path fill="#ff8c45" d="M6 24 15 7q1-2 2 0l9 17z"/><path fill="#ffba6b" d="m6 24 10-8 10 8z"/>',
  matplotlib:'<circle cx="16" cy="16" r="14" stroke="#397ba7" fill="#edf6fa"/>'+[12,9,7,11,5,8,6,11,7,9,12,8].map((r,i)=>`<path transform="rotate(${i*30} 16 16)" fill="${['#335fbc','#22a2ac','#ffc234','#e77230','#bf473c','#795dc5'][i%6]}" d="M16 16v-${r}l${r*.45} 1Z"/>`).join(''),
  numpy:'<path fill="#4dabcf" d="M2 8 16 1l14 7-14 7z"/><path fill="#4e77bd" d="M2 10 15 17v14L2 23z"/><path fill="#28558c" d="M17 17 30 10v14l-13 7z"/><path stroke="white" fill="none" d="m9 4 14 7M23 4 9 11m0 2v15M2 16l13 7m6 5V17l6 5V12"/>',
  cisco:strokeMark('#0788b9',[5,9,15,9,5,9,15,9,5].map((n,i)=>`<path d="M${2+i*3.5} ${10-n/2}v${n}"/>`).join(''))+'<text x="16" y="28" fill="#067ca6" font-size="9" font-family="Arial" text-anchor="middle" font-weight="bold">CISCO</text>',
  samatrix:letters('S','#3545a1'),ibm:letters('IBM','#1459c6'),coursera:letters('C','#0056d2'),
  udemy:letters('U','#7931bc'),linkedin:letters('in','#0a66c2'),aws:letters('aws','#23354a'),
  oracle:letters('O','#c53527'),kaggle:letters('k','#067eb6'),r:letters('R','#3865b5'),
  javascript:letters('JS','#997000'),html:letters('5','#df542c'),css:letters('CSS','#2565ae'),
  github:`<g transform="scale(1.33)" color="#152038">${symbols.github}</g>`,
  git:'<rect x="5" y="5" width="22" height="22" rx="3" fill="#e65031" transform="rotate(45 16 16)"/><path fill="none" stroke="#fff" stroke-width="2" d="M10 6l12 12m-6-6v11"/><g fill="#fff"><circle cx="16" cy="12" r="2.4"/><circle cx="16" cy="23" r="2.4"/><circle cx="22" cy="18" r="2.4"/></g>',
  jupyter:'<path fill="#f17b24" d="M2 14Q15 -6 30 14Q16 5 2 14M2 18Q15 38 30 18Q16 27 2 18"/><g fill="#697587"><circle cx="24" cy="3" r="2.5"/><circle cx="6" cy="28" r="3"/></g>',
  sheets:'<rect x="5" y="1" width="22" height="30" rx="3" fill="#159c61"/><path fill="none" stroke="#fff" stroke-width="1.5" d="M10 12h12v12H10zM10 16h12m-12 4h12M15 12v12"/>',
  analytics:strokeMark('#2479c1','<path d="M4 3v25h25M9 21v-4m7 4V10m7 11V4"/>'),
  cloud:strokeMark('#237ac3','<path d="M9 25a7 7 0 0 1-1-14 9 9 0 0 1 17 3 6 6 0 0 1-1 11z"/>'),
  ai:strokeMark('#8550cb','<rect x="7" y="7" width="18" height="18" rx="4"/><path d="M12 3v4m8-4v4M3 12h4m-4 8h4M25 12h4m-4 8h4M12 25v4m8-4v4M13 13h6v6h-6z"/>'),
  statistics:strokeMark('#128677','<path d="M2 26h28M3 23C11 23 10 6 16 6S21 23 29 23M16 12v11" />'),
  code:strokeMark('#3862b4','<path d="M10 9 3 16l7 7m12-14 7 7-7 7M19 5l-6 22"/>'),
  people:strokeMark('#be5b31','<circle cx="12" cy="11" r="5"/><path d="M3 27a9 9 0 0 1 18 0m-1-21a5 5 0 0 1 0 10m3 3q6 1 6 8"/>'),
  medal:`<g transform="scale(1.33)" color="#99670e">${strokeMark('currentColor',symbols.medal)}</g>`
});
const iconNames={sql:'SQL',python:'Python',excel:'Excel','power bi':'Power BI',tableau:'Tableau',pandas:'Pandas',numpy:'NumPy',matplotlib:'Matplotlib',streamlit:'Streamlit',sheets:'Google Sheets',jupyter:'Jupyter',r:'R',javascript:'JavaScript',html:'HTML',css:'CSS',git:'Git',github:'GitHub',analytics:'Analytics',ai:'AI & ML',statistics:'Statistics',cloud:'Cloud',people:'Teamwork',code:'Code',medal:'Award',cisco:'Cisco',samatrix:'Samatrix',microsoft:'Microsoft',google:'Google',ibm:'IBM',coursera:'Coursera',hackerrank:'HackerRank',udemy:'Udemy',linkedin:'LinkedIn',aws:'AWS',kaggle:'Kaggle',oracle:'Oracle'};
const normalName=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases=[
  ['power bi',/\b(power bi|powerbi|dax|power query)\b/],['sheets',/\b(google sheets?|gsheets?)\b/],
  ['sql',/\b(sql|mysql|postgres(?:ql)?|sqlite|mssql|nosql|mongodb|sqlserver|databases?|t sql)\b/],
  ['excel',/\b(excel|xlsx|vba|spreadsheets?)\b/],['r',/^(r|r studio|rstudio|r programming|tidyverse)$/],
  ['matplotlib',/\b(matplotlib|pyplot|seaborn|plotly)\b/],['ai',/\b(ai|ml|scikit learn|sklearn|machine learning|deep learning|tensorflow|pytorch|nlp|artificial intelligence)\b/],
  ['analytics',/\b(dashboards?|analytics|data analysis|data visuali[sz]ation|reporting|looker|qlik)\b/],
  ['statistics',/\b(stats|statistics|statistical|probability|regression|spss)\b/],
  ['cloud',/\b(azure|cloud|gcp|snowflake|databricks)\b/],['people',/\b(teamwork|communication|leadership|presentation)\b/],
  ['javascript',/\bjs\b/],['aws',/\bamazon web services\b/]
];
function iconKey(name,issuer=false,override=''){
  if(Object.hasOwn(logos,override))return override;
  const text=normalName(name);
  if(Object.hasOwn(logos,text))return text;
  const words=text.split(' ');
  const match=words.find(word=>word.length>1 && Object.hasOwn(logos,word));
  if(issuer)return match || (text.includes('amazon web services')?'aws':'medal');
  return aliases.find(([,pattern])=>pattern.test(text))?.[0] || match || 'code';
}
function logo(name, fallback='code',override=''){
  const key=iconKey(name,fallback==='medal',override);
  return `<svg class="logo" data-mark="${key}" viewBox="0 0 32 32" aria-hidden="true">${logos[key]}</svg>`;
}

const charts = `
<div class="bars float">
  <svg viewBox="0 0 102 76">
    ${[18,32,27,48,60].map((h,i)=>`<rect x="${7+i*19}" y="${68-h}" width="12" height="${h}" rx="3" fill="${['#9bc1ff','#639bff','#afccff','#508fff','#2165f4'][i]}"/>`).join('')}
  </svg>
</div>
<div class="ring float"><svg viewBox="0 0 86 86">
  <g transform="rotate(-90 43 43)" fill="none" stroke-width="15">
    <circle cx="43" cy="43" r="32" stroke="#2866f8" stroke-dasharray="112 202"/>
    <circle cx="43" cy="43" r="32" stroke="#90baff" stroke-dasharray="46 202" stroke-dashoffset="-115"/>
    <circle cx="43" cy="43" r="32" stroke="#30c8b2" stroke-dasharray="34 202" stroke-dashoffset="-164"/>
  </g>
</svg></div>
<div class="trend float"><svg viewBox="0 0 132 76">
  <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#85adff" stop-opacity=".65"/><stop offset="1" stop-color="#dfedff" stop-opacity=".1"/></linearGradient></defs>
  <path d="M5 58 24 43 39 50 64 23 82 34 111 10H126V73H5Z" fill="url(#area)"/>
  <path d="M5 58 24 43 39 50 64 23 82 34 112 10" fill="none" stroke="#2263fa" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="112" cy="10" r="9" fill="#2563fc" opacity=".18"/><circle cx="112" cy="10" r="5" fill="#2668fb"/>
</svg></div>`;

// The public page and editor share the same frame, decorative overlays and crop.
const portraitMarkup=`
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <clipPath id="portrait-clip" clipPathUnits="objectBoundingBox"><path d="M0 -.11H1V.5A.5 .5 0 0 1 0 .5Z"/></clipPath>
  </defs></svg>
  <div class="dots one"></div><div class="dots two"></div>
  <div class="photo"><img alt="" draggable="false" fetchpriority="high"></div>
  ${charts}<i class="plus a"></i><i class="plus b"></i>`;

const profileCutout=path=>/-profile-transparent\.png$/i.test(path);
const isCutout=path=>profileCutout(path)||/(?:^|[\/-])portrait\.png$/i.test(path);
function defaultCrop(path){
  return {zoom:1,x:50,y:isCutout(path)?50:25};
}
function applyPortraitCrop(img,crop){
  // Matching the position and scale origin lets the full original slide
  // across the frame at any zoom without leaving an uncovered edge.
  const origin=crop.x+'% '+crop.y+'%';
  img.style.objectPosition=img.parentElement.classList.contains('cutout')?'':origin;
  img.style.transformOrigin=origin;
  img.style.transform='scale('+crop.zoom+')';
}
function setPortrait(frame,src,path,crop){
  const img=frame.querySelector('.photo img');
  img.parentElement.classList.toggle('cutout',isCutout(path));
  img.parentElement.classList.toggle('profile-cutout',profileCutout(path));
  applyPortraitCrop(img,crop||defaultCrop(path));
  img.src=src;
}
