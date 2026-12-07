(() => {
  const viewer = document.getElementById('shot-viewer');
  if (typeof viewer.showModal !== 'function') return; // Links still open the full images.
  const links = Array.from(document.querySelectorAll('#screenshots a[data-shot]'));
  const image = document.getElementById('viewer-image');
  const caption = document.getElementById('shot-caption');
  let index = 0;
  let opener;
  function show(next) {
    index = (next + links.length) % links.length;
    const link = links[index];
    image.src = link.href;
    caption.textContent = link.querySelector('img').alt;
  }
  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(i);
      viewer.showModal();
    });
  });
  for (const button of viewer.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => show(index + Number(button.dataset.step)));
  }
  viewer.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const forward = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    show(index + (event.key === forward ? 1 : -1));
  });
  viewer.addEventListener('close', () => opener?.focus({preventScroll: true}));
})();
