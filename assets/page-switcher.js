(() => {
  if (document.documentElement.classList.contains("deck-mode")) return;

  const pages = [
    ["index.html", "Homepage"],
    ["homepage-1.html", "Homepage #1"],
    ["homepage-2.html", "Homepage #2"],
    ["homepage-3.html", "Homepage #3"],
    ["copywrite.html", "Copywrite"]
  ];
  const current = location.pathname.split("/").pop() || "index.html";
  const switcher = document.createElement("div");
  switcher.className = "page-switcher";
  switcher.innerHTML = `
    <button type="button" class="switcher-toggle" aria-expanded="false" aria-controls="switcher-pages">
      Pages <span class="switcher-icon" aria-hidden="true"></span>
    </button>
    <div class="switcher-fold" inert>
      <nav id="switcher-pages" class="switcher-links" aria-label="Homepage switcher"></nav>
    </div>`;
  const toggle = switcher.querySelector("button");
  const fold = switcher.querySelector(".switcher-fold");
  const nav = switcher.querySelector("nav");
  for (const [path, label] of pages) {
    const link = document.createElement("a");
    link.href = path;
    link.textContent = label;
    if (path === current) link.setAttribute("aria-current", "page");
    nav.append(link);
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    fold.inert = !open;
    switcher.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", () => setOpen(fold.inert));
  document.addEventListener("pointerdown", event => {
    if (!fold.inert && !switcher.contains(event.target)) setOpen(false);
  });
  switcher.addEventListener("focusout", event => {
    if (!switcher.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !fold.inert) {
      toggle.focus();
      setOpen(false);
    }
  });
  window.addEventListener("pageshow", () => setOpen(false));
  document.body.append(switcher);
})();
