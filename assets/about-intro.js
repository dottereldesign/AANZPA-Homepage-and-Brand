(() => {
  const about = document.getElementById("about");
  const tools = about.querySelector(".intro-tools");
  const select = tools.querySelector("select");
  const [previous, next] = tools.querySelectorAll("button");
  const layouts = ["Centred", "Margin note", "Full width", "Two columns", "Run-in",
    "Headline", "Staircase", "Pull quote", "Offset", "Band"];
  const storageKey = "aanzpa.homepage1.intro";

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

  function applyLayout() {
    about.dataset.intro = select.value;
    try { localStorage.setItem(storageKey, select.value); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("intro", select.value);
    url.hash = about.id;
    history.replaceState(history.state, "", url);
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
})();
