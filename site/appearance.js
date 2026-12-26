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
    "#007579",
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
    "#bd2d57",
    "Campaign gallery",
    "projects"
  ],
  "orbit":["Orbit","Research & science","#3158c3","Explore research","research"],
  "studio":["Atelier","Culinary arts & hospitality","#b34123","Explore specialties","specialties"]
};
  const templates=Object.keys(catalog);
  // Each row is background, text and six accent choices (first is the default).
  // Keep the original Classic pair as the migration baseline for shared palettes.
  const templatePalettes={
    classic:[
      '#ffffff #101c34 #2261f6 #7540da #c32f63 #b84b0c #117453 #087889',
      '#0c1424 #f1f5ff #86afff #b89aff #ff92b8 #ffad70 #56dba4 #62d9e9'],
    editorial:[
      '#fffbf5 #31271f #a55228 #8f344f #66562b #236453 #3c5e85 #74447b',
      '#201a17 #fcf0df #efa477 #f599b0 #d5be74 #78c9ac #9bbdeb #d7a6dc'],
    spotlight:[
      '#fbfaff #211d37 #6641c3 #3754bb #ac3885 #be412c #177071 #48517a',
      '#181529 #f3efff #bc9cff #91aeff #ff9fd4 #ffa688 #78dcd6 #bcc3ee'],
    console:[
      '#f5fcf9 #102f29 #0d7663 #226c3a #056581 #3f58ae #8044b6 #ad443e',
      '#0b1b1c #def9ef #65e6b7 #a2ea88 #6adcf5 #91b5ff #ce9bff #ff9d92'],
    blueprint:[
      '#f5faff #102c48 #1165b7 #1a4977 #04717b #4759aa #7b42a6 #ab4a1b',
      '#0a1c30 #e5f4ff #75beff #9cbce5 #6cdee2 #a3a8ff #d1a4ff #ffab76'],
    prism:[
      '#fff9ff #2e183d #903dc4 #bf2665 #bc4121 #3861ce #087269 #5b46bc',
      '#20122c #faeefe #d39bff #ff8fbc #ff9979 #89b3ff #5ee3c7 #ab9dff'],
    shutter:[
      '#fcfaf7 #282320 #a74829 #845b24 #62605d #3a5c77 #336758 #8d3853',
      '#191817 #fff6eb #ffc18b #edcc8d #d0cbc8 #a0c5ea #90d7c4 #f9a3bb'],
    pulse:[
      '#f5fcfc #113437 #007579 #146942 #1466a9 #5e52ad #b53961 #a94b38',
      '#0b2126 #e3fcfb #67ded8 #89e2ae #85c8ff #b9acff #ff9cb6 #ffad99'],
    gazette:[
      '#fdfaf4 #2b2024 #932842 #b14b2a #745926 #266052 #25518c #524074',
      '#22181c #fcf1e8 #f88da6 #ffa883 #e8c784 #88c6ac #8cbcff #c1a7eb'],
    ledger:[
      '#f7fbf8 #162d26 #126348 #816022 #256978 #2f5188 #654786 #9d3948',
      '#0e201b #e8f6ee #75d6a7 #e6c078 #83cfd9 #a1bfff #c8ade9 #f9a4ad'],
    forma:[
      '#faf8f3 #312a25 #99522b #7b5c38 #576341 #336366 #495970 #824752',
      '#211f1c #f4eee4 #dfab80 #d6bb97 #b7c88e #8cc6c7 #abbcda #e7a6b2'],
    chalk:[
      '#fbfaff #272641 #5343bd #295da6 #0c7066 #8c5a0b #b63753 #8a3f93',
      '#191b31 #f3f2ff #ada3ff #8cb7ff #70ddc5 #ffd071 #ff91aa #e49dec'],
    launch:[
      '#fff8fa #33172a #bd2d57 #b24312 #8f319c #4b4ac9 #1460ae #007363',
      '#261220 #ffedf4 #ff86ab #ffad70 #ec99f4 #aca0ff #82c3ff #68e0c2'],
    orbit:[
      '#f7f9ff #192645 #3158c3 #5740b6 #8b38a4 #a7336b #006e88 #166c51',
      '#0d1531 #e7edff #90aaff #b0a3ff #dd9cff #ff99c9 #69d9ef #73d5b5'],
    studio:[
      '#fff9f2 #36231f #b34123 #974035 #86591b #5b6926 #256059 #82445d',
      '#281913 #fff1df #ff996a #ef9b89 #f5c378 #c3d887 #86d1bd #f4a1c5']
  };
  const modes=['light','dark'],fields=['accent','background','text'];
  function suggestions(id,theme){
    return templatePalettes[id][modes.indexOf(theme)].split(' ').slice(2);
  }
  function defaultsFor(id){
    return Object.fromEntries(modes.map((mode,i)=>{
      const [background,text,accent]=templatePalettes[id][i].split(' ');
      return [mode,{accent,background,text}];
    }));
  }
  const defaults={theme:'light',headingFont:'jakarta',bodyFont:'jakarta',...defaultsFor('classic')};
  function valid(value){
    const record=v=>v && typeof v==='object' && !Array.isArray(v);
    const palette=p=>record(p) && Object.keys(p).length===3 && fields.every(
      key=>typeof p[key]==='string' && /^#[a-f\d]{6}$/i.test(p[key]));
    if(!record(value)||!modes.includes(value.theme)||!modes.every(mode=>palette(value[mode]))||
      ![value.headingFont,value.bodyFont].every(key=>typeof key==='string' && Object.hasOwn(fonts,key)))return false;
    if(!Object.hasOwn(value,'template'))return Object.keys(value).length===5;
    if(!templates.includes(value.template))return false;
    if(!Object.hasOwn(value,'palettes'))return Object.keys(value).length===6;
    return Object.keys(value).length===7 && record(value.palettes) &&
      Object.entries(value.palettes).every(([id,pair])=>templates.includes(id) && id!==value.template &&
        record(pair) && Object.keys(pair).length===2 && modes.every(mode=>palette(pair[mode])));
  }
  function initial(value){
    const draft=structuredClone(valid(value)?value:defaults);
    draft.template??='classic';
    if(!draft.palettes){
      // Pre-1.2.1 only knew one pair. Keep custom fields on the selected layout.
      const pair=defaultsFor(draft.template);
      for(const mode of modes)for(const field of fields){
        if(draft[mode][field].toLowerCase()===defaults[mode][field])draft[mode][field]=pair[mode][field];
      }
      draft.palettes={};
    }
    return draft;
  }
  function customized(id,theme,colors){
    const base=defaultsFor(id)[theme];
    return fields.some(key=>colors[key].toLowerCase()!==base[key]);
  }
  function switchTemplate(draft,id){
    if(!templates.includes(id)||id===draft.template)return;
    // The active pair stays at the top level. Store only edited inactive pairs.
    const {template,light,dark,palettes}=draft;
    if(modes.some(mode=>customized(template,mode,draft[mode])))palettes[template]={light,dark};
    Object.assign(draft,palettes[id]||defaultsFor(id),{template:id});
    delete palettes[id];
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
  // Find lettering that works on the page, cards and tinted panels. Never
  // write a corrected shade back into the user's palette or button fill.
  function readable(color,bg,...surfaces){
    const passes=shade=>[bg,...surfaces].every(surface=>contrast(shade,surface)>=4.5);
    if(passes(color))return color;
    const target=foreground(bg);
    for(let i=1;i<20;i++){
      const shade=mix(color,target,i/20);
      if(passes(shade))return shade;
    }
    return target;
  }
  function lettering({accent,background,text},mode){
    const tint=mix(background,accent,mode==='dark' ? .14 : .08);
    const ink=readable(text,background,tint);
    const blue=readable(accent,background,tint);
    const muted=readable(mix(ink,background,mode==='dark' ? .23 : .27),background,tint);
    return {ink,blue,muted};
  }
  function apply(root,value){
    const settings=initial(value);
    const colors=settings[settings.theme];
    const {accent,background}=colors;
    const {ink,blue,muted}=lettering(colors,settings.theme);
    const contactBase=settings.theme==='dark'?background:ink;
    const vars={
      page:background,ink,accent,blue,muted,
      'contact-base':luminance(contactBase)<.16?contactBase:'#101c34',
      'on-accent':foreground(accent),'on-ink':foreground(ink),
      'heading-font':fonts[settings.headingFont][1],'body-font':fonts[settings.bodyFont][1]
    };
    root.dataset.theme=settings.theme;
    root.dataset.template=settings.template;
    for(const [key,val] of Object.entries(vars))root.style.setProperty('--'+key,val);
    // Clear Prism's visitor-only color experiment during a live palette edit.
    const hero=root.ownerDocument?.getElementById('home');
    if(hero?.style.getPropertyValue('--swatch')){
      hero.style.removeProperty('--swatch');
      const note=hero.querySelector('.signature-note');
      if(note)note.textContent='';
    }
  }
  return {fonts,catalog,templates,defaults,defaultsFor,suggestions,initial,switchTemplate,customized,
    valid,apply,readable,lettering,contrast,foreground};
})();
if(typeof module!=='undefined')module.exports=portfolioAppearance;
