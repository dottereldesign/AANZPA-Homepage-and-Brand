// Safe subject bounds as percentages of each source (left, top, right, bottom).
// Keep the full span of heads in group portraits, even on the circular frames.
const studioPhotos = (() => {
  const bounds = [
    [48,4,97,98],[55,10,89,90],[56,7,94,92],[64,20,87,93],[43,10,95,88],
    [16,28,57,73],[35,19,63,53],[31,11,94,73],[63,0,94,46],[0,1,38,61],
    [32,0,100,48],[16,11,79,42],[47,0,72,39],[29,28,70,64],[0,0,88,50],
    [20,20,80,80],[14,0,82,39],[0,0,100,65],[0,0,93,64],[31,32,65,75],
    [39,0,100,54],[27,22,74,78],[53,0,98,44],[15,22,84,77],[3,0,88,68],
    [20,33,49,78],[60,12,86,40],[19,0,89,72],[0,0,100,71],[25,17,84,77],
    [52,19,96,74],[27,0,64,48],[0,0,100,66],[52,13,92,46],[57,0,100,66],
    [0,0,100,65],[11,0,93,34],[16,0,77,67],[0,0,100,74],[40,0,100,64],
    [40,0,100,53],[18,0,73,70],[43,0,100,38],[47,0,97,42],[44,0,100,48],
    [48,0,100,45],[52,0,93,68],[32,26,80,72],[18,6,73,66],[37,0,100,43],
    [0,8,100,62],[53,6,91,44],[32,7,76,39],[47,3,90,85],[45,5,96,52],
    [54,0,100,94],[54,0,100,55],[51,4,100,62],[48,0,98,73],[0,0,100,56],
    [56,8,98,40],[0,4,100,64],[45,16,97,71],[7,2,94,36],[35,16,83,67],
    [13,9,72,71],[15,32,85,71],[45,2,100,76],[11,0,87,72],[7,6,100,86],
    [16,0,89,73],[4,0,84,72],[20,25,78,74],[54,6,88,44],[44,0,100,41],
    [40,0,98,53],[53,0,99,57],[49,27,79,65],[0,0,94,48]
  ];
  const root = new URL('studio79/', document.currentScript.src);
  const images = bounds.map((box, index) => {
    const n = index + 1;
    return {box, number: String(n).padStart(2, '0'), label: 'Photo ' + n,
      folder: 'Photography', file: 'studio79/' + n + '.webp',
      url: new URL(n + '.webp', root).href, thumb: new URL(n + '-thumb.webp', root).href};
  });

  // For extreme aspect ratios fill only the unused edges with a soft colour wash.
  function wash(photo) {
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    ctx.filter = 'blur(6px)';
    ctx.drawImage(photo, -16, -16, 80, 64);
    try { return 'url("' + canvas.toDataURL() + '")'; }
    catch { return 'linear-gradient(#252525,#252525)'; }
  }

  const frames = new WeakMap();
  // Zoom a padded photo around its own centre. A full-bleed image zooms
  // around the frame centre. Keep a grip on the image across window resizes.
  function place(frame, rect, crop) {
    const factor = crop.zoom / 100;
    function axis(size, position, length, delta) {
      const origin = length < size ? position + length / 2 : size / 2;
      const start = origin + (position - origin) * factor;
      const span = length * factor;
      const edge = Math.min(size, span) * .25;
      const moved = Math.max(edge - span, Math.min(size - edge, start + delta * size / 100));
      return {position: moved, offset: (moved - start) * 100 / size};
    }
    const horizontal = axis(frame.clientWidth, rect.x, rect.width, crop.x);
    const vertical = axis(frame.clientHeight, rect.y, rect.height, crop.y);
    return {
      width: rect.width * factor, height: rect.height * factor,
      x: horizontal.position, y: vertical.position,
      dx: horizontal.offset, dy: vertical.offset
    };
  }
  function placement(frame, crop) {
    const rect = frames.get(frame)?.auto;
    return rect && place(frame, rect, crop);
  }
  function resize(frame) {
    const state = frames.get(frame);
    if (!state?.photo.naturalWidth) return;
    const {photo, image} = state;
    const w = frame.clientWidth, h = frame.clientHeight;
    if (!w || !h) return;
    const [left, top, right, bottom] = image.box.map(v => v / 100);
    const iw = photo.naturalWidth, ih = photo.naturalHeight;
    const bw = (right - left) * iw, bh = (bottom - top) * ih;
    const rounded = frame.matches('.round,.capsule,.j-art');
    // A rectangle fits inside a stadium when its far corners fit the end caps.
    // Prefer a full bleed crop. Reduce zoom only if the corners of the
    // protected area fall outside the frame, then centre any needed padding.
    function crop(scale, fill) {
      const width = iw * scale, height = ih * scale;
      function offset(size, length, centre) {
        const ideal = size / 2 - centre * length;
        return fill ? Math.min(0, Math.max(size - length, ideal)) : ideal;
      }
      const x = offset(w, width, (left + right) / 2);
      const y = offset(h, height, (top + bottom) / 2);
      const dx = Math.max(w/2 - x - left*width, x + right*width - w/2);
      const dy = Math.max(h/2 - y - top*height, y + bottom*height - h/2);
      const fits = rounded
        ? Math.hypot(Math.max(0, dx - (w-h)/2), dy) <= h/2 + .01
        : dx <= w/2 + .01 && dy <= h/2 + .01;
      return {width, height, x, y, fits};
    }
    let scale = Math.max(w / iw, h / ih);
    let rect = crop(scale, true);
    if (!rect.fits) {
      let low = 0;
      scale = Math.min(scale, w / bw, h / bh);
      for (let i = 0; i < 14; i++) {
        const mid = (low + scale) / 2;
        if (crop(mid, false).fits) low = mid;
        else scale = mid;
      }
      rect = crop(low, false);
      // Shift towards full bleed as far as the protected area permits.
      const aligned = crop(low, true);
      if (aligned.fits) rect = aligned;
    }
    // Keep the automatic composition at 100%. Manual offsets are percentages
    // of the fixed frame so they also work when the viewport changes.
    state.auto = rect;
    const {width, height, x, y} = place(frame, rect, state.crop);
    const layer = 'url("' + image.url + '") ' + x + 'px ' + y + 'px / ' + width + 'px ' + height + 'px no-repeat';
    const edges = [x, y, w-width-x, h-height-y].map(gap => gap > .1);
    const extend = edges.some(Boolean);
    const backing = extend ? (state.wash ||= wash(photo)) + ' center / cover' : '';
    // Feather the photograph only along exposed edges. Keep the navigation
    // overlay and the footer's existing text clip on their own background.
    const blend = extend && !frame.matches('.site-header,.giant');
    frame.classList.toggle('studio-blend', blend);
    if (blend) {
      const [l,t,r,b] = edges;
      const fade = Math.min(width, height) * .06;
      const mask = (axis, start, end) =>
        'linear-gradient(to ' + axis + ', transparent ' + start + 'px, black ' +
        (start + fade) + 'px, black ' + (end - fade) + 'px, transparent ' + end + 'px)';
      frame.style.setProperty('--studio-layer', layer);
      frame.style.setProperty('--studio-mask', mask('right', l ? x : -fade, r ? x+width : w+fade)
        + ', ' + mask('bottom', t ? y : -fade, b ? y+height : h+fade));
    }
    frame.style.setProperty('--studio-photo', blend ? backing : layer + (extend ? ', ' + backing : ''));
  }
  const observer = new ResizeObserver(entries => entries.forEach(({target}) => resize(target)));
  function set(frame, image, crop) {
    const previous = frames.get(frame);
    if (previous?.image === image && frame.dataset.photoState !== "failed") {
      if (previous.crop !== crop) {
        previous.crop = crop;
        resize(frame);
      }
      return;
    }
    // Cancel superseded downloads when the arrow is held down.
    previous?.cancel();
    const state = {image, crop};
    frames.set(frame, state);
    observer.observe(frame);
    function mark(value) {
      frame.dataset.photoState = value;
      frame.dispatchEvent(new Event("studio-photo-state", {bubbles: true}));
    }
    function load(retry) {
      const photo = new Image();
      state.photo = photo;
      const timer = setTimeout(failed, 6000);
      function detach() {
        clearTimeout(timer);
        photo.onload = photo.onerror = null;
      }
      state.cancel = () => {
        detach();
        if (!photo.complete) photo.removeAttribute("src");
      };
      function failed() {
        state.cancel();
        if (retry) load(false);
        else mark("failed");
      }
      photo.onload = () => {
        detach();
        resize(frame);
        mark("ready");
      };
      photo.onerror = failed;
      photo.src = image.url;
    }
    load(true);
    mark("loading");
  }
  window.addEventListener("online", () => {
    for (const frame of document.querySelectorAll('[data-photo-state="failed"]')) {
      const {image, crop} = frames.get(frame);
      set(frame, image, crop);
    }
  });
  return {images, set, placement};
})();
