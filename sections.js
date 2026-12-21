// Shared by the editor, the public renderer and the local save endpoint.
const portfolioSections=(()=>{
  const labels={
    home:'Introduction',skills:'Skills & tools',projects:'Projects',experience:'Experience',
    education:'Education',certifications:'Certifications',contact:'Contact'
  };
  const ids=Object.keys(labels);
  function valid(rows){
    return Array.isArray(rows) && rows.length===ids.length &&
      rows.every(row=>row && Object.keys(row).length===2 && ids.includes(row.id) && typeof row.visible==='boolean') &&
      new Set(rows.map(row=>row.id)).size===ids.length;
  }
  function layout(rows){
    return valid(rows)?rows.map(({id,visible})=>({id,visible})):ids.map(id=>({id,visible:true}));
  }
  function visibleIds(data){
    return layout(data.sections).filter(({id,visible})=>visible &&
      (id==='home' || id==='contact' || data[id].length)).map(row=>row.id);
  }
  return {labels,valid,layout,visibleIds};
})();
if(typeof module!=='undefined')module.exports=portfolioSections;
