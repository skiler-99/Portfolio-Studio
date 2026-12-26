// Keep the editor, public page and local save endpoint on the same settings format.
const portfolioAppearance=(()=>{
  const fonts={
    jakarta:['Plus Jakarta Sans','Jakarta, "Segoe UI", sans-serif'],
    system:['System UI','system-ui, sans-serif'],
    arial:['Arial','Arial, Helvetica, sans-serif'],
    trebuchet:['Trebuchet MS','"Trebuchet MS", "Gill Sans", sans-serif'],
    georgia:['Georgia','Georgia, "Times New Roman", serif'],
    times:['Times New Roman','"Times New Roman", Times, serif']
  };
  const catalog={
  "classic": [
    "Classic",
    "Original split layout",
    "#2261f6"
  ],
  "editorial": [
    "Editorial",
    "Long-form case studies",
    "#a55228"
  ],
  "spotlight": [
    "Spotlight",
    "Centered portfolio gallery",
    "#6641c3"
  ],
  "console": [
    "Console",
    "Software development",
    "#0d7663",
    "Explore stack",
    "skills"
  ],
  "blueprint": [
    "Blueprint",
    "Mechanical engineering",
    "#1165b7",
    "Toggle dimensions",
    "measure"
  ],
  "prism": [
    "Prism",
    "Graphic & product design",
    "#903dc4",
    "Cycle colors",
    "palette"
  ],
  "shutter": [
    "Shutter",
    "Photography & film",
    "#a74829",
    "Change exposure",
    "lens"
  ],
  "pulse": [
    "Pulse",
    "Healthcare & wellness",
    "#007e81",
    "View credentials",
    "certifications"
  ],
  "gazette": [
    "Gazette",
    "Writing & journalism",
    "#932842",
    "Reading mode",
    "reader"
  ],
  "ledger": [
    "Ledger",
    "Finance & accounting",
    "#126348",
    "Inspect projects",
    "projects"
  ],
  "forma": [
    "Forma",
    "Architecture & interiors",
    "#99522b",
    "Toggle grid",
    "grid"
  ],
  "chalk": [
    "Notebook",
    "Education & training",
    "#5343bd",
    "Education trail",
    "education"
  ],
  "launch": [
    "Launch",
    "Marketing & growth",
    "#c3345e",
    "Campaign gallery",
    "projects"
  ],
  "orbit":["Orbit","Research & science","#3158c3","Explore research","research"],
  "studio":["Atelier","Culinary arts & hospitality","#b34123","Explore specialties","specialties"]
};
  const templates=Object.keys(catalog);
  const defaults={
    theme:'light',headingFont:'jakarta',bodyFont:'jakarta',
    light:{accent:'#2261f6',background:'#ffffff',text:'#101c34'},
    dark:{accent:'#86afff',background:'#0c1424',text:'#f1f5ff'}
  };
  function valid(value){
    const palette=p=>p && Object.keys(p).length===3 && ['accent','background','text'].every(
      key=>typeof p[key]==='string' && /^#[a-f\d]{6}$/i.test(p[key]));
    return Boolean(value && (Object.keys(value).length===5&&!Object.hasOwn(value,'template')
      || Object.keys(value).length===6&&templates.includes(value.template)) && ['light','dark'].includes(value.theme)
      && [value.headingFont,value.bodyFont].every(key=>typeof key==='string' && Object.hasOwn(fonts,key))
      && palette(value.light) && palette(value.dark));
  }
  function channels(hex){
    return hex.slice(1).match(/../g).map(pair=>parseInt(pair,16));
  }
  function luminance(color){
    const [r,g,b]=channels(color).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b;
  }
  function contrast(a,b){
    const x=luminance(a)+.05,y=luminance(b)+.05;
    return Math.max(x,y)/Math.min(x,y);
  }
  const foreground=bg=>contrast('#ffffff',bg)>contrast('#000000',bg)?'#ffffff':'#000000';
  function mix(color,target,amount){
    const end=channels(target);
    return '#'+channels(color).map((c,k)=>Math.round(c+(end[k]-c)*amount).toString(16).padStart(2,'0')).join('');
  }
  // Preserve the chosen accent on buttons. Adjust only low-contrast lettering.
  function readable(color,bg){
    if(contrast(color,bg)>=4.5)return color;
    const target=foreground(bg);
    for(let i=1;i<20;i++){
      const shade=mix(color,target,i/20);
      if(contrast(shade,bg)>=4.5)return shade;
    }
    return target;
  }
  function apply(root,value){
    const settings=valid(value)?value:defaults;
    let {accent,background,text}=settings[settings.theme];
    const layout=settings.template||'classic';
    if(templates.indexOf(layout)>=3&&accent===defaults[settings.theme].accent){
      accent=catalog[layout][2];
      if(settings.theme==='dark')accent=mix(accent,'#ffffff',.52);
    }
    const ink=readable(text,background);
    const muted=mix(ink,background,settings.theme==='dark' ? 0.23 : 0.27);
    const contactBase=settings.theme==='dark'?background:ink;
    const vars={
      page:background,ink,accent,blue:readable(accent,background),
      muted:contrast(muted,background)>=4.5?muted:ink,
      'contact-base':luminance(contactBase)<.16?contactBase:'#101c34',
      'on-accent':foreground(accent),'on-ink':foreground(ink),
      'heading-font':fonts[settings.headingFont][1],'body-font':fonts[settings.bodyFont][1]
    };
    root.dataset.theme=settings.theme;
    root.dataset.template=settings.template||'classic';
    for(const [key,val] of Object.entries(vars))root.style.setProperty('--'+key,val);
  }
  return {fonts,catalog,templates,defaults,valid,apply,readable};
})();
if(typeof module!=='undefined')module.exports=portfolioAppearance;
