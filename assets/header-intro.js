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
    animateSymbol(logo.querySelector("img"), "mast");
    animateSymbol(document.querySelector(".v1-hero .hero-symbol"), "hero");
    const name = logo.querySelector("span");
    const letters = document.createElement("span");
    letters.textContent = name.textContent;
    name.replaceChildren(letters);
    header.querySelectorAll(".utility > *, .primary > *").forEach((item, i) => {
      const target = item.matches("details") ? item.querySelector("summary") : item;
      target.style.setProperty("--arrival", (140 + 92 * i) + "ms");
    });
    const scene = document.querySelector(".encounter-scene");
    // The portraits wait for the actual stroke finish, even on a slow first paint.
    scene.addEventListener("animationend", event => {
      if (event.animationName === "trace-encounter") scene.classList.add("arch-complete");
    });
    header.classList.add("mast-intro");
  }

  // The navigation is created by a deferred script.
  if (header.querySelector(".mast-logo")) start();
  else document.addEventListener("DOMContentLoaded", start, {once: true});
})();
