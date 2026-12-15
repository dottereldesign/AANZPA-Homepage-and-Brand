(() => {
  const section = document.querySelector('#contact');
  const tools = section.querySelector('.city-tools');
  const picker = tools.querySelector('select');
  const [prev, next] = tools.querySelectorAll('button');
  function show(index, update = true) {
    picker.selectedIndex = (index + picker.length) % picker.length;
    section.dataset.design = picker.value;
    if (update) {
      const url = new URL(location.href);
      url.searchParams.set('contact', picker.value);
      url.hash = 'contact';
      history.replaceState(history.state, '', url);
    }
  }
  const initial = Number(new URL(location.href).searchParams.get('contact')) - 1;
  if (picker.options[initial]) show(initial, false);
  picker.onchange = () => show(picker.selectedIndex);
  prev.onclick = () => show(picker.selectedIndex - 1);
  next.onclick = () => show(picker.selectedIndex + 1);
  tools.addEventListener('keydown', event => {
    if (event.target === picker || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(picker.selectedIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  const form = section.querySelector('form');
  for (const field of form.querySelectorAll('[required]')) {
    field.addEventListener('input', () => {
      field.setCustomValidity(field.value && !field.value.trim() ? 'Please enter a value.' : '');
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {first, last, email, question} = form.elements;
    const body = question.value.trim() + '\r\n\r\n' + first.value.trim() + ' ' +
      last.value.trim() + '\r\n' + email.value.trim();
    location.href = form.action + '?subject=AANZPA%20enquiry&body=' + encodeURIComponent(body);
  });
})();
