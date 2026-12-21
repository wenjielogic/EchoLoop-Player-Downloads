(() => {
  const viewer = document.getElementById('shot-viewer');
  if (typeof viewer.showModal !== 'function') return;
  const all = Array.from(document.querySelectorAll('a[data-shot]'));
  const image = document.getElementById('viewer-image');
  const caption = document.getElementById('shot-caption');
  const error = viewer.querySelector('[data-text=error]');
  const controls = Array.from(viewer.querySelectorAll('[data-step]'));
  let index = 0, opener, links = [], startX;
  function show(next) {
    index = (next + links.length) % links.length;
    const link = links[index];
    error.hidden = true;
    image.hidden = false;
    image.alt = link.dataset.label;
    image.src = link.href;
    document.getElementById('full').href = link.href;
    caption.textContent = (links.length > 1 ? (index+1)+' / '+links.length+'　' : '')+link.dataset.label;
    for (const button of controls) button.hidden = links.length < 2;
  }
  image.addEventListener('error',()=>{image.hidden=true;error.hidden=false});
  all.forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      opener=link;links=all.filter(x=>x.dataset.group===link.dataset.group);
      show(links.indexOf(link));viewer.showModal();
    });
  });
  for(const button of controls)button.addEventListener('click',()=>show(index+Number(button.dataset.step)));
  viewer.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));
  });
  viewer.addEventListener('touchstart',e=>{startX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  viewer.addEventListener('touchend',e=>{
    if(startX===null||e.changedTouches.length!==1)return;
    const change=startX-e.changedTouches[0].clientX;
    if(Math.abs(change)>64)show(index+Math.sign(change));startX=null;
  },{passive:true});
  viewer.addEventListener('click',e=>{if(e.target===viewer){const box=viewer.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)viewer.close()}});
  viewer.addEventListener('close',()=>opener?.focus({preventScroll:true}));
})();
