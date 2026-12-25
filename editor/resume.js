// Only use the embedded font if it covers every character in the draft.
const glyphRanges=[[0,0],[2,2],[13,13],[32,126],[160,383],[399,399],[402,402],[416,417],[431,432],[496,496],[506,511],[536,539],[567,567],[601,601],[700,700],[710,711],[713,713],[728,733],[755,755],[768,769],[771,771],[777,777],[783,783],[803,803],[900,906],[908,908],[910,929],[931,974],[977,978],[982,982],[1024,1158],[1160,1299],[7680,7681],[7742,7743],[7808,7813],[7838,7838],[7840,7929],[8013,8013],[8192,8203],[8208,8209],[8211,8213],[8215,8222],[8224,8226],[8229,8231],[8240,8240],[8242,8243],[8249,8250],[8252,8252],[8260,8260],[8304,8304],[8308,8334],[8355,8356],[8358,8364],[8369,8369],[8377,8378],[8380,8381],[8385,8385],[8453,8453],[8467,8467],[8470,8470],[8482,8482],[8486,8486],[8494,8494],[8539,8542],[8706,8706],[8710,8710],[8719,8719],[8721,8722],[8730,8730],[8734,8734],[8747,8747],[8776,8776],[8800,8800],[8804,8805],[9632,9632],[9674,9675],[9679,9679],[60929,60930],[63171,63171],[64257,64260],[65279,65279],[65532,65533]];
function supportedText(text){
  return Array.from(text).every(c=>{
    const cp=c.codePointAt(0);
    return [9,10,13].includes(cp)||glyphRanges.some(([start,end])=>cp>=start&&cp<=end);
  });
}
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
  const byId=id=>document.getElementById(id);
  const modal=byId('resume-dialog'),download=byId('resume-download'),attach=byId('resume-attach');
  const help=byId('resume-help'),preview=byId('resume-preview'),report=byId('resume-report');
  let pending,objectUrl,revision=0;
  function loadScript(src){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.onload=resolve;
      script.onerror=reject;
      script.src=src;
      document.head.append(script);
    });
  }
  let library;
  async function generate(rows){
    if(!library)library=loadScript('editor/vendor/pdfmake.min.js')
      .then(()=>loadScript('editor/vendor/vfs_fonts.js')).catch(e=>{library=null;throw e});
    await library;
    return window.pdfMake.createPdf(resumeDefinition(rows)).getBlob();
  }
  function release(){
    revision++;
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    pending=objectUrl=null;
    download.removeAttribute('href');
    preview.replaceChildren();
  }
  modal.addEventListener('close',release);
  byId('resume-close').onclick=()=>modal.close();
  byId('resume-print').onclick=()=>window.print();
  byId('create-resume').onclick=async()=>{
    if(pendingSelections||saveButton.disabled||publishing)return statusMessage('Finish the current save or upload first.','pending');
    if(!form.reportValidity())return;
    const data=readProfile();
    const {rows,tips}=resumeContent(data);
    const id=++revision;
    download.hidden=attach.hidden=true;
    report.textContent='Preparing your PDF on this computer…';
    help.textContent=tips.join(' ')||'Review your wording against the job description before applying.';
    preview.replaceChildren(...rows.map(({text,style})=>{
      const el=create('p',text);
      el.className='cv-'+style;
      return el;
    }));
    modal.showModal();
    preview.scrollTop=0;
    const filename=(data.name.replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,75)||'Portfolio')+'-Resume.pdf';
    try{
      if(rows.some(({text})=>!supportedText(text)))throw Error('font');
      const blob=await generate(rows);
      if(id!==revision||!modal.open)return;
      pending=new File([blob],filename,{type:'application/pdf'});
      objectUrl=URL.createObjectURL(pending);
      download.href=objectUrl;
      download.download=filename;
      download.hidden=attach.hidden=false;
      attach.textContent=data.resume?'Replace attached résumé':'Attach to portfolio';
      report.textContent='Download a private copy or attach this version for visitors. Save changes to keep an attachment.';
    }catch(error){
      if(id===revision)report.textContent=error?.message==='font'
        ?'Your text needs a different font. Use Print / Save PDF below and choose Save as PDF, then upload the file if you want to share it.'
        :'Direct PDF generation failed. Use Print / Save PDF below to save the preview.';
    }
  };
  attach.onclick=()=>{
    if(!pending)return;
    const control=fileControls.get(document.querySelector('#edit-profile input[name=resume]'));
    control.attachPdf(pending);
    modal.close();
    statusMessage('Résumé attached. Save changes to keep it.','pending');
  };
})();
