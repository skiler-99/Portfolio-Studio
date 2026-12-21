const test=require('node:test');
const assert=require('node:assert/strict');
const {certificateFields}=require('../editor/credentials.js');
const {createServer}=require('../server.cjs');
const {once}=require('node:events');
const {parseLink,importCredential,fromNetCredential}=require('../server/credential-import.cjs');

test('public badge URLs are restricted to recognised hosts and IDs',()=>{
  const id='12345678-abcd-4321-8021-123456789abc';
  assert.deepEqual(parseLink('https://www.credly.com/badges/'+id+'/public_url?ref=test'),{provider:'Credly',id});
  assert.deepEqual(parseLink('https://credly.com/badges/'+id),{provider:'Credly',id});
  assert.deepEqual(parseLink('https://verify.netcredential.com/Sample1234/'),{provider:'NetCredential',id:'Sample1234'});
  for(const url of ['http://verify.netcredential.com/abcde','https://verify.netcredential.com.example.org/abcde',
    'https://www.credly.com/badges/not-a-badge','https://verify.netcredential.com:8443/abcde',
    'https://other@verify.netcredential.com/abcde','https://verify.netcredential.com/foo/bar','data:text/plain,hello'])
    assert.equal(parseLink(url),null);
});
test('NetCredential prefers course titles and preserves calendar dates',()=>{
  const html='<p><span>Group:</span> Certificate of Accomplishment</p><span>Issued on:</span> 31 December 2025</p>'+
    'organization:{id:"id",name:"Example Ltd"}';
  assert.deepEqual(fromNetCredential(html+'"[custom.course]":"Python for Analytics"','abcde'),{
    title:'Python for Analytics',issuer:'Example Ltd',date:'31 Dec 2025',
    image:'https://verify.netcredential.com/api/credential/abcde?view=image'});
  assert.equal(fromNetCredential(html,'abcde').title,'Certificate of Accomplishment');
});
test('Credly returns fields before the image and keeps them when the image fails',async()=>{
  const link=parseLink('https://www.credly.com/badges/12345678-abcd-4321-8021-123456789abc');
  const data={badge_template:{name:'Analytics'},issued_at_date:'2026-06-16',issuer:{entities:[{entity:{name:'Cisco'},primary:true}]},
    image_url:'https://images.credly.com/images/abc-123/blob'};
  let fields,reads=0;
  const read=async url=>{
    reads++;
    if(url.includes('/public_badges/'))return Buffer.from(JSON.stringify({data}));
    assert.ok(fields);
    throw Error('Image unavailable');
  };
  const result=await importCredential(link,read,value=>{fields={...value}});
  assert.deepEqual(result,{title:'Analytics',provider:'Credly',issuer:'Cisco',date:'16 Jun 2026'});
  assert.deepEqual(result,fields);
  assert.equal(reads,2);
  data.image_url='https://example.org/unknown.png';
  await importCredential(link,read);
  assert.equal(reads,3);
});


test('certificate suggestions distinguish completion, recipient and expiration',()=>{
  const input=['Cisco Networking Academy','Certificate of Completion','Alex Morgan',
    'has successfully completed','Introduction to Modern AI','Expires June 2029','Issued 12 May 2026'];
  assert.deepEqual(certificateFields(input.join('\n'),'scan.pdf','Alex Morgan'),
    {title:'Introduction to Modern AI',issuer:'Cisco',date:'12 May 2026'});
  assert.deepEqual(certificateFields('Course: Business Basics\nIssued by Example University\nDate: 2026-02-21','doc.png'),
    {title:'Business Basics',issuer:'Example University',date:'2026-02-21'});
});
test('file name fallback handles issuer names and avoids generic scan titles',()=>{
  assert.deepEqual(certificateFields('','cisco-Python-Essentials-May-2026.pdf'),
    {title:'Python Essentials',issuer:'Cisco',date:'May 2026'});
  assert.deepEqual(certificateFields('','scan.png'),{title:'',issuer:'',date:''});
});
test('local reader rejects foreign origins and unsupported files',async t=>{
  const server=createServer();
  t.after(()=>server.close());
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  const request=origin=>fetch(base+'/api/certificate',{method:'POST',headers:{origin,'Content-Type':'application/octet-stream'},body:'invalid'});
  assert.equal((await request('https://example.org')).status,403);
  assert.equal((await request(base)).status,422);
  assert.equal((await fetch(base+'/read-certificate.ps1')).status,404);
  const lookup=origin=>fetch(base+'/api/credential',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({link:'https://example.org'})});
  assert.equal((await lookup('https://example.org')).status,403);
  assert.equal((await lookup(base)).status,422);
  assert.equal((await fetch(base+'/credential-import.cjs')).status,404);
});
