(() => {
  const section = document.querySelector('#join');
  const designs = [...section.querySelectorAll('.j-design')];
  const [prev, next] = section.querySelectorAll('button');
  const select = section.querySelector('select');
  const url = new URL(location.href);
  function show(index, update = true) {
    index = (index + designs.length) % designs.length;
    select.selectedIndex = index;
    designs.forEach((design, i) => design.hidden = i !== index);
    if (update) {
      const current = new URL(location.href);
      current.searchParams.set('join', index + 1);
      current.hash = 'join';
      history.replaceState(history.state, '', current);
    }
  }
  const initial = Number(url.searchParams.get('join')) - 1;
  if (designs[initial]) show(initial, false);
  select.onchange = () => show(select.selectedIndex);
  prev.onclick = () => show(select.selectedIndex - 1);
  next.onclick = () => show(select.selectedIndex + 1);
  section.addEventListener('keydown', e => {
    if (e.target === select || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    show(select.selectedIndex + (e.key === 'ArrowLeft' ? -1 : 1));
  });
})();
