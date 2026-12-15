(() => {
  const header = document.querySelector(".wordmark .site-header");
  if (!header) return;

  function animateSymbol(image, id) {
    // The same pair of rings and crossing masks as the presentation cover.
    // The arcs remain the final mark, so the edges never jump to a second image.
    image.outerHTML = `
      <svg class="mast-rings ${image.className}" viewBox="0 0 560 306" aria-hidden="true" fill="none">
        <defs>
          <mask id="${id}-upper" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600">
            <rect x="-300" y="-300" width="600" height="600" fill="white"/>
            <path stroke="black" d="M-260 254 A260 260 0 0 1 0 -6"/>
          </mask>
          <mask id="${id}-lower" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600">
            <rect x="-300" y="-300" width="600" height="600" fill="white"/>
            <path stroke="black" d="M260 -254 A260 260 0 0 1 0 6"/>
          </mask>
        </defs>
        <g class="mast-upper"><g mask="url(#${id}-upper)"><circle r="260" pathLength="100"/></g></g>
        <g class="mast-lower"><g mask="url(#${id}-lower)"><circle r="260" pathLength="100" transform="rotate(180)"/></g></g>
      </svg>`;
  }

  function start() {
    const logo = header.querySelector(".mast-logo");
    if (!logo) return;
    animateSymbol(document.querySelector(".v1-hero .hero-symbol"), "hero");
    const name = logo.querySelector("span");
    const letters = document.createElement("span");
    letters.textContent = name.textContent;
    name.replaceChildren(letters);
    header.querySelectorAll(".utility > *, .primary > *").forEach((item, i) => {
      const target = item.matches("details") ? item.querySelector("summary") : item;
      target.style.setProperty("--arrival", (320 + 78 * i) + "ms");
    });
    const root = document.documentElement;
    const symbol = document.querySelector(".v1-hero .hero-symbol");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const picker = document.querySelector(".logo-speed");
    const readout = picker.querySelector("output");
    const key = "aanzpa-shrink-delay";
    const mergeHold = 10;
    let delay = 0;
    let gapOffset = -100;
    try {
      const saved = Number.parseInt(localStorage.getItem(key), 10);
      if (saved % 10 === 0) delay = Math.max(-300, Math.min(0, saved));
      const gap = Number.parseInt(localStorage.getItem("aanzpa-gap-offset"), 10);
      if (Math.abs(gap) <= 300 && gap % 50 === 0) gapOffset = gap;
    } catch { /* Use the default timings when storage is unavailable. */ }

    let arrivalTimer;
    function update() {
      symbol.style.setProperty("--shrink-delay", delay + "ms");
      readout.textContent = (delay > 0 ? "+" : "") + delay + " ms";
    }

    // Hold both half rings at the 46% pose without shifting the final merge.
    function timeMerge() {
      for (const group of symbol.querySelectorAll(":scope > g")) {
        const meet = group.getAnimations().find(a => a.animationName === "mast-meet");
        if (!meet) continue;
        const frames = meet.effect.getKeyframes();
        const pose = frames[2];
        const offset = pose.offset + mergeHold / meet.effect.getTiming().duration;
        frames.splice(3, 0, {...pose, offset});
        meet.effect.setKeyframes(frames);
      }
    }

    // Both crossing masks share the merge finish as their zero point.
    // Only the start moves, so the final mark still settles at 2.6 seconds.
    function timeGaps() {
      for (const path of symbol.querySelectorAll("mask path")) {
        const cut = path.getAnimations().find(a => a.animationName === "mast-cut");
        if (!cut) continue;
        const frames = cut.effect.getKeyframes();
        frames[1].offset += gapOffset / cut.effect.getTiming().duration;
        cut.effect.setKeyframes(frames);
      }
    }
    function reveal(skip = false) {
      if (!root.classList.contains("logo-opening")) return;
      root.classList.remove("logo-opening");
      if (!skip) {
        root.classList.add("hero-arrival");
        arrivalTimer = setTimeout(() => root.classList.remove("hero-arrival"), 3500);
      }
    }
    function play() {
      clearTimeout(arrivalTimer);
      root.classList.remove("hero-arrival", "logo-opening");
      // Reading the settled layout also resets the previous run on rapid clicks.
      const box = symbol.getBoundingClientRect();
      const top = header.getBoundingClientRect().bottom;
      const card = document.querySelector(".agenda").getBoundingClientRect();
      const height = Math.min(innerHeight, card.top + card.height / 2) - top;
      const scale = Math.min(innerWidth * .68, height * 1.02, 680) / box.width;
      symbol.style.setProperty("--opening-scale", scale);
      symbol.style.setProperty("--opening-y", (top + height / 2 - box.top - box.height / 2) + "px");
      symbol.classList.add("landing");
      root.classList.add("logo-opening");
      timeMerge();
      timeGaps();
    }
    function change(delta) {
      delay = Math.max(-300, Math.min(0, delay + delta * 10));
      update();
      try { localStorage.setItem(key, delay); } catch { /* Session only. */ }
      play();
    }
    function syncPicker() {
      picker.hidden = !motion.matches || scrollY > 1;
      if (picker.hidden) reveal(true);
    }
    picker.querySelectorAll("button").forEach((button, i) => {
      button.addEventListener("click", () => change(i - 1));
    });
    picker.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      change(event.key === "ArrowRight" ? 1 : -1);
    });
    symbol.addEventListener("animationend", event => {
      if (event.animationName === "logo-land") reveal();
    });
    for (const type of ["keydown", "pointerdown"]) {
      window.addEventListener(type, event => {
        if (!picker.contains(event.target)) reveal(true);
      });
    }
    window.addEventListener("scroll", syncPicker, {passive: true});
    window.addEventListener("orientationchange", () => reveal(true));
    motion.addEventListener("change", syncPicker);
    update();
    syncPicker();
    if (root.classList.contains("logo-opening")) {
      header.classList.add("mast-intro");
      play();
    }
    clearTimeout(window.logoFallback);
  }

  // The navigation is created by a deferred script.
  if (header.querySelector(".mast-logo")) start();
  else document.addEventListener("DOMContentLoaded", start, {once: true});
})();
