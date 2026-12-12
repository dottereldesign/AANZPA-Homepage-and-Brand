// Each entry describes one independent image choice. Within a section, the
// three columns are photography, illustration and abstract artwork.
(() => {
  const first = [
    ["Header", ".site-header", {
      self: ["window", "encounter", "refraction"]
    }],
    ["Hero", ".v1-hero", {
      ".backdrop": ["stage", "threshold", "threads"]
    }],
    ["What’s on", ".agenda", {
      self: ["hall", "regions", "orbit"]
    }],
    ["About", ".v1-about", {
      ".shape-strip .photo": [
        ["warmup", "circle", "walk"],
        ["listening", "company", "seed"],
        ["prism", "meeting", "loop"]
      ]
    }],
    ["Methods", ".v1-methods", {
      ".method-image": ["training", "swap", "mask"]
    }],
    ["Questions", ".faq", {
      ".faq-intro": ["chairs", "dialogue", "rings"]
    }],
    ["Footer", "footer", {
      ".giant": ["shadows", "conversations", "wave"]
    }]
  ];

  const second = [
    ["Header", ".site-header", {
      self: ["window", "encounter", "wave"]
    }],
    ["Hero", ".v2-hero", {
      ".backdrop": ["listen", "double", "prism"],
      ".avatars .photo": [
        ["warmup", "gesture", "walk", "shadows"],
        ["seed", "listening", "rehearsal", "swap"],
        ["loop", "orbit", "echo", "rings"]
      ]
    }],
    ["About", ".v2-about", {
      ".kicker": ["light", "hands", "threads"]
    }],
    ["Pathways", ".v2-paths", {
      ".path-grid article > span": [
        ["training", "alpine", "journal"],
        ["steps", "regions", "books"],
        ["sculpture", "map", "mask"]
      ]
    }],
    ["Questions", ".faq", {
      ".faq-intro": ["hall", "dialogue", "ripple"]
    }],
    ["Events", ".v2-events", {
      ".tile-image": [
        ["circle", "bluehour"],
        ["company", "opening"],
        ["orbit", "refraction"]
      ],
      ".event-avatar": [
        ["chairs", "scene", "gathering", "alpine", "warmup"],
        ["parade", "listening", "meeting", "regions", "seed"],
        ["loop", "sculpture", "prism", "map", "rings"]
      ]
    }],
    ["Join us", ".join-band", {
      ".print .photo": [
        ["gesture", "walk"],
        ["players", "listening"],
        ["echo", "sculpture"]
      ]
    }],
    ["Footer", "footer", {
      self: ["shadows", "conversations", "refraction"]
    }]
  ];

  const third = [
    ["Header", ".site-header", {
      self: ["window", "parade", "ripple"]
    }],
    ["Hero", ".v3-hero", {
      ".backdrop": ["gesture", "players", "echo"],
      ".photo-caption .round": ["warmup", "listening", "loop"],
      ".mini-square": ["journal", "books", "sculpture"],
      ".small-portrait": ["chairs", "opening", "mask"]
    }],
    ["About", ".v3-about", {
      ".editorial-grid .photo": [
        ["walk", "training"],
        ["swap", "company"],
        ["wave", "refraction"]
      ]
    }],
    ["Questions", ".faq", {
      ".faq-intro": ["listen", "seed", "rings"]
    }],
    ["Events", ".v3-events", {
      ".event-rail article": [
        ["gathering", "bluehour", "scene", "alpine", "circle", "light", "stage", "hall"],
        ["together", "meeting", "threshold", "regions", "double", "dialogue", "hands", "encounter"],
        ["orbit", "threads", "prism", "map", "wave", "loop", "sculpture", "refraction"]
      ]
    }],
    ["Footer", "footer", {
      self: ["alpine", "conversations", "orbit"]
    }]
  ];

  const layouts = {wordmark: first, directory: second, garden: third};
  const names = ["Default", "Photo", "Illustration", "Abstract"];
  const layoutKey = Object.keys(layouts).find(key => document.body.classList.contains(key));
  const layout = layouts[layoutKey];
  const storageKey = "aanzpa-images:" + location.pathname;
  const scriptRoot = new URL("studies/", document.currentScript.src);
  const sections = layout.map(([name, selector, slots]) => {
    const container = document.querySelector(selector);
    const artwork = [];
    for (const [target, choices] of Object.entries(slots)) {
      const elements = target === "self" ? [container] : container.querySelectorAll(target);
      elements.forEach((element, i) => {
        const files = choices.map(choice => Array.isArray(choice) ? choice[i] : choice);
        artwork.push({element, files});
      });
    }
    return {name, container, artwork, choice: 0};
  });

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
      <output aria-live="polite"></output>
      <button type="button" aria-label="Next image option" aria-keyshortcuts="ArrowRight" title="Next image (→)">
        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>
      </button>
    </div>`;
  const select = toolbar.querySelector("select");
  const status = toolbar.querySelector("output");
  const [previous, next] = toolbar.querySelectorAll("button");
  for (const section of sections) select.add(new Option(section.name));
  const page = {name: "Whole page"};
  select.add(new Option(page.name));
  document.body.append(toolbar);

  let active = sections[1];
  let scrollPosition = scrollY;
  function activate(section) {
    active = section;
    select.value = section.name;
    if (section === page) {
      const first = sections[0].choice;
      page.choice = sections.every(s => s.choice === first) ? first : null;
    }
    status.value = names[section.choice] ?? "Mixed";
  }

  function render(section, choice) {
    section.choice = choice;
    if (choice) section.container.dataset.study = String(choice);
    else delete section.container.dataset.study;
    for (const {element, files} of section.artwork) {
      if (choice) {
        const url = new URL(files[choice - 1] + ".webp", scriptRoot);
        element.style.setProperty("--artwork", 'url("' + url.href + '")');
      } else {
        element.style.removeProperty("--artwork");
      }
    }
  }

  function cycle(delta) {
    const choice = ((active.choice ?? 0) + names.length + delta) % names.length;
    if (active === page) sections.forEach(section => render(section, choice));
    else render(active, choice);
    activate(active);
    scrollPosition = scrollY;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(sections.map(section => section.choice)));
    } catch { /* The controls still work if browser storage is disabled. */ }
  }

  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (Array.isArray(saved)) sections.forEach((section, i) => {
      if (Number.isInteger(saved[i]) && names[saved[i]]) render(section, saved[i]);
    });
  } catch { /* Start with the original page when stored choices are unavailable. */ }

  previous.addEventListener("click", () => cycle(-1));
  next.addEventListener("click", () => cycle(1));
  select.addEventListener("change", () => {
    activate(sections[select.selectedIndex] ?? page);
    active.container?.scrollIntoView({block:"center", behavior:"instant"});
    scrollPosition = scrollY;
    next.focus({preventScroll:true});
  });

  // Keep an explicit selection until the next scroll, including the small
  // masthead and the calendar nested inside the first hero.
  function followScroll() {
    if (active === page) return;
    if (scrollY <= 1) return activate(sections[1]);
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
    if (selected) activate(selected);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Tab") railClicked = false;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.target.closest("input, textarea, select, [contenteditable], .page-switcher, .site-header nav")) return;
    if (event.target.closest(".event-rail") && !railClicked) return;
    event.preventDefault();
    cycle(event.key === "ArrowLeft" ? -1 : 1);
  });
  activate(active);
  followScroll();
})();
