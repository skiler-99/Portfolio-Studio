function createCropEditor(box,profile){
  const section=create('div');
  section.className='crop-editor';
  section.innerHTML=`
    <div class="visual" role="img" aria-label="Live portfolio picture preview">${portraitMarkup}</div>
    <div class="crop-settings">
      <div class="crop-heading"><strong>Crop &amp; position</strong><button type="button">Reset crop</button></div>
      <small>Drag the photo to reposition it. Zoom in for more room to move.</small>
      <label>Zoom <span></span><input type="range" min="100" max="400" step="1" aria-label="Zoom"></label>
      <label>Horizontal position<input type="range" min="0" max="100" step="1"></label>
      <label>Vertical position<input type="range" min="0" max="100" step="1"></label>
      <small class="crop-error" role="alert"></small>
    </div>`;
  box.append(section);
  const frame=section.querySelector('.visual');
  const photo=frame.querySelector('.photo');
  const img=photo.querySelector('img');
  img.referrerPolicy='no-referrer';
  const [zoom,horizontal,vertical]=section.querySelectorAll('input');
  const percent=section.querySelector('label span');
  const reset=section.querySelector('button');
  const error=section.querySelector('.crop-error');
  let path=profile.portrait;
  let crop={...(profile.portraitCrop||defaultCrop(path))};
  let drag;

  // The photo occupies a square. At 1x only the longer side can move.
  // Return the available travel on each axis in units of the frame width.
  function travel(){
    if(photo.classList.contains('cutout')){
      const scale=photo.offsetWidth?(crop.zoom-1)/photo.offsetWidth:0;
      return {x:img.offsetWidth*scale,y:img.offsetHeight*scale};
    }
    const ratio=img.naturalWidth/img.naturalHeight||1;
    return {x:Math.max(ratio,1)*crop.zoom-1,y:Math.max(1/ratio,1)*crop.zoom-1};
  }
  function render(){
    applyPortraitCrop(img,crop);
    const room=travel();
    zoom.value=Math.round(crop.zoom*100);
    percent.textContent=zoom.value+'%';
    zoom.setAttribute('aria-valuetext',percent.textContent);
    horizontal.disabled=room.x===0;
    vertical.disabled=room.y===0;
    horizontal.value=horizontal.disabled?50:100-crop.x;
    vertical.value=vertical.disabled?50:100-crop.y;
    photo.classList.toggle('movable',!!(room.x||room.y));
  }
  img.onload=()=>{error.textContent='';render()};
  img.onerror=()=>{error.textContent='Unable to preview this picture. Check the link or choose another image.'};
  zoom.oninput=()=>{crop.zoom=zoom.valueAsNumber/100;render()};
  horizontal.oninput=()=>{crop.x=100-horizontal.valueAsNumber;render()};
  vertical.oninput=()=>{crop.y=100-vertical.valueAsNumber;render()};
  reset.onclick=()=>{
    crop=defaultCrop(path);
    render();
    changed();
  };
  photo.onpointerdown=event=>{
    if(!event.isPrimary || event.button!==0 || !photo.classList.contains('movable'))return;
    photo.setPointerCapture(event.pointerId);
    const width=photo.getBoundingClientRect().width;
    const room=travel();
    drag={id:event.pointerId,startX:event.clientX,startY:event.clientY,
      x:crop.x,y:crop.y,width:room.x*width,height:room.y*width};
    photo.classList.add('dragging');
  };
  const clamp=value=>Math.round(Math.max(0,Math.min(100,value))*1000)/1000;
  photo.onpointermove=event=>{
    if(!drag || drag.id!==event.pointerId)return;
    const x=drag.width?clamp(drag.x-100*(event.clientX-drag.startX)/drag.width):drag.x;
    const y=drag.height?clamp(drag.y-100*(event.clientY-drag.startY)/drag.height):drag.y;
    if(x===crop.x && y===crop.y)return;
    crop.x=x;
    crop.y=y;
    render();
    changed();
  };
  photo.onlostpointercapture=()=>{
    drag=null;
    photo.classList.remove('dragging');
  };
  return {
    show(entry){
      section.hidden=!entry;
      if(!entry)return;
      if(entry.path!==path){
        path=entry.path;
        crop=defaultCrop(path);
      }
      setPortrait(frame,entry.preview||path,path,crop);
      render();
    },
    value(){
      return {...crop};
    }
  };
}
