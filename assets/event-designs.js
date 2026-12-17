(() => {
  const section = document.querySelector("#whats-on");
  const grid = section.querySelector(".events-grid");
  const tools = section.querySelector(".event-tools");
  const [back, select, next] = tools.children;
  const names = ["Calendar", "Date strip", "Side tab", "Seal", "Headline",
    "Ticket", "Split", "Bookmark", "Glass", "Inset"];
  const key = "aanzpa.homepage1.eventDates";
  names.forEach((name, i) => {
    select.add(new Option(String(i + 1).padStart(2, "0") + " / 10 · " + name, name));
  });
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (names.includes(saved)) select.value = saved;
  grid.dataset.date = select.value;
  tools.hidden = false;

  function change(step) {
    select.selectedIndex = (select.selectedIndex + step + names.length) % names.length;
    grid.dataset.date = select.value;
    try { localStorage.setItem(key, select.value); } catch {}
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const date of grid.querySelectorAll('.event-date')) {
        date.animate([{opacity: .45}, {opacity: 1}], {duration: 180});
      }
    }
  }
  back.addEventListener("click", () => change(-1));
  next.addEventListener("click", () => change(1));
  select.addEventListener("change", () => change(0));
  section.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    change(event.key === "ArrowLeft" ? -1 : 1);
  });
})();
