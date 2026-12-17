(() => {
  const track = document.getElementById('events-track');
  const controls = document.querySelector('.events-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let stops = [];
  let drag;

  function update() {
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= stops.at(-1) - 1;
  }

  function measure() {
    const max = track.scrollWidth - track.clientWidth;
    const origin = track.firstElementChild.getBoundingClientRect().left;
    stops = Array.from(track.children, card => card.getBoundingClientRect().left - origin)
      .filter(x => x < max - 1);
    stops.push(max);
    controls.hidden = max <= 1;
    update();
  }

  function move(left) {
    track.scrollTo({left, behavior: reduced.matches ? 'instant' : 'smooth'});
  }

  function step(direction) {
    const target = direction > 0
      ? stops.find(x => x > track.scrollLeft + 1)
      : stops.findLast(x => x < track.scrollLeft - 1);
    if (target !== undefined) move(target);
  }

  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', update);
  const resize = new ResizeObserver(measure);
  resize.observe(track);
  resize.observe(track.firstElementChild);
  measure();

  track.parentElement.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!track.contains(event.target) && !controls.contains(event.target)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });

  // Touch and trackpad scrolling stay native. Capture the mouse only after
  // real movement so that ordinary clicks still follow the event links.
  track.addEventListener('dragstart', event => event.preventDefault());
  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = {id:event.pointerId, x:event.clientX, start:track.scrollLeft, active:false};
  });
  track.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !(event.buttons & 1)) return;
    const distance = drag.x - event.clientX;
    if (!drag.active) {
      if (Math.abs(distance) < 5) return;
      drag.active = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
    }
    track.scrollLeft = drag.start + distance;
  });
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const {active, start} = drag;
    drag = null;
    if (!active) return;
    const x = track.scrollLeft;
    const nearest = stops.reduce((a,b) => Math.abs(a-x) < Math.abs(b-x) ? a : b);
    track.classList.remove('is-dragging');
    if (Math.abs(x-start) > 40 && Math.abs(nearest-start) < 1) {
      step(Math.sign(x-start));
    } else {
      move(nearest);
    }
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    track.addEventListener(type, finish);
  }
})();
