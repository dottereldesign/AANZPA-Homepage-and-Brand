(() => {
  const region = document.querySelector('#regions');
  const picker = region.querySelector('select');
  const [back, forward] = region.querySelectorAll('button');
  const styles = ['Atlas','Night lights','Paper cut','Dots','Split screen','City lines','Directory','Spotlight','Connections','Type wall'];
  // City positions and label anchors in the two 600 × 400 country viewboxes.
  const countries = [
    ['Australia', [
      ['Perth',121,256,76,207], ['Adelaide',348,289,304,307],
      ['Melbourne',411,321,389,362], ['Canberra',453,293,483,330],
      ['Sydney',474,277,505,272], ['Brisbane',492,207,500,163]
    ]],
    ['Aotearoa New Zealand', [
      ['Auckland',349,94,289,72], ['Hamilton',340,116,280,121],
      ['Tauranga',362,114,412,97], ['Palmerston North',345,181,390,166],
      ['Wellington',332,205,396,219], ['Motueka',299,200,208,172],
      ['Nelson',306,204,210,220], ['Christchurch',297,260,357,276],
      ['Dunedin',254,319,310,352]
    ]]
  ];
  const panels = region.querySelector('.city-panels');
  countries.forEach(([country, cities], i) => {
    const panel = document.createElement('div');
    panel.className = 'city-panel';
    const markers = cities.map(([name,x,y,lx,ly], n) => {
      const left = lx < x;
      return `<g><path d="M${x} ${y} L${lx} ${ly}h${left?-8:8}"/>
        <circle cx="${x}" cy="${y}" r="5"/>
        <text x="${lx+(left?-13:13)}" y="${ly+7}" text-anchor="${left?'end':'start'}">${name}</text><text class="city-number" x="${lx+(left?-28:28)}" y="${ly+9}" text-anchor="middle">${n+1}</text></g>`;
    }).join('');
    const arcs = cities.slice(1).map(([,x,y]) =>
      `M${cities[0][1]} ${cities[0][2]} Q${(cities[0][1]+x)/2-35} ${Math.min(y,cities[0][2])-85} ${x} ${y}`).join(' ');
    panel.innerHTML = `<h3>${country}</h3>
      <div class="city-map" aria-hidden="true">
       <svg viewBox="0 0 600 400"><path class="city-arcs" d="${arcs}"/>${markers}</svg>
      </div>
      <ul>${cities.map(([name])=>`<li>${name}</li>`).join('')}</ul>`;
    panels.append(panel);
    const pins = panel.querySelectorAll('g');
    panel.querySelectorAll('li').forEach((item, n) => {
      const highlight = () => {
        panel.querySelectorAll("button").forEach((button,j) => button.setAttribute("aria-pressed",j===n));
        panel.querySelector('.selected')?.classList.remove('selected');
        pins[n].classList.add('selected');
      };
      item.addEventListener('pointerenter', () => { if (item.firstElementChild) highlight(); });
      item.addEventListener('click',highlight);
    });
    pins[0].classList.add('selected');
  });
  styles.forEach((name,i) => picker.add(new Option((i+1)+' / 10 · '+name,i+1)));
  function display(index, save = true) {
    picker.selectedIndex = (index + styles.length) % styles.length;
    region.dataset.view = picker.value;
    panels.querySelectorAll('li').forEach(item => {
      const name = item.textContent;
      if (picker.value === '8') {
        const button = document.createElement('button');
        button.className = 'city-choice';
        button.textContent = name;
        button.setAttribute('aria-pressed', !item.previousElementSibling);
        item.replaceChildren(button);
      } else item.textContent = name;
    });
    panels.querySelectorAll('svg').forEach(svg => {
      svg.querySelectorAll('g').forEach((pin,i) => pin.classList.toggle('selected',i===0));
    });
    if (save) {
      const url = new URL(location.href);
      url.searchParams.delete('join');
      url.searchParams.set('regions',picker.value);
      url.hash = 'regions';
      history.replaceState(history.state,'',url);
    }
  }
  const initial = Number(new URL(location.href).searchParams.get('regions')) - 1;
  display(styles[initial] ? initial : 0, false);
  picker.onchange = () => display(picker.selectedIndex);
  back.onclick = () => display(picker.selectedIndex-1);
  forward.onclick = () => display(picker.selectedIndex+1);
  region.addEventListener('keydown', event => {
    if (event.target === picker || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    display(picker.selectedIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  });
})();
