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

  // Append in palette order. The original 79 paths and numbers are also
  // identifiers for saved choices and crops. Keep both stable.
  const palettes = {
    Sunset: [
      ["About to answer", [19,2,73,55]],
      ["A held beat", [34,6,82,72]],
      ["In their words", [29,15,67,54]],
      ["The ripple we leave", [25,23,75,70]],
      ["New inflection", [0,8,100,50]],
      ["Saying no to a shift", [3,1,95,31]],
      ["The pace of another", [10,34,90,89]],
      ["Making room to disagree", [8,10,94,46]],
      ["The unsent message", [7,12,94,62]],
      ["A quiet repair", [26,7,72,49]],
      ["Across the gap", [4,11,96,45]],
      ["Rehearsing the toast", [8,10,95,51]],
      ["The second attempt", [29,4,68,58]],
      ["Room at the table", [24,2,70,76]],
      ["A common rhythm", [20,6,79,66]],
      ["Hand on the gate", [32,33,73,74]],
      ["Before the weekend", [34,32,66,75]],
      ["Paths into town", [3,40,97,79]],
      ["Spoken cadence", [30,29,70,67]],
      ["Convergence", [25,23,73,70]],
    ],
    Forest: [
      ["An opening in the leaves", [26,7,67,49]],
      ["Life of the group", [5,20,96,68]],
      ["Considering the invitation", [0,14,100,58]],
      ["Growing into a role", [30,6,77,60]],
      ["Remembering the orchard", [26,7,82,53]],
      ["Back at the school gate", [13,1,85,29]],
      ["Setting down responsibility", [30,3,56,35]],
      ["A day at the workshop", [7,6,96,36]],
      ["A listening double", [30,1,81,30]],
      ["Who comes with me", [27,1,68,35]],
      ["Spanning the silence", [15,22,85,69]],
      ["Two seats forward", [29,5,67,40]],
      ["An old refrain", [38,13,63,59]],
      ["Pull up a sleeve", [25,21,61,61]],
      ["The invitation blooms", [24,1,76,55]],
      ["The spare key", [45,10,74,64]],
      ["After the rain", [9,23,97,67]],
      ["Learning together", [0,10,100,55]],
      ["Window across the garden", [30,26,68,73]],
      ["Land and connection", [23,21,74,75]],
    ],
    Arc: [
      ["The guide listens", [17,9,69,66]],
      ["Two possible answers", [28,25,74,69]],
      ["Learning by doing", [22,3,71,59]],
      ["Emotional weather", [18,8,81,70]],
      ["A change in direction", [21,17,85,58]],
      ["From your position", [13,1,84,34]],
      ["Marking out the scene", [0,0,100,53]],
      ["Speaking to an absence", [14,8,93,37]],
      ["When the hand remembers", [26,20,74,61]],
      ["A family decision", [21,2,81,47]],
      ["Reading the distance", [10,2,92,39]],
      ["A slower answer", [15,6,64,52]],
      ["Held between us", [4,7,95,56]],
      ["Turn the dial", [26,14,76,72]],
      ["A way in", [26,4,83,79]],
      ["Joining two halves", [20,23,66,71]],
      ["Evening gathering", [23,36,74,63]],
      ["Between shores", [0,35,100,79]],
      ["Listening in waves", [19,28,81,72]],
      ["A connected field", [26,19,76,81]],
    ],
    Pulse: [
      ["Permission to play", [24,15,74,70]],
      ["Different frequencies", [18,29,81,65]],
      ["The nod", [43,0,79,46]],
      ["Palm to palm", [23,5,77,69]],
      ["A new angle", [25,7,66,52]],
      ["Changing the pattern", [12,3,71,39]],
      ["Rehearsing the interview", [13,0,88,29]],
      ["The weight in my throat", [22,18,59,56]],
      ["How close is comfortable", [9,2,89,35]],
      ["Two timings", [21,9,81,47]],
      ["The echo after speaking", [38,13,58,49]],
      ["A place at lunch", [21,0,85,47]],
      ["Two worlds touch", [29,23,70,76]],
      ["A place in the weave", [27,18,76,78]],
      ["The empty speech bubble", [16,19,84,76]],
      ["Making the first move", [14,22,69,81]],
      ["Sociometry in motion", [3,26,98,64]],
      ["At the evening class", [13,20,88,58]],
      ["Low hum", [34,29,66,62]],
      ["Colour in motion", [24,15,77,76]],
    ],
    Blush: [
      ["A quiet yes", [30,3,70,47]],
      ["The thread of a story", [25,22,72,72]],
      ["Room to breathe", [26,5,63,42]],
      ["What I inherited", [9,5,97,81]],
      ["The moment of surprise", [24,13,68,58]],
      ["Making a call", [14,10,82,35]],
      ["Handing back the role", [47,0,77,24]],
      ["Breaking the news", [12,2,84,29]],
      ["What the body says", [19,24,72,69]],
      ["A question between friends", [26,12,72,51]],
      ["An unfinished sentence", [10,31,89,72]],
      ["Holding a memory", [34,38,68,70]],
      ["At the end of the day", [20,30,85,66]],
      ["A token of trust", [24,11,76,78]],
      ["The open seat", [31,5,72,83]],
      ["Reaching out", [31,20,70,58]],
      ["The communal table", [18,20,84,75]],
      ["From near and far", [17,25,81,58]],
      ["Early light", [23,17,75,71]],
      ["A new page", [28,30,72,77]],
    ],
    Portraits: [
      "Soft daylight", "Arc · Turquoise daylight", "Arc · Violet plaster",
      "Arc · Apricot sun", "Arc · Midnight window", "Arc · Mural"
    ].map(title => [title, [31, 9, 70, 61]]),
    Methods: [
      "Arc · Violet brush", "Arc · Tangerine brush", "Arc · Mint paper",
      "Arc · Violet paper", "Arc · White brush"
    ].map(title => [title, [25, 2, 95, 68]]),
  };
  const assets = new URL(".", document.currentScript.src);
  for (const [folder, entries] of Object.entries(palettes)) {
    entries.forEach(([title, box], index) => {
      const n = images.length + 1;
      const path = "studio-palettes/" + folder.toLowerCase() + "/" + String(index + 1).padStart(2, "0");
      images.push({
        box, number: String(n), label: "Photo " + n, title, folder, file: path + ".webp",
        url: new URL(path + ".webp", assets).href, thumb: new URL(path + "-thumb.webp", assets).href
      });
    });
  }

  // Share the transparent artwork, but give each background its own saved crop.
  const cutout = "studio-palettes/methods/06";
  for (const [title, background] of [["Transparent", "transparent"], ["Flat violet", "#8d5aa7"]]) {
    const number = String(images.length + 1);
    images.push({
      number, label: "Photo " + number, title: "Arc · " + title, folder: "Methods",
      box: [20, 1, 94, 65], background,
      file: cutout + ".webp" + (background === "transparent" ? "" : "#violet"),
      url: new URL(cutout + ".webp", assets).href,
      thumb: new URL(cutout + "-thumb.webp", assets).href
    });
  }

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
    if (image.background) {
      frame.classList.remove("studio-blend");
      frame.style.setProperty("--studio-photo", layer + " " + image.background);
      return;
    }
    const edges = [x, y, w-width-x, h-height-y].map(gap => gap > .1);
    const extend = edges.some(Boolean);
    const backing = extend ? (state.wash ||= wash(photo)) + ' center / cover' : '';
    // Feather only the exposed edges.
    const blend = extend;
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
  const aboutPortrait = 180;
  const methodsPoster = 192;
  function savedPhoto(section, index, number, catalogueSize) {
    // Earlier saves included the old default, even when only another slot
    // was edited. Keep Photo 100 available for deliberate later selections.
    if (section.name === "About" && index === 2 && number === 100 && !catalogueSize) {
      number = aboutPortrait;
    }
    return images[number - 1];
  }
  return {images, set, placement, aboutPortrait, methodsPoster, savedPhoto};
})();
