// Both the local server and the standalone editor use the same file format.
const profileFile = {
  formats: {
    portrait:['jpg','jpeg','png','webp'],
    resume:['pdf','docx'],
    image:['jpg','jpeg','png','webp'],
    link:['jpg','jpeg','png','webp','pdf']
  },
  maxFile:10 * 1024 * 1024,
  maxBatch:30 * 1024 * 1024,
  // Inspect the file contents as well as the extension, on both sides of a save.
  validFile(field,ext,bytes){
    if(!this.formats[field]?.includes(ext) || !bytes.length || bytes.length>this.maxFile)return false;
    const at=(offset,...values)=>values.every((v,i)=>bytes[offset+i]===v);
    const text=(offset,s)=>at(offset,...Array.from(s,c=>c.charCodeAt(0)));
    switch(ext){
      case 'jpg':case 'jpeg':return at(0,255,216,255);
      case 'png':return at(0,137,80,78,71,13,10,26,10) && text(12,'IHDR');
      case 'webp':return text(0,'RIFF') && text(8,'WEBP');
      case 'pdf':return text(0,'%PDF-');
      case 'docx':return at(0,80,75,3,4) && new TextDecoder().decode(bytes).includes('word/document.xml');
      default:return false;
    }
  },
  serialize(data) {
    return '// Updated by the portfolio editor. Keep the data in JSON format.\n' +
      'window.portfolio = ' + JSON.stringify(data, null, 2) + ';\n';
  },
  parse(source) {
    const assignment = source.match(/^\s*(?:\/\/[^\n]*\n\s*)*window\.portfolio\s*=\s*([\s\S]+?)\s*;?\s*$/);
    if(!assignment)return null;
    try{return JSON.parse(assignment[1])}catch{return null}
  },
  matches(source,previous){
    const data=this.parse(source);
    return !!data && JSON.stringify(data)===JSON.stringify(previous);
  }
};
if (typeof module !== 'undefined') module.exports = profileFile;
