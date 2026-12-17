const root = new URL("../local-heroes/", import.meta.url);

export async function loadImages() {
  const response = await fetch(new URL("index.json", root), {cache: "no-store"});
  if (!response.ok) return [];
  const catalogue = await response.json();
  return catalogue.map(({file, id}, i) => {
    const name = file.split("/").pop().replace(/\.[^.]+$/, "");
    const title = name.replace(/^\d{3}-/, "").replace(/[-_]/g, " ") || name;
    return {
      file,
      folder: file.includes("/") ? file.split("/")[0] : "Main folder",
      label: title[0].toUpperCase() + title.slice(1),
      number: String(i + 1).padStart(3, "0"),
      thumb: new URL(id + "-thumb.webp", root).href,
      url: new URL(id + ".webp", root).href
    };
  });
}

function frameLabel({element}, index) {
  if (element.matches(".backdrop")) return "Main image";
  if (element.closest(".shape-strip")) return ["Left circle", "Centre image", "Right circle"][index];
  if (element.closest(".avatars")) return "Portrait " + index;
  if (element.closest(".photo-caption")) return "Caption portrait";
  if (element.matches(".mini-square")) return "Training thumbnail";
  if (element.matches(".small-portrait")) return "Right portrait";
  if (element.closest(".print")) return index ? "Right print" : "Left print";
  if (element.closest(".editorial-grid")) return index ? "Right portrait" : "Left portrait";
  const card = element.closest("article");
  if (card) {
    const title = card.querySelector("h3").textContent.trim();
    if (card.closest(".path-grid")) return title;
    const n = [...card.parentElement.querySelectorAll("article")].indexOf(card) + 1;
    return n + " · " + (element.matches(".event-avatar") ? "Portrait" : "Cover") + " · " + title;
  }
  return "Image " + (index + 1);
}

export function mountLibrary(toolbar, getImages, getSection, currentImage, apply, usesStudio) {
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = new URL("hero-library.css", import.meta.url).href;
  document.head.append(stylesheet);
  const open = document.createElement("button");
  open.type = "button";
  open.className = "library-toggle";
  open.title = "AANZPA - Photos and Illustrations";
  open.setAttribute("aria-label", "Photo library");
  open.setAttribute("aria-haspopup", "dialog");
  open.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9" r="1.5"/>
    <path d="m3.5 17 4.5-4 3 3 5-5 5 5"/></svg><span>Photo library</span>`;
  toolbar.append(open);

  const dialog = document.createElement("dialog");
  dialog.className = "hero-library";
  dialog.setAttribute("aria-labelledby", "library-heading");
  dialog.innerHTML = `
    <div class="library-panel">
      <div class="library-top">
        <div>
          <h2 id="library-heading">Photos and illustrations</h2>
          <p class="library-context"></p>
        </div>
        <button type="button" class="library-close" aria-label="Close library">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>
        </button>
      </div>
      <div class="library-tools">
        <select aria-label="Choose image position"></select>
        <select aria-label="Filter by folder"><option value="">All folders</option></select>
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>
          <input type="search" aria-label="Search images" placeholder="Search by name or number" autocomplete="off">
        </label>
      </div>
      <div class="library-grid" aria-label="Desktop images"></div>
      <p class="library-empty" hidden>No matches. Try a different name or number.</p>
      <div class="library-bottom">
        <span role="status"></span>
        <button type="button" class="library-reset">Remove image</button>
      </div>
    </div>`;
  document.body.append(dialog);
  const grid = dialog.querySelector(".library-grid");
  const search = dialog.querySelector("input");
  const [position, folder] = dialog.querySelectorAll("select");
  let images, tiles;
  const reset = dialog.querySelector(".library-reset");
  const status = dialog.querySelector('[role="status"]');
  const empty = dialog.querySelector(".library-empty");
  let scope;
  let target;

  function pick(item) {
    dialog.close();
    apply(scope, target, item);
  }
  function populate(list) {
    if (images === list) return;
    images = list;
    grid.replaceChildren();
    folder.length = 1;
    folder.value = "";
    for (const group of new Set(images.map(image => image.folder))) {
      const name = group === "hero" ? "Hero" : group;
      const count = images.filter(image => image.folder === group).length;
      folder.add(new Option(name + " (" + count + ")", group));
    }
    folder.hidden = folder.options.length <= 2;
    tiles = images.map(image => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.title = image.title ? image.folder + " · " + image.title : image.file.split("/").pop();
      const photo = new Image();
      photo.alt = "";
      photo.loading = "lazy";
      photo.src = image.thumb;
      if (image.background) photo.style.backgroundColor = image.background;
      const number = document.createElement("span");
      number.textContent = image.number;
      const name = document.createElement("span");
      name.textContent = image.title || image.label;
      tile.append(photo, number, name);
      tile.addEventListener("click", () => pick(image));
      grid.append(tile);
      return tile;
    });
  }

  function filter() {
    const words = search.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    tiles.forEach((tile, i) => {
      const image = images[i];
      const text = [image.number, image.label, image.title, image.folder, image.file].join(" ").toLowerCase();
      tile.hidden = (folder.value && folder.value !== image.folder) ||
        !words.every(word => text.includes(word));
      if (!tile.hidden) count++;
    });
    status.textContent = count + (count === 1 ? " image" : " images");
    empty.hidden = count !== 0;
    grid.hidden = count === 0;
    grid.scrollTop = 0;
  }

  function showTarget() {
    target = Number(position.value) || 0;
    const current = scope.artwork ? scope.images[target] : currentImage(scope);
    if (current && current.folder !== folder.value) folder.value = "";
    reset.hidden = usesStudio(scope) || !current;
    tiles.forEach((tile, i) => tile.setAttribute("aria-pressed", String(images[i] === current)));
    filter();
    const selected = tiles[images.indexOf(current)];
    if (selected && !selected.hidden) selected.scrollIntoView({block: "center"});
  }

  open.addEventListener("click", () => {
    scope = getSection();
    populate(getImages(scope));
    dialog.querySelector("h2").textContent = usesStudio(scope) ? "AANZPA image library" : "Photos and illustrations";
    folder.options[0].text = usesStudio(scope) ? "All images (" + images.length + ")" : "All folders";
    dialog.querySelector(".library-context").textContent = scope.artwork
      ? document.title + "  /  " + scope.name
      : document.title + (usesStudio(scope) ? "  /  All images except the hero" : "  /  First image in each section");
    position.replaceChildren();
    position.hidden = !scope.artwork || scope.artwork.length < 2;
    if (!position.hidden) {
      scope.artwork.forEach((frame, i) => position.add(new Option(frameLabel(frame, i), i)));
      position.value = scope.target;
    }
    search.value = "";
    dialog.showModal();
    showTarget();
  });
  dialog.querySelector(".library-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  reset.addEventListener("click", () => pick(null));
  position.addEventListener("change", showTarget);
  folder.addEventListener("change", filter);
  search.addEventListener("input", filter);
  search.addEventListener("keydown", e => {
    if (e.key === "Enter") tiles.find(tile => !tile.hidden)?.click();
  });
  grid.addEventListener("keydown", e => {
    const offset = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1}[e.key];
    if (!offset) return;
    e.preventDefault();
    const visible = tiles.filter(tile => !tile.hidden);
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const vertical = e.key === "ArrowUp" || e.key === "ArrowDown";
    visible[visible.indexOf(e.target) + offset * (vertical ? columns : 1)]?.focus();
  });
}
