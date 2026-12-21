// Only fetch fixed public provider endpoints. Credentials, query strings and
// redirects never leave this editor, and provider responses are never executed.
const profileFile=require('../shared/profile-file.js');

function parseLink(input){
  if(typeof input!=='string' || input.length>2048)return null;
  let url;
  try {url=new URL(input.trim())} catch {return null}
  if(url.protocol!=='https:'||url.port||url.username||url.password)return null;
  if(['www.credly.com','credly.com'].includes(url.hostname)){
    const id=url.pathname.match(/^\/badges\/([\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12})(?:\/public_url)?\/?$/i)?.[1];
    if(id)return {provider:'Credly',id};
  }
  if(url.hostname==='verify.netcredential.com'){
    const id=url.pathname.match(/^\/([a-zA-Z0-9_-]{5,100})\/?$/)?.[1];
    if(id)return {provider:'NetCredential',id};
  }
  return null;
}

function clean(value){
  return typeof value==='string'?value.replace(/[\x00-\x20]+/g,' ').trim().slice(0,220):'';
}
function decodeText(value){
  return clean(value).replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi,(full,key)=>{
    if(key[0]!=='#')return {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '}[key.toLowerCase()];
    const code=Number(key.slice(1).replace(/^x/i,'0x'));
    return code>0 && code<=0x10ffff?String.fromCodePoint(code):'';
  });
}
function issueDate(value){
  const raw=clean(value).split(/T(?=\d\d:)/)[0];
  const ms=Date.parse(/^\d{4}-\d\d-\d\d$/.test(raw)?raw:raw+' UTC');
  return Number.isFinite(ms)?new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):raw;
}
function fromCredly(json){
  const data=json?.data||{};
  const template=data.badge_template||{};
  const entities=data.issuer?.entities || template.issuer?.entities || [];
  const org=entities.find(e=>e.primary)||entities[0];
  const image=data.image_url || template.image_url || '';
  return {
    title:clean(template.name || data.name),
    issuer:clean(org?.entity?.name || data.issuer?.name || template.issuer?.name),
    date:issueDate(data.issued_at_date || data.issued_at),
    image:/^https:\/\/images\.credly\.com\/images\/[a-z0-9_-]+\/[a-z0-9_.-]+$/i.test(image)?image:''
  };
}
function fromNetCredential(html,id){
  // Some certificate groups have a generic name. Prefer the public course field.
  const field=pattern=>{
    const literal=html.match(pattern)?.[1];
    try{return literal?clean(JSON.parse(literal)):''}catch{return ''}
  };
  const course=field(/"\[custom\.(?:course|course_name|course_title|program)\]"\s*:\s*("(?:[^"\\]|\\.)*")/i);
  const group=decodeText(html.match(/Group:\s*<\/span>\s*([^<]+)/i)?.[1]);
  const issuer=field(/organization:\s*\{[^{}]{0,400}?\bname:\s*("(?:[^"\\]|\\.)*")/) ||
    decodeText(html.match(/<div[^>]*>\s*([^<]{2,180})<\/div>\s*<a[^>]*>\s*View website/i)?.[1]);
  const date=issueDate(decodeText(html.match(/Issued on:\s*<\/span>\s*([^<]+)/i)?.[1]));
  return {title:course||group,issuer,date,image:'https://verify.netcredential.com/api/credential/'+id+'?view=image'};
}

async function readPublic(url,limit){
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(limit===profileFile.maxFile?55000:20000)});
  if(!response.ok || !response.body)throw Error('Unavailable');
  const parts=[];
  let size=0;
  for await(const chunk of response.body){
    size+=chunk.length;
    if(size>limit)throw Error('Too large');
    parts.push(chunk);
  }
  return Buffer.concat(parts);
}

async function importCredential(link,read=readPublic,onDetails=()=>{}){
  const {provider,id}=link;
  const url=provider==='Credly'?'https://www.credly.com/api/v1/public_badges/'+id:'https://verify.netcredential.com/'+id;
  const text=(await read(url,2*1024*1024)).toString('utf8');
  const {title,issuer,date,image}=provider==='Credly'?fromCredly(JSON.parse(text)):fromNetCredential(text,id);
  if(!title || !(issuer||date))throw Error('Unavailable');
  const result={provider,title,issuer,date};
  onDetails(result);
  if(image){
    try{
      const bytes=await read(image,profileFile.maxFile);
      const ext=['png','jpg','webp'].find(e=>profileFile.validFile('image',e,bytes));
      if(ext)result.badge={ext,content:bytes.toString('base64')};
    }catch{ /* Keep the public text even if the badge image is unavailable. */ }
  }
  return result;
}
module.exports={parseLink,importCredential,fromCredly,fromNetCredential};
