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
    <button type="button" class="switcher-toggle" aria-label="Pages menu" aria-expanded="false" aria-controls="switcher-pages">
      <span class="switcher-icon" aria-hidden="true"></span>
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

  const loginLinks = document.querySelectorAll('.site-header a[href$="/wp-login.php"], footer a[href$="/wp-login.php"]');
  if (loginLinks.length) {
    const key = "aanzpa.preview.member";
    const preview = document.createElement("button");
    preview.type = "button";
    preview.className = "member-preview preview-switch";
    preview.setAttribute("role", "switch");
    preview.setAttribute("aria-label", "Preview logged-in view");
    preview.innerHTML = '<span><small>Member preview</small><span></span></span><i aria-hidden="true"></i>';
    nav.prepend(preview);
    const accounts = Array.from(loginLinks, login => {
      const logout = document.createElement("button");
      logout.type = "button";
      logout.className = "preview-logout";
      logout.textContent = "Logout";
      logout.title = "Return to the logged-out preview";
      logout.onclick = () => setMember(false);
      const utility = login.closest(".wordmark .site-header .utility");
      return {login, logout, utility};
    });
    const members = document.querySelector(".site-header [data-members]");
    const join = document.querySelector(".site-header .nav-join");
    function setMember(active) {
      if (members && join) {
        join.hidden = active;
        members.hidden = !active;
        if (!active) members.open = false;
      }
      preview.setAttribute("aria-checked", String(active));
      preview.querySelector("span span").textContent = active ? "Logged in" : "Logged out";
      accounts.forEach(({login, logout, utility}) => {
        if (active) {
          login.replaceWith(logout);
          utility?.prepend(logout);
        } else {
          logout.replaceWith(login);
          if (utility) utility.insertBefore(login, utility.querySelector(".search-nav"));
        }
      });
      try { sessionStorage.setItem(key, String(active)); } catch {}
    }
    function restoreMember() {
      let saved = false;
      try { saved = sessionStorage.getItem(key) === "true"; } catch {}
      setMember(saved);
    }
    restoreMember();
    window.addEventListener("pageshow", restoreMember);
    preview.onclick = () => setMember(preview.getAttribute("aria-checked") !== "true");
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
