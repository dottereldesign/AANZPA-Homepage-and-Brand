// Homepage 1 only. Crops belong to a particular image in a particular slot.
function createPhotoFraming({toolbar, sections, hero, names, activate, render, getLibrary}) {
  const key = "aanzpa.homepage1.framing.v1";
  const staging = ["localhost", "127.0.0.1"].includes(location.hostname);
  const endpoint = "/__aanzpa/framing";
  const original = {zoom: 100, x: 0, y: 0};
  const slots = sections.flatMap(section => section.artwork.map(({element}, index) => {
    const name = section.name + (section.artwork.length > 1 ? " · " + ["Left", "Centre", "Right"][index] : "");
    const frame = section === hero ? element.parentElement : element;
    return {section, index, name, frame, element};
  }));
  const slotFor = (section, i = section.target) => slots.find(slot => slot.section === section && slot.index === i);
  const imageId = ({section, index}) => section.images[index]?.file || names[section.choice];
  const cropId = slot => slot.name + "/" + imageId(slot);
  const label = ({section, index}) => section.images[index]?.label || names[section.choice];
  let crops = {
    "About · Centre/studio79/46.webp": {zoom: 170, x: -10.5, y: -14.5}
  };
  const cropFor = (section, i) => crops[cropId(slotFor(section, i))] || original;
  let current, drag, saved, timer, userEdited = false;
  let status = "Ready";
  let changed = false;

  function renderHero() {
    const {element} = slotFor(hero);
    const crop = cropFor(hero);
    element.style.transform = crop === original ? "" :
      "translate(" + crop.x + "%, " + crop.y + "%) scale(" + crop.zoom / 100 + ")";
  }

  // Include the current choices up front for handoff, plus other edited crops
  // so returning to a previous photo restores its own adjustments.
  function snapshot() {
    const choices = {};
    for (const slot of slots) {
      const {section, index, name} = slot;
      const image = section.images[index];
      const source = section === hero ? {choice: section.choice} : {photo: Number(image.number)};
      choices[name] = {...source, label: label(slot), file: image?.file, ...cropFor(section, index)};
    }
    return {
      version: 1, updatedAt: Date.now(), viewport: [innerWidth, innerHeight],
      slots: choices, crops, catalogueSize: studioPhotos.images.length
    };
  }

  function saveStatus(value) {
    status = value;
    indicator.textContent = value;
  }
  async function flush() {
    clearTimeout(timer);
    if (!changed) return;
    changed = false;
    saved = snapshot();
    const body = JSON.stringify(saved);
    let fallback = "Copy to keep";
    try {
      localStorage.setItem(key, body);
      fallback = "Saved in browser";
    } catch { /* Copy all is still available. */ }
    if (!staging) return saveStatus(fallback);
    const sending = saved;
    try {
      const response = await fetch(endpoint, {
        method: "POST", headers: {"Content-Type": "application/json"}, body,
        keepalive: body.length < 60000
      });
      if (sending === saved && !changed) saveStatus(response.status === 204 ? "Saved locally" : fallback);
    } catch {
      if (sending === saved && !changed) saveStatus(fallback);
    }
  }
  function save() {
    userEdited = true;
    changed = true;
    clearTimeout(timer);
    saveStatus("Saving…");
    timer = setTimeout(flush, 200);
  }
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });

  function restoreLibrary() {
    if (!saved || userEdited) return;
    const file = saved.slots.Hero.file;
    hero.images = file ? [getLibrary().find(item => item.file === file)] : [];
    render(hero);
  }
  function apply(data, message) {
    if (userEdited || data?.version !== 1 || !data.slots?.Hero || !data.crops) return;
    if (saved && saved.updatedAt >= data.updatedAt) return;
    saved = data;
    crops = data.crops;
    for (const {name, section, index} of slots) {
      const choice = data.slots[name];
      if (!choice) continue;
      if (section === hero) {
        if (names[choice.choice]) hero.choice = choice.choice;
      } else {
        const photo = studioPhotos.savedPhoto(section, index, choice.photo, data.catalogueSize);
        if (photo) section.images[index] = photo;
      }
    }
    restoreLibrary();
    for (const section of sections) if (section !== hero) render(section);
    saveStatus(message);
    if (current) activate(current.section);
  }
  async function restore() {
    try { apply(JSON.parse(localStorage.getItem(key)), "Saved in browser"); } catch {}
    if (!staging) return;
    try {
      const response = await fetch(endpoint, {cache: "no-store"});
      if (response.status !== 200) return;
      const data = await response.json();
      apply(data, "Saved locally");
      if (!userEdited && data.updatedAt === saved?.updatedAt) saveStatus("Saved locally");
    } catch { /* Static previews only use browser storage. */ }
  }

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "frame-toggle";
  toggle.setAttribute("aria-label", "Frame image");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "photo-framing");
  toggle.innerHTML = `
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14M10 14 21 3"/></svg>
    <span>Frame</span>`;
  const panel = document.createElement("div");
  panel.id = "photo-framing";
  panel.hidden = true;
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "Image framing");
  panel.innerHTML = `
    <div class="frame-top">
      <select aria-label="Image to frame"></select>
      <strong></strong>
      <button type="button" class="frame-done">Done</button>
    </div>
    <div class="frame-zoom">
      <button type="button" aria-label="Zoom out">−</button>
      <input type="range" aria-label="Image zoom" min="25" max="400" step="1">
      <button type="button" aria-label="Zoom in">+</button>
      <output></output>
    </div>
    <div class="frame-offsets"><span>Drag or Shift + arrows</span><span></span></div>
    <div class="frame-actions">
      <small role="status"></small>
      <button type="button" class="frame-reset" title="Restore the automatic framing of this image">Reset</button>
      <button type="button" class="frame-copy" title="Copy the current image and crop for every position">Copy all</button>
    </div>`;
  toolbar.append(toggle, panel);
  const picker = panel.querySelector("select");
  const zoom = panel.querySelector("input");
  const indicator = panel.querySelector("small");
  const position = panel.querySelector(".frame-offsets span:last-child");
  const copy = panel.querySelector(".frame-copy");
  const reset = panel.querySelector(".frame-reset");
  slots.forEach(slot => picker.add(new Option(slot.name)));
  const signed = n => (n > 0 ? "+" : "") + n + "%";
  function refresh() {
    if (!current) return;
    const {section, index} = current;
    const crop = cropFor(section, index);
    toggle.classList.toggle("framed", crop !== original);
    toggle.title = "Frame " + current.name + " · " + label(current) + " · " + crop.zoom + "%";
    if (panel.hidden) return;
    picker.value = current.name;
    panel.querySelector("strong").textContent = label(current);
    zoom.value = crop.zoom;
    zoom.setAttribute("aria-valuetext", crop.zoom + "%");
    panel.querySelector("output").textContent = crop.zoom + "%";
    position.textContent = "X " + signed(crop.x) + "   Y " + signed(crop.y);
    reset.disabled = crop === original;
  }

  function sync(section) {
    const slot = slotFor(section);
    if (!slot || (section === hero && !hero.images[0] && !hero.choice)) {
      close();
      current = null;
      toggle.hidden = true;
      return;
    }
    toggle.hidden = false;
    if (slot !== current) {
      drag = null;
      current?.frame.removeAttribute("data-framing");
      current = slot;
      if (!panel.hidden) current.frame.setAttribute("data-framing", "");
    }
    refresh();
    if (!panel.hidden) placePanel();
  }
  function placePanel() {
    if (panel.hidden) return;
    const rect = current.frame.getBoundingClientRect();
    // Dock above the footer or a low image instead of hiding the crop.
    panel.classList.toggle("dock-top", rect.top > innerHeight / 2);
  }
  function reveal() {
    const {frame, section} = current;
    const rect = frame.getBoundingClientRect();
    if (section === hero || rect.top < 0 || rect.bottom > innerHeight - toolbar.offsetHeight - 8) {
      frame.scrollIntoView({block: section === hero ? "start" : "center", behavior: "instant"});
    }
    placePanel();
  }
  function close() {
    if (panel.hidden) return;
    drag = null;
    panel.hidden = true;
    current.frame.removeAttribute("data-framing");
    toggle.setAttribute("aria-expanded", "false");
    flush();
  }
  toggle.addEventListener("click", () => {
    if (!panel.hidden) return close();
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    current.frame.setAttribute("data-framing", "");
    indicator.textContent = status;
    refresh();
    reveal();
  });
  panel.querySelector(".frame-done").addEventListener("click", () => {
    close();
    toggle.focus({preventScroll:true});
  });
  picker.addEventListener("change", () => {
    const {section, index} = slots[picker.selectedIndex];
    section.target = index;
    activate(section);
    reveal();
  });
  window.addEventListener("scroll", placePanel, {passive:true});
  window.addEventListener("resize", placePanel);

  function edit({zoom: amount, x, y}) {
    const {section, index, element} = current;
    const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
    amount = clamp(amount, 25, 400);
    // Keep some of the picture inside the frame, including at minimum zoom.
    const placed = studioPhotos.placement(element, {zoom:amount, x, y});
    const round = n => Math.round(n * 10) / 10;
    x = round(placed ? placed.dx : clamp(x, -amount / 2, amount / 2));
    y = round(placed ? placed.dy : clamp(y, -amount / 2, amount / 2));
    const id = cropId(current);
    if (amount === 100 && !x && !y) delete crops[id];
    else crops[id] = {zoom: amount, x, y};
    if (section === hero) renderHero();
    else studioPhotos.set(element, section.images[index], cropFor(section, index));
    refresh();
    save();
  }
  function adjust(value) {
    const crop = cropFor(current.section);
    const amount = Math.min(400, Math.max(25, value));
    const factor = amount / crop.zoom;
    edit({zoom: amount, x: crop.x * factor, y: crop.y * factor});
  }
  zoom.addEventListener("input", () => adjust(zoom.valueAsNumber));
  const [minus, plus] = panel.querySelectorAll(".frame-zoom button");
  minus.addEventListener("click", () => adjust(zoom.valueAsNumber - 5));
  plus.addEventListener("click", () => adjust(zoom.valueAsNumber + 5));
  reset.addEventListener("click", () => edit(original));

  // The drag surface lives on the actual frame. Never transform the layout
  // box or store page coordinates. About's three positions are independent.
  function dragTarget(event, allowOther = false) {
    if (panel.hidden || !current) return;
    const slot = slots.find(s => s.section === current.section && s.frame.contains(event.target));
    if (slot) return slot;
    const photo = allowOther && slots.find(s => s.section !== hero && s.frame.matches('[data-photo-state]') &&
      s.frame.contains(event.target) && !event.target.closest("a, button, summary, input"));
    if (photo) return photo;
    if (current.section === hero && hero.container.contains(event.target) &&
        !event.target.closest(".agenda-wrap")) return current;
  }
  document.addEventListener("pointerdown", event => {
    const slot = dragTarget(event, true);
    if (!slot || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    if (slot !== current) {
      slot.section.target = slot.index;
      activate(slot.section);
    }
    const {frame, section} = slot;
    toggle.focus({preventScroll: true});
    frame.setPointerCapture(event.pointerId);
    const {width, height} = frame.getBoundingClientRect();
    drag = {id: event.pointerId, startX: event.clientX, startY: event.clientY,
      width, height, crop: cropFor(section)};
  }, true);
  document.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    const {crop, startX, startY, width, height} = drag;
    edit({zoom: crop.zoom, x: crop.x + (event.clientX - startX) * 100 / width,
      y: crop.y + (event.clientY - startY) * 100 / height});
  });
  document.addEventListener("lostpointercapture", event => {
    if (event.pointerId === drag?.id) drag = null;
  });
  document.addEventListener("click", event => {
    if (!dragTarget(event)) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  document.addEventListener("keydown", event => {
    if (panel.hidden || event.defaultPrevented || event.target.closest(".hero-library, .page-switcher")) return;
    if (event.key === "Escape") {
      close();
      toggle.focus({preventScroll:true});
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || (!panel.contains(event.target) && event.target.closest("input, textarea, select, [contenteditable]"))) return;
    const direction = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[event.key];
    if (!direction || !event.shiftKey) return;
    event.preventDefault();
    const crop = cropFor(current.section);
    const step = 0.5;
    edit({...crop, x: crop.x + direction[0]*step, y: crop.y + direction[1]*step});
  });

  copy.addEventListener("click", async () => {
    flush();
    const data = snapshot();
    const lines = Object.entries(data.slots).map(([name, item]) =>
      name + " · " + item.label + (item.file ? " (" + item.file + ")" : "") +
      " · " + item.zoom + "% · X " + signed(item.x) + " · Y " + signed(item.y));
    const text = ["Homepage 1 · " + data.viewport.join(" × ") + " · Offsets from auto framing", ...lines].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copied ✓";
      setTimeout(() => { copy.textContent = "Copy all"; }, 1800);
    } catch {
      const link = document.createElement("a");
      link.download = "homepage-1-crops.txt";
      link.href = URL.createObjectURL(new Blob([text], {type: "text/plain"}));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
  });

  return {sync, cropFor, renderHero, save, restore, restoreLibrary, get open() { return !panel.hidden; }};
}
