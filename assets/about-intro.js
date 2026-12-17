(() => {
  const about = document.getElementById("about");
  const heading = about.querySelector(".statement h2");
  const tools = about.querySelector(".intro-tools");
  const select = tools.querySelector("select");
  const [previous, next, replay] = tools.querySelectorAll("button");
  const layouts = ["Centred", "Margin note", "Full width", "Two columns", "Run-in",
    "Headline", "Staircase", "Pull quote", "Offset", "Band"];
  const storageKey = "aanzpa.homepage1.intro";
  const staticText = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");

  layouts.forEach((name, index) => {
    const number = String(index + 1).padStart(2, "0");
    select.add(new Option(number + " / 10 · " + name, index + 1));
  });
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  const initial = new URL(location.href).searchParams.get("intro") || saved;
  if (layouts[Number(initial) - 1]) select.value = String(Number(initial));
  about.dataset.intro = select.value;
  tools.hidden = false;

  // Keep the original phrase boundaries and spaces so the browser can wrap the text.
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const words = [];
  nodes.forEach(node => {
    const parts = node.data.split(/(\s+)/).map(part => {
      if (!part.trim()) return part;
      const span = document.createElement("span");
      span.className = "ink-word";
      span.textContent = part;
      words.push(span);
      return span;
    });
    node.replaceWith(...parts);
  });

  // Map progress to actual typeset widths. Only the word under the moving edge
  // needs a gradient, even when two phrases sit in separate columns.
  let widths, totalWidth;
  let current = 0, target = 0, frame = 0, lastTime = 0, replayStart = null;
  function paint(progress) {
    current = progress;
    let remaining = totalWidth * progress;
    words.forEach((word, i) => {
      const full = progress === 1 || remaining >= widths[i];
      const partial = !full && remaining > 0;
      word.classList.toggle("is-filled", full);
      word.classList.toggle("is-filling", partial);
      if (partial) word.style.setProperty("--edge", remaining.toFixed(2) + "px");
      else if (word.style.length) word.style.removeProperty("--edge");
      remaining -= widths[i];
    });
  }

  function tick(time) {
    frame = 0;
    if (replayStart !== null) {
      const progress = Math.min(1, (time - replayStart) / 2300);
      paint(Math.max(0, progress));
      if (progress === 1) replayStart = null;
    } else {
      const ease = 1 - Math.exp(-Math.max(1, time - lastTime) / 78);
      paint(Math.abs(target - current) < .0001 ? target : current + ease * (target - current));
    }
    lastTime = time;
    if (replayStart !== null || current !== target) frame = requestAnimationFrame(tick);
  }

  function followScroll() {
    if (staticText.matches) return;
    const rect = heading.getBoundingClientRect();
    // Enter near the bottom of the viewport and finish before the last line passes its middle.
    target = Math.max(0, Math.min(1, (innerHeight * .88 - rect.top) / (innerHeight * .45 + rect.height)));
    replayStart = null;
    if (!frame && current !== target) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function measure() {
    cancelAnimationFrame(frame);
    frame = 0;
    replayStart = null;
    widths = words.map(word => word.getBoundingClientRect().width);
    totalWidth = widths.reduce((sum, width) => sum + width, 0);
    if (staticText.matches) paint(1);
    else {
      followScroll();
      paint(target);
    }
  }
  new ResizeObserver(measure).observe(about);
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", followScroll, {passive: true});
  staticText.addEventListener("change", measure);
  document.fonts.ready.then(measure);
  measure();

  function applyLayout() {
    about.dataset.intro = select.value;
    try { localStorage.setItem(storageKey, select.value); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("intro", select.value);
    url.hash = about.id;
    history.replaceState(history.state, "", url);
    measure();
  }
  function step(delta) {
    select.selectedIndex = (select.selectedIndex + delta + layouts.length) % layouts.length;
    applyLayout();
  }
  previous.onclick = () => step(-1);
  next.onclick = () => step(1);
  select.onchange = applyLayout;
  tools.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  });
  replay.onclick = () => {
    if (staticText.matches) return;
    replayStart = performance.now();
    target = 1;
    if (!frame) frame = requestAnimationFrame(tick);
  };
})();
