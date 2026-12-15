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
    const controller = new AbortController();
    const options = {signal: controller.signal};
    function reveal(skip = false) {
      controller.abort();
      root.classList.remove("logo-opening");
      if (!skip) {
        root.classList.add("hero-arrival");
        setTimeout(() => root.classList.remove("hero-arrival"), 3500);
      }
    }
    if (!root.classList.contains("logo-opening") || scrollY || !motion.matches) return reveal(true);

    // Move the live symbol itself, measuring from its final layout position.
    const box = symbol.getBoundingClientRect();
    const top = header.getBoundingClientRect().bottom;
    const card = document.querySelector(".agenda").getBoundingClientRect();
    const height = Math.min(innerHeight, card.top + card.height / 2) - top;
    const scale = Math.min(innerWidth * .68, height * 1.02, 680) / box.width;
    symbol.style.setProperty("--opening-scale", scale);
    symbol.style.setProperty("--opening-y", (top + height / 2 - box.top - box.height / 2) + "px");
    symbol.addEventListener("animationend", event => {
      if (event.animationName === "logo-land") reveal();
    }, options);
    for (const type of ["keydown", "pointerdown", "scroll", "orientationchange"]) {
      window.addEventListener(type, () => reveal(true), options);
    }
    motion.addEventListener("change", () => reveal(true), options);
    header.classList.add("mast-intro");
    symbol.classList.add("landing");
  }

  // The navigation is created by a deferred script.
  if (header.querySelector(".mast-logo")) start();
  else document.addEventListener("DOMContentLoaded", start, {once: true});
})();
