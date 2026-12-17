(() => {
  const section = document.querySelector('#join');
  const tools = section.querySelector('.join-tools');
  const [prev, picker, next] = tools.children;
  const key = 'aanzpa.homepage1.joinLayout';
  try { picker.value = localStorage.getItem(key) || 'poster'; } catch {}
  if (!picker.value) picker.selectedIndex = 0;
  section.dataset.layout = picker.value;
  tools.hidden = false;

  function choose(step) {
    picker.selectedIndex = (picker.selectedIndex + step + picker.length) % picker.length;
    section.dataset.layout = picker.value;
    try { localStorage.setItem(key, picker.value); } catch {}
  }
  prev.onclick = () => choose(-1);
  next.onclick = () => choose(1);
  picker.onchange = () => choose(0);
  tools.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    choose(event.key === 'ArrowRight' ? 1 : -1);
  });
})();
