(() => {
  const bar = document.querySelector(".site-header");
  const styles = ["Encounter", "Index", "Tiles", "Sidebar", "Outline", "Glass", "Editorial", "Tags", "Photography", "Guide"];
  const key = "aanzpa.homepage1.dropdown";
  const pickers = [];
  const resources = {
    "About Membership": ["Membership categories", "M2 5h20v14H2zM8 8a2 2 0 1 0 .01 0M5 16q3-5 6 0m3-6h5m-5 4h4"],
    "Currency": ["Practice requirements", "M12 3a9 9 0 1 0 .01 0M8 12l3 3 5-6"],
    "Members List": ["Member directory", "M3 5h18v14H3zM8 9h1m-1 6h1m4-6h4m-4 6h4"],
    "Community Network List": ["Network directory", "M12 3a3 3 0 1 0 .01 0M5 14a3 3 0 1 0 .01 0M19 14a3 3 0 1 0 .01 0M10 8l-4 6m8-6 4 6m-10 3h8"],
    "Socio": ["Member resources", "M3 4h18v13H9l-6 4zM7 9h10M7 13h6"],
    "Sponsor a Member": ["Member sponsorship", "M9 4a4 4 0 1 0 .01 0M2 21a7 7 0 0 1 14 0M19 8v6m-3-3h6"],
    "Submit your Event": ["Add a calendar listing", "M4 6h16v15H4zM4 10h16M8 3v5m8-5v5m-4 5v5m-2.5-2.5h5"],
    "Theses": ["Research archive", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
    "Video": ["Watch recordings", "M3 5h18v14H3zM10 9l5 3-5 3z"],
    "Logout": ["End your session", "M10 3H4v18h6M10 12h11m-5-5 5 5-5 5"],
    "Journal": ["AANZPA Journal", "M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 19a2 2 0 0 1 2-2h14M7 7h8M7 11h5"],
    "Monthly Letter": ["By Max Clayton", "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 7l9 7 9-7"],
    "Objects": ["Our purpose", "M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l9-9m-4 0v4h4"],
    "Events": ["What’s on", "M4 6h16v15H4zM4 10h16M8 3v5m8-5v5m-9 6h2m3 0h2m-7 3h2"],
    "Ethics": ["Standards and complaints", "M12 2l8 4v6q0 6-8 10-8-4-8-10V6ZM8 12l3 3 5-6"],
    "Board of Examiners": ["Accreditation", "M12 3a7 7 0 1 0 .01 0M7 15l-1 7 6-3 6 3-1-7M9 10l2 2 4-4"],
    "Executive": ["Association leadership", "M12 3a4 4 0 1 0 .01 0M4 21a8 7 0 0 1 16 0M21 5v6m-3-3h6"],
    "Membership": ["Membership categories", "M2 5h20v14H2zM8 8a2 2 0 1 0 .01 0M5 16q3-5 6 0m3-6h5m-5 4h4"],
    "Community Network": ["Stay connected", "M12 3a3 3 0 1 0 .01 0M5 14a3 3 0 1 0 .01 0M19 14a3 3 0 1 0 .01 0M10 8l-4 6m8-6 4 6m-10 3h8"],
    "Ohomairaki": ["Our bicultural work", "M2 11q5-8 10 0t10 0M2 16q5-8 10 0t10 0M12 3v2m6 0-1 2"],
    "Regions": ["Local committees", "M12 22Q4 14 4 10a8 8 0 0 1 16 0q0 4-8 12ZM12 7a3 3 0 1 0 .01 0"],
    "Research": ["Studies and resources", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
    "Psychodrama": ["Personal experiences", "M2 13q10-18 20 0M2 11q10 18 20 0M12 9a3 3 0 1 0 .01 0"],
    "Sociodrama": ["Shared experiences", "M12 3a3 3 0 1 0 .01 0M5 8a2 2 0 1 0 .01 0M19 8a2 2 0 1 0 .01 0M6 20q0-15 12 0Zm-5-1q0-5 4-5m18 5q0-5-4-5"],
    "Sociometry": ["Group relationships", "M6 4a3 3 0 1 0 .01 0M18 6a3 3 0 1 0 .01 0M10 15a3 3 0 1 0 .01 0M9 7l6 2m-8 1 2 5m7-4-4 5"],
    "Role Training": ["Practice for everyday life", "M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6"]
  };

  function choose(n, save) {
    const value = (n + styles.length) % styles.length;
    bar.dataset.dropdown = value + 1;
    for (const picker of pickers) picker.selectedIndex = value;
    if (!save) return;
    try { localStorage.setItem(key, value + 1); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("dropdown", value + 1);
    history.replaceState(history.state, "", url);
  }

  for (const panel of bar.querySelectorAll(".subnav .nav-panel")) {
    const [lead, ...links] = panel.children;
    const title = panel.previousElementSibling.textContent;
    const tools = document.createElement("div");
    tools.className = "drop-tools";
    tools.innerHTML = '<button type="button" aria-label="Previous dropdown style">←</button><select aria-label="Dropdown style"></select><button type="button" aria-label="Next dropdown style">→</button>';
    const [prev, select, next] = tools.children;
    styles.forEach((name, i) => select.add(new Option(String(i + 1).padStart(2, "0") + " / 10 · " + name)));
    pickers.push(select);
    const step = delta => choose(select.selectedIndex + delta, true);
    prev.onclick = () => step(-1);
    next.onclick = () => step(1);
    select.onchange = () => choose(select.selectedIndex, true);
    tools.onkeydown = event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    };
    const grid = document.createElement("div");
    grid.className = "drop-grid";
    panel.classList.add("drop");
    panel.classList.toggle("drop-methods", title === "Psychodrama");
    panel.classList.toggle("drop-publications", title === "Publications");
    lead.className = "drop-lead";
    lead.insertAdjacentHTML("beforeend", '<span class="link-arrow" aria-hidden="true"></span>');
    links.forEach(a => {
      const [caption, path] = resources[a.textContent];
      a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><span>${a.textContent}<small>${caption}</small></span>`;
      grid.append(a);
    });
    panel.prepend(tools);
    panel.append(grid);
  }
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const requested = Number(new URL(location.href).searchParams.get("dropdown") || saved);
  choose(styles[requested - 1] ? requested - 1 : 0, false);
})();
