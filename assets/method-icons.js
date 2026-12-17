(() => {
  const section = document.getElementById("methods");
  const grid = section.querySelector(".methods");
  const sprite = new URL("method-icons.svg", document.currentScript.src);
  const cards = Array.from(grid.querySelectorAll(".method"), card => {
    const icon = card.querySelector(".method-icon");
    return {
      icon, original: icon.textContent.trim(), id: card.dataset.method,
      name: card.querySelector("h3").textContent.trim()
    };
  });
  const sets = [
    ["", "Original"], ["encounter", "Encounter"], ["linework", "Linework"],
    ["paper", "Cut paper"], ["orbits", "Orbits"], ["gesture", "Gesture"],
    ["mosaic", "Mosaic"], ["dialogue", "Dialogue"], ["contours", "Contours"],
    ["ribbons", "Ribbons"], ["stamps", "Stamps"]
  ];
  const key = "aanzpa.homepage1.method-icons";
  const number = n => String(n).padStart(2, "0");
  const title = n => n ? number(n) + " / " + (sets.length - 1) + " · " + sets[n][1] : sets[0][1];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const status = document.createElement("span");
  status.className = "method-status";
  status.setAttribute("role", "status");

  // A shared selection uses one number. A mix lists each card in document order.
  function readSelection(value) {
    if (!value) return;
    const ids = value.split(",").map(Number);
    if (!ids.every(n => Number.isInteger(n) && sets[n])) return;
    if (ids.length === 1) return cards.map(() => ids[0]);
    if (ids.length === cards.length) return ids;
  }
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const current = readSelection(new URL(location.href).searchParams.get("icons")) ||
    readSelection(saved) || cards.map(() => 1);
  const uniform = () => current.every(n => n === current[0]);

  function render(card, n, animate) {
    if (card.icon.dataset.set === String(n)) return;
    card.icon.dataset.set = n;
    if (n === 0) {
      card.icon.textContent = card.original;
    } else {
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("viewBox", "0 0 64 64");
      const use = document.createElementNS(ns, "use");
      use.setAttribute("href", sprite.href + "#" + sets[n][0] + "-" + card.id);
      svg.append(use);
      card.icon.replaceChildren(svg);
    }
    if (animate && !reduced.matches) {
      card.icon.getAnimations().forEach(animation => animation.cancel());
      card.icon.animate([
        {opacity: .3, transform: "translateY(3px) scale(.86)"},
        {opacity: 1, transform: "none"}
      ], {duration: 220, easing: "cubic-bezier(.2,.75,.25,1)"});
    }
  }

  function choose(index, n) {
    if (index === null) current.fill(n);
    else current[index] = n;
    update(true);
    status.textContent = (index === null ? "All icons" : cards[index].name) + ", " + title(n);
    const value = uniform() ? String(current[0]) : current.join(",");
    try { localStorage.setItem(key, value); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("icons", value);
    url.hash = section.id;
    history.replaceState(history.state, "", url);
  }

  function controls(index) {
    const all = index === null;
    const label = all ? "icon set" : cards[index].name + " icon";
    const group = document.createElement("div");
    group.className = "method-picker " + (all ? "method-sets" : "method-individual");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", all ? "All method icons" : label);
    const arrow = direction => {
      const button = document.createElement("button");
      button.type = "button";
      button.title = (direction < 0 ? "Previous " : "Next ") + label;
      button.setAttribute("aria-label", button.title);
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M7 4l6 6-6 6"/></svg>';
      button.addEventListener("click", () => step(direction));
      return button;
    };
    const select = document.createElement("select");
    select.setAttribute("aria-label", all ? "Icon set" : "Choose " + label);
    sets.forEach((_, i) => select.add(new Option(title(i), i)));
    if (all) {
      const mixed = new Option("Mixed", "");
      mixed.hidden = mixed.disabled = true;
      select.add(mixed);
    }
    const field = document.createElement("span");
    field.className = "method-choice";
    const text = document.createElement("span");
    text.setAttribute("aria-hidden", "true");
    field.append(text, select);
    group.append(arrow(-1), field, arrow(1));
    function step(direction) {
      const start = current[index ?? 0];
      choose(index, (start + direction + sets.length) % sets.length);
    }
    select.addEventListener("change", () => choose(index, Number(select.value)));
    group.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    });
    function sync() {
      const n = current[index ?? 0];
      const mixed = all && !uniform();
      select.value = mixed ? "" : n;
      select.title = mixed ? "Mixed icons" : title(n);
      text.textContent = all ? (mixed ? "Mixed icons" : title(n)) : (n ? number(n) : "Orig");
    }
    return {group, sync};
  }

  const master = controls(null);
  const tools = document.createElement("div");
  tools.className = "method-tools";
  const borders = document.createElement("div");
  borders.className = "method-picker method-borders";
  borders.setAttribute("role", "group");
  borders.setAttribute("aria-label", "Card hover border colour");
  borders.textContent = "Hover border";
  const colours = {Teal:"#43c1b8", Orange:"#ff772c", Gold:"#ffca48", Lavender:"#d2a5ff", White:"#ffffff"};
  const borderKey = "aanzpa.homepage1.methodBorder";
  function setBorder(name) {
    section.style.setProperty("--method-border", colours[name]);
    for (const button of borders.children) {
      button.setAttribute("aria-pressed", String(button.title === name));
    }
  }
  for (const [name, colour] of Object.entries(colours)) {
    const button = document.createElement("button");
    button.type = "button";
    button.title = name;
    button.setAttribute("aria-label", name);
    button.style.setProperty("--swatch", colour);
    button.addEventListener("click", () => {
      setBorder(name);
      try { localStorage.setItem(borderKey, name); } catch {}
    });
    borders.append(button);
  }
  let savedBorder;
  try { savedBorder = localStorage.getItem(borderKey); } catch {}
  setBorder(Object.hasOwn(colours, savedBorder) ? savedBorder : "Teal");
  tools.append(master.group, borders);
  grid.before(tools, status);
  cards.forEach((card, i) => {
    const row = document.createElement("div");
    row.className = "method-icon-row";
    card.picker = controls(i);
    card.icon.before(row);
    row.append(card.icon, card.picker.group);
  });
  function update(animate) {
    master.sync();
    cards.forEach((card, i) => {
      render(card, current[i], animate);
      card.picker.sync();
    });
  }
  update(false);
})();
