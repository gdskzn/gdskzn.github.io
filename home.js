(() => {
  const gallery = document.querySelector('.gallery');
  const slides = Array.from(gallery.querySelectorAll('.slide'));
  const stage = gallery.querySelector('.stage');
  const controls = gallery.querySelector('.controls');
  const twoDigits = n => String(n).padStart(2, '0');
  let current = 0;
  function show(offset) {
    slides[current].hidden = true;
    slides[current].classList.remove('enter');
    current = (current + offset + slides.length) % slides.length;
    const next = slides[current];
    next.hidden = false;
    next.classList.add('enter');
    gallery.querySelector('.count').textContent = twoDigits(current + 1) + ' / ' + twoDigits(slides.length);
    gallery.querySelector('#caption').textContent = next.dataset.title;
  }
  controls.hidden = false;
  controls.querySelector('.prev').addEventListener('click', () => show(-1));
  controls.querySelector('.next').addEventListener('click', () => show(1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      show(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let start;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) { start = null; return; }
    start = {x: event.clientX, y: event.clientY};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('pointerup', event => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > 1.6 * Math.abs(dy)) show(dx < 0 ? 1 : -1);
  });
  const dialog = document.querySelector('#evidence');
  dialog.querySelector('.read').addEventListener('click', () => dialog.close());
  const numbers = document.querySelector('.numbers');
  numbers.addEventListener('click', event => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
       event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
})();
