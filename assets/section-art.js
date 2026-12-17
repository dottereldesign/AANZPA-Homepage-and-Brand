// Each slot keeps the three original studies and names the matching image
// (or ordered set of images) in each of the new collections.
(() => {
  const sharedCollections = {
    daylight: "Daylight", gouache: "Gouache", clay: "Clay", noir: "Noir",
    paper: "Cutouts", coast: "Coast", etching: "Etching", neon: "Neon",
    mosaic: "Mosaic", dream: "Dream"
  };
  const first = [
    ["Hero", ".v1-hero", {
      ".backdrop": ["stage", "threshold", "threads", "stage"]
    }],
    ["What’s on", ".agenda", {".agenda-photo": []}],
    ["About", ".v1-about", {".shape-strip .photo": []}],
    ["Methods", ".v1-methods", {".method-image": []}],
    ["Join AANZPA", "#join", {".j-art": []}]
  ];

  const second = [
    ["Header", ".site-header", {
      self: ["window", "encounter", "wave", "rhythm"]
    }],
    ["Hero", ".v2-hero", {
      ".backdrop": ["listen", "double", "prism", "soliloquy"],
      ".avatars .photo": [
        ["warmup", "gesture", "walk", "shadows"],
        ["seed", "listening", "rehearsal", "swap"],
        ["loop", "orbit", "echo", "rings"],
        ["practice", "conversation", "protagonist", "community"]
      ]
    }],
    ["About", ".v2-about", {
      ".kicker": ["light", "hands", "threads", "association"]
    }],
    ["Pathways", ".v2-paths", {
      ".path-grid article > span": [
        ["training", "alpine", "journal"],
        ["steps", "regions", "books"],
        ["sculpture", "map", "mask"],
        ["learning", "horizon", "pigment"]
      ]
    }],
    ["Questions", ".faq", {
      ".faq-intro": ["hall", "dialogue", "ripple", "welcome"]
    }],
    ["Events", ".v2-events", {
      ".tile-image": [
        ["circle", "bluehour"],
        ["company", "opening"],
        ["orbit", "refraction"],
        ["open-night", "regional"]
      ],
      ".event-avatar": [
        ["chairs", "scene", "gathering", "alpine", "warmup"],
        ["parade", "listening", "meeting", "regions", "seed"],
        ["loop", "sculpture", "prism", "map", "rings"],
        ["prop", "frieze", "stage", "calendar", "canopy"]
      ]
    }],
    ["Join us", ".join-band", {
      ".print .photo": [
        ["gesture", "walk"],
        ["players", "listening"],
        ["echo", "sculpture"],
        ["member", "belonging"]
      ]
    }],
    ["Footer", "footer", {
      self: ["shadows", "conversations", "refraction", "archive"]
    }]
  ];

  const third = [
    ["Header", ".site-header", {
      self: ["window", "parade", "ripple", "canopy"]
    }],
    ["Hero", ".v3-hero", {
      ".backdrop": ["gesture", "players", "echo", "protagonist"],
      ".photo-caption .round": ["warmup", "listening", "loop", "member"],
      ".mini-square": ["journal", "books", "sculpture", "archive"],
      ".small-portrait": ["chairs", "opening", "mask", "open-night"]
    }],
    ["About", ".v3-about", {
      ".editorial-grid .photo": [
        ["walk", "training"],
        ["swap", "company"],
        ["wave", "refraction"],
        ["belonging", "practice"]
      ]
    }],
    ["Questions", ".faq", {
      ".faq-intro": ["listen", "seed", "rings", "prop"]
    }],
    ["Events", ".v3-events", {
      ".event-rail article": [
        ["gathering", "bluehour", "scene", "alpine", "circle", "light", "stage", "hall"],
        ["together", "meeting", "threshold", "regions", "double", "dialogue", "hands", "encounter"],
        ["orbit", "threads", "prism", "map", "wave", "loop", "sculpture", "refraction"],
        ["community", "calendar", "learning", "regional", "welcome", "stage", "association", "soliloquy"]
      ]
    }],
    ["Footer", "footer", {
      self: ["alpine", "conversations", "orbit", "horizon"]
    }]
  ];

  const layouts = {wordmark: first, directory: second, garden: third};
  const original = ["Default", "Photo", "Illustration", "Abstract"];
  const layoutKey = Object.keys(layouts).find(key => document.body.classList.contains(key));
  const layout = layouts[layoutKey];
  const illustrations = {home: "At home", workday: "At work", friends: "Friends"};
  const workshop = {
    voice: "Speaking up", distance: "Distance", listen: "Listening", loss: "After loss",
    support: "Support", return: "Returning", roles: "Role swap", limits: "Boundaries",
    repair: "Apology", trust: "Trust"
  };
  const metaphors = {between: "Between us", crossing: "Crossing", mirror: "Reflection"};
  const collections = layout === first
    ? {...sharedCollections, ...illustrations, ...workshop, ...metaphors}
    : sharedCollections;
  const names = [...original, ...Object.values(collections)];
  const folders = Object.keys(collections);
  const folderFor = choice => folders[choice - original.length];
  const isWorkshop = choice => Object.hasOwn(workshop, folderFor(choice));
  const isMetaphor = choice => Object.hasOwn(metaphors, folderFor(choice));
  const legacyKey = "aanzpa-images:" + location.pathname;
  const storageKey = layout === first ? legacyKey + ":photos" : legacyKey;
  const scriptRoot = new URL("studies/", document.currentScript.src);
  const sections = layout.map(([name, selector, slots]) => {
    const container = document.querySelector(selector);
    const artwork = [];
    for (const [target, choices] of Object.entries(slots)) {
      const elements = target === "self" ? [container] : container.querySelectorAll(target);
      elements.forEach((element, i) => {
        const files = choices.map(choice => Array.isArray(choice) ? choice[i] : choice);
        const slot = files.pop();
        const thumb = element.matches(".avatars .photo, .event-avatar, .photo-caption .round, .mini-square");
        artwork.push({element, files, slot, thumb});
      });
    }
    return {name, container, artwork, choice: 0, images: [], target: 0};
  });

  // Only the three companion illustration sets share the original Illustration hero.
  const hero = sections.find(section => section.container.matches(".hero"));
  const allChoices = names.map((_, i) => i);
  // Keep the previous choice IDs stable for saved framing. The first homepage
  // cycles the original illustration and the new photographs as one set.
  const illustration = original.indexOf("Illustration");
  const earlier = allChoices.filter(i => !Object.hasOwn(illustrations, folderFor(i)));
  const films = ["Dusk", "Listener", "Encounter", "In focus", "Exchange",
    "Gesture", "Mirror", "Silver", "Chairs", "Turning"];
  const filmChoices = layout === first ? [illustration, ...films.map((_, i) => names.length + i)] : [];
  if (layout === first) names.push(...films);
  const otherHeroes = earlier.filter(id => !filmChoices.includes(id));
  const heroChoices = [...filmChoices, ...otherHeroes];
  const choicesFor = section => section === hero ? heroChoices : allChoices;
  const pageChoice = (section, choice) =>
    section === hero && !heroChoices.includes(choice) ? illustration : choice;

  const usesStudio = section => layout === first && section !== hero;
  const studioSections = sections.filter(usesStudio);
  const studioKey = storageKey + ":studio";
  const toolbar = document.createElement("aside");
  toolbar.className = "art-picker";
  toolbar.setAttribute("aria-label", "Section imagery");
  toolbar.innerHTML = `
    <label class="art-section">
      <select aria-label="Choose section"></select>
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg>
    </label>
    <div class="art-options">
      <button type="button" aria-label="Previous image option" aria-keyshortcuts="ArrowLeft" title="Previous image (←)">
        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M17 10H3m6-6-6 6 6 6"/></svg>
      </button>
      <div class="art-section art-style">
        <select aria-label="Choose image style"></select>
        <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg>
        <output aria-live="polite"></output>
      </div>
      <button type="button" aria-label="Next image option" aria-keyshortcuts="ArrowRight" title="Next image (→)">
        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>
      </button>
    </div>`;
  const [select, style] = toolbar.querySelectorAll("select");
  const status = toolbar.querySelector("output");
  const [previous, next] = toolbar.querySelectorAll("button");
  for (const section of sections) select.add(new Option(section.name));
  const page = {name: layout === first ? "All except hero" : "Whole page"};
  select.add(new Option(page.name));
  const custom = new Option("Desktop", "desktop");
  custom.disabled = true;
  custom.hidden = true;
  const mixed = new Option("Mixed", "");
  mixed.disabled = true;
  mixed.hidden = true;
  document.body.append(toolbar);
  if (layout === first) {
    // The wordmark has its own controls and no photo to frame.
    const footerTools = document.querySelector('.wordmark-options');
    if (footerTools) new IntersectionObserver(([entry]) => {
      toolbar.classList.toggle('at-wordmark', entry.isIntersecting);
    }).observe(footerTools);
  }

  let active = hero;
  let scrollPosition = scrollY;
  let library = [];
  const framing = layout === first ? createPhotoFraming({
    toolbar, sections, hero, names, activate, render, getLibrary: () => library
  }) : null;
  function currentImage(section) {
    if (section !== page) return section.images[section.target];
    if (usesStudio(section)) {
      const image = studioSections[0].images[0];
      return studioSections.every(s => s.images.every(item => item === image)) ? image : null;
    }
    const image = sections[0].images[0];
    return sections.every(s => s.images[0] === image) ? image : null;
  }

  function updatePhotoStatus() {
    if (!usesStudio(active)) return;
    const image = currentImage(active);
    const frames = active === page
      ? studioSections.flatMap(s => s.artwork)
      : [active.artwork[active.target]];
    const failed = frames.some(({element}) => element.dataset.photoState === "failed");
    const pending = frames.some(({element}) => element.dataset.photoState === "loading");
    const slot = active.artwork?.length > 1 ? ["Left", "Centre", "Right"][active.target] + " · " : "";
    const number = image ? Number(image.number) + "/" + studioPhotos.images.length : "Multiple";
    status.value = failed ? "Load failed" : pending ? "Loading " + number : slot + number;
    status.setAttribute("aria-label", active.name + ", " + status.value);
  }
  document.addEventListener("studio-photo-state", updatePhotoStatus);

  function activate(section) {
    active = section;
    framing?.sync(section);
    toolbar.classList.toggle("studio-active", usesStudio(section));
    select.value = section.name;
    if (usesStudio(section)) {
      if (style.dataset.source !== "studio") {
        style.dataset.source = "studio";
        style.replaceChildren(mixed);
        let group;
        studioPhotos.images.forEach((item, i) => {
          if (group?.label !== item.folder) {
            group = document.createElement("optgroup");
            group.label = item.folder;
            style.append(group);
          }
          group.append(new Option(item.label, i));
        });
      }
      const image = currentImage(section);
      style.value = image ? studioPhotos.images.indexOf(image) : "";
      style.title = image?.title ? [image.label, image.folder, image.title].join(" · ") : image?.label || "Mixed";
      updatePhotoStatus();
      return;
    }
    delete style.dataset.source;
    const choices = choicesFor(section);
    if (style.length !== choices.length + 2) {
      const series = document.createElement("optgroup");
      series.label = "Hero backgrounds";
      const archive = document.createElement("optgroup");
      archive.label = "Earlier options";
      const photos = document.createElement("optgroup");
      photos.label = "Workshop photos";
      const symbols = document.createElement("optgroup");
      symbols.label = "Encounter metaphors";
      style.replaceChildren();
      for (const i of choices) {
        const group = filmChoices.includes(i) ? series : isMetaphor(i) ? symbols :
          isWorkshop(i) ? photos : filmChoices.length ? archive : style;
        group.append(new Option(names[i], i));
      }
      if (series.childElementCount) style.append(series, archive);
      if (photos.childElementCount) style.append(photos);
      if (symbols.childElementCount) style.append(symbols);
      style.append(custom, mixed);
    }
    if (section === page) {
      const first = sections[0].choice;
      page.choice = sections.every(s => !s.images.some(Boolean) && s.choice === pageChoice(s, first)) ? first : null;
    }
    const image = currentImage(section);
    style.title = image ? image.file : "";
    if (image) {
      style.value = "desktop";
      status.value = (library.indexOf(image) + 1) + " / " + library.length;
      status.setAttribute("aria-label", section.name + ", " + image.label);
      return;
    }
    style.value = section.choice ?? "";
    const sequence = section === hero ? heroSequence() : choices;
    status.value = section.choice === null ? "Multiple" : (sequence.indexOf(section.choice) + 1) + " / " + sequence.length;
    status.setAttribute("aria-label", section.name + ", " + (names[section.choice] ?? "Mixed"));
  }

  function heroSequence() {
    return filmChoices.includes(hero.choice) ? filmChoices : otherHeroes;
  }

  function render(section) {
    if (usesStudio(section)) {
      section.container.dataset.study = "studio";
      section.artwork.forEach(({element}, i) =>
        studioPhotos.set(element, section.images[i], framing.cropFor(section, i)));
      return;
    }
    framing?.renderHero();
    // Multi-image layouts need a base style while individual frames are replaced.
    const choice = section.choice || (section.images.some(Boolean) ? 1 : 0);
    const main = section.images[0];
    const film = section === hero && !main ? filmChoices.indexOf(choice) : -1;
    if (film > 0) section.container.dataset.film = film;
    else delete section.container.dataset.film;
    if (choice) section.container.dataset.study = main ? "desktop" : String(choice);
    else delete section.container.dataset.study;
    const folder = folderFor(choice);
    section.container.toggleAttribute("data-workshop", !main && isWorkshop(choice));
    section.container.toggleAttribute("data-metaphor", !main && isMetaphor(choice));
    if (folder && !main) section.container.dataset.collection = folder;
    else delete section.container.dataset.collection;
    for (const [index, {element, files, slot, thumb}] of section.artwork.entries()) {
      const image = section.images[index];
      if (image) {
        element.style.setProperty("--artwork", 'url("' + (thumb ? image.thumb : image.url) + '")');
      } else if (film > 0) {
        const url = new URL("../hero-film/" + String(film).padStart(2, "0") + ".webp", scriptRoot);
        element.style.setProperty("--artwork", 'url("' + url.href + '")');
      } else if (choice) {
        const path = folder ? folder + "/" + (thumb ? "small/" : "") + slot : files[choice - 1];
        const url = new URL(path + ".webp", scriptRoot);
        element.style.setProperty("--artwork", 'url("' + url.href + '")');
      } else {
        element.style.removeProperty("--artwork");
      }
    }
  }

  function cycle(delta) {
    if (usesStudio(active)) {
      const photos = studioPhotos.images;
      const start = photos.indexOf(currentImage(active));
      const index = (start < 0 && delta < 0 ? -1 : start + delta);
      chooseImage(active, active.target ?? 0, photos[(index + photos.length) % photos.length]);
      return;
    }
    // On Homepage 1 the local library takes over only after choosing a file.
    if (library.length && (layout !== first || currentImage(active))) {
      const image = currentImage(active);
      const start = image ? library.indexOf(image) : (delta > 0 ? -1 : 0);
      const index = (start + library.length + delta) % library.length;
      chooseImage(active, active.target ?? 0, library[index]);
      return;
    }
    const choices = active === hero ? heroSequence() : choicesFor(active);
    const index = choices.indexOf(active.choice ?? 0);
    choose(choices[(index + choices.length + delta) % choices.length]);
  }

  function choose(choice) {
    for (const section of active === page ? sections : [active]) {
      section.images = [];
      section.target = 0;
      section.choice = pageChoice(section, choice);
      render(section);
    }
    save();
  }

  function chooseImage(scope, target, image) {
    const group = usesStudio(scope) ? studioSections : sections;
    for (const section of scope === page ? group : [scope]) {
      if (scope === page && usesStudio(scope)) {
        section.images.fill(image);
        render(section);
        continue;
      }
      section.images[target] = image;
      section.target = image ? target : Math.max(0, section.images.findIndex(Boolean));
      render(section);
    }
    if (scope !== page) {
      active = scope;
      const frame = scope.artwork[target].element;
      const rect = frame.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight || rect.left < 0 || rect.right > innerWidth) {
        frame.scrollIntoView({block: "nearest", inline: "center", behavior: "instant"});
      }
    }
    save();
  }

  function save() {
    activate(active);
    framing?.save();
    scrollPosition = scrollY;
    try {
      if (layout === first) {
        sessionStorage.setItem(studioKey, JSON.stringify(studioSections.map(s => ({
          target: s.target, ids: s.images.map(image => Number(image.number)), catalogueSize: studioPhotos.images.length
        }))));
      }
      sessionStorage.setItem(storageKey, JSON.stringify(sections.map(section => section.choice)));
      if (library.length) {
        const frames = sections.map(s => usesStudio(s) ? null : ({target: s.target, files: s.images.map(image => image?.file)}));
        sessionStorage.setItem(storageKey + ":desktop", JSON.stringify(frames));
      }
    } catch { /* The controls still work if browser storage is disabled. */ }
  }

  function savedSections(key) {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (layout !== first || saved) return saved;
    // Earlier Homepage 1 sessions included a header before the hero.
    // Studio photos are saved separately in the same section order.
    if (key === studioKey) return JSON.parse(sessionStorage.getItem(legacyKey + ":studio79"))?.slice(1);
    const oldKey = key === storageKey ? legacyKey : legacyKey + ":desktop";
    return JSON.parse(sessionStorage.getItem(oldKey))?.slice(1);
  }

  // Start the first concept on Illustration while respecting saved picker choices.
  if (layout === first) {
    const defaults = [[4], [4, 46, studioPhotos.aboutPortrait], [studioPhotos.methodsPoster], [14]];
    let stored;
    try { stored = savedSections(studioKey); } catch {}
    studioSections.forEach((section, i) => {
      const saved = stored?.[i];
      section.images = defaults[i].map((id, j) =>
        studioPhotos.savedPhoto(section, j, saved?.ids?.[j], saved?.catalogueSize) || studioPhotos.images[id - 1]);
      const initialTarget = section.name === "About" ? 2 : 0;
      section.target = saved?.catalogueSize && section.images[saved.target] ? saved.target : initialTarget;
      render(section);
    });
    hero.choice = illustration;
    render(hero);
  }
  try {
    const saved = savedSections(storageKey);
    if (Array.isArray(saved)) sections.forEach((section, i) => {
      if (usesStudio(section)) return;
      const choice = saved[i];
      if (choicesFor(section).includes(choice)) {
        section.choice = choice;
        render(section);
      }
    });
  } catch { /* Start with the original page when stored choices are unavailable. */ }

  // The desktop catalogue is optional and is never requested on a hosted site.
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (local || layout === first) {
    import("./hero-library.js").then(async ({loadImages, mountLibrary}) => {
      if (local) library = await loadImages().catch(() => []);
      if (!library.length && layout !== first) return;
      try {
        const saved = savedSections(storageKey + ":desktop");
        sections.forEach((section, i) => {
          if (usesStudio(section)) return;
          const entry = saved?.[i];
          if (!entry || !Array.isArray(entry.files)) return;
          section.images = section.artwork.map((_, j) => library.find(item => item.file === entry.files[j]));
          section.target = section.images[entry.target] ? entry.target : Math.max(0, section.images.findIndex(Boolean));
          render(section);
        });
      } catch { /* Desktop images can still be chosen without storage. */ }
      framing?.restoreLibrary();
      mountLibrary(toolbar, scope => usesStudio(scope) ? studioPhotos.images : library,
        () => active, currentImage, chooseImage, usesStudio);
      toolbar.classList.toggle("no-hero-library", !library.length);
      previous.title = "Previous photo or illustration (←)";
      next.title = "Next photo or illustration (→)";
      activate(active);
    }).catch(error => console.warn("Desktop images unavailable", error));
  }

  previous.addEventListener("click", () => cycle(-1));
  next.addEventListener("click", () => cycle(1));
  style.addEventListener("change", () => {
    if (usesStudio(active)) chooseImage(active, active.target ?? 0, studioPhotos.images[Number(style.value)]);
    else choose(Number(style.value));
  });
  select.addEventListener("change", () => {
    activate(sections[select.selectedIndex] ?? page);
    active.container?.scrollIntoView({block:"center", behavior:"instant"});
    scrollPosition = scrollY;
    next.focus({preventScroll:true});
  });

  // Keep an explicit selection until the next scroll, including the calendar
  // nested inside the first hero.
  function followScroll() {
    if (active === page || framing?.open) return;
    if (scrollY <= 1) return activate(hero);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      return activate(sections.at(-1));
    }
    const middle = innerHeight * .48;
    const visible = sections.findLast(({container}) => {
      const rect = container.getBoundingClientRect();
      return rect.top <= middle && rect.bottom > middle;
    });
    if (visible) activate(visible);
  }
  window.addEventListener("scroll", () => {
    if (scrollY === scrollPosition) return;
    scrollPosition = scrollY;
    followScroll();
  }, {passive:true});
  // A tap chooses the card artwork. Tabbing into the rail instead leaves
  // horizontal scrolling to the browser. Touch scrolling isn't a selection.
  let railClicked = false;
  document.addEventListener("click", event => {
    railClicked = !!event.target.closest(".event-rail article");
    const selected = sections.findLast(({container}) => container.contains(event.target));
    if (selected) {
      if (usesStudio(selected)) {
        const slot = selected.artwork.findIndex(({element}) => element.contains(event.target));
        if (slot >= 0) selected.target = slot;
      }
      activate(selected);
    }
  });
  document.addEventListener("keydown", event => {
    if (event.target.closest(".hero-library")) return;
    if (event.key === "Tab") railClicked = false;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.target !== style && event.target.closest("input, textarea, select, [contenteditable], .page-switcher, .site-header nav")) return;
    if (event.target.closest(".event-rail") && !railClicked) return;
    event.preventDefault();
    cycle(event.key === "ArrowLeft" ? -1 : 1);
  });
  framing?.restore();
  activate(active);
  followScroll();
})();
