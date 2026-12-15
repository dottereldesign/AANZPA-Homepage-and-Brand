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
  const heading = region.querySelector('h2');
  const step = document.createElement('p');
  heading.before(step);
  const reset = document.createElement('button');
  reset.className = 'change-country';
  reset.textContent = '← Change country';
  region.querySelector('.city-head').append(reset);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let countryIndex = -1;
  const cards = countries.map(([country,cities], i) => {
    const card = document.createElement('div');
    card.className = 'place-card';
    const markers = cities.map(([name,x,y,lx,ly], n) => {
      const dir = lx < x ? -1 : 1;
      return `<g data-city="${n}" style="--n:${n}">
        <path pathLength="1" d="M${x} ${y} L${lx} ${ly}h${dir*8}"/>
        <circle cx="${x}" cy="${y}" r="4"/>
        <text x="${lx+dir*13}" y="${ly+6}" text-anchor="${dir<0?'end':'start'}">${name}</text>
        <text class="pin-index" x="${lx+dir*26}" y="${ly+9}" text-anchor="middle">${n+1}</text>
      </g>`;
    }).join('');
    card.innerHTML = `<button class="country-choice"><span>${country}</span><span aria-hidden="true">↗</span></button>
      <div class="place-map" aria-hidden="true"><svg viewBox="0 0 600 400">${markers}</svg></div>`;
    panels.append(card);
    card.querySelector('button').onclick = () => chooseCountry(i);
    card.querySelector('svg').onclick = e => {
      const pin = e.target.closest('g');
      if (pin && countryIndex === i) showMembers(+pin.dataset.city);
    };
    return card;
  });
  const side = document.createElement('div');
  side.className = 'place-side';
  panels.append(side);
  function title(n, text) {
    step.textContent = 'Our regions  /  Step ' + n + ' of 3';
    heading.textContent = text;
    reset.hidden = n === 1;
  }
  function revealSide(focus) {
    const h = side.querySelector('h3');
    h.focus({preventScroll:true});
    if (!reduce.matches) side.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:350,fill:'backwards',delay:focus?0:320});
    const target = !focus && innerWidth <= 1100 ? panels : side;
    const rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.top > innerHeight * .55) {
      target.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
    }
  }
  function chooseCountry(i) {
    const card = cards[i], other = cards[1-i];
    const start = card.getBoundingClientRect();
    const bounds = other.getBoundingClientRect();
    countryIndex = i;
    other.inert = true;
    other.classList.add('leaving');
    other.style.width = bounds.width + 'px';
    other.style.left = bounds.left - panels.getBoundingClientRect().left + 'px';
    card.classList.add('chosen');
    card.querySelector('button').disabled = true;
    showCities(false);
    other.style.top = bounds.top - panels.getBoundingClientRect().top + "px";
    if (!reduce.matches) {
      const end = card.getBoundingClientRect();
      other.animate([{transform:'none',opacity:1},{transform:'translateX('+(i?-135:135)+'%)',opacity:0}],
        {duration:420,easing:'cubic-bezier(.5,0,.8,.35)'});
      card.animate([{transform:`translate(${start.left-end.left}px,${start.top-end.top}px) scale(${start.width/end.width})`},{transform:'none'}],
        {delay:i?260:0,duration:490,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
    }
  }
  function showCities(returning) {
    title(2,'Choose your city');
    const [,cities] = countries[countryIndex];
    cards[countryIndex].querySelector('.current')?.classList.remove('current');
    side.innerHTML = `<h3 tabindex="-1">${cities.length} cities</h3><div class="city-list">${cities.map(([name],n)=>
      `<button><span>${String(n+1).padStart(2,'0')}</span>${name}<span aria-hidden="true">↗</span></button>`).join('')}</div>`;
    side.querySelectorAll('button').forEach((button,n) => {
      const pin = cards[countryIndex].querySelectorAll('g')[n];
      button.onclick = () => showMembers(n);
      for (const event of ['pointerenter','focus','pointerleave','blur']) {
        button.addEventListener(event,()=>pin.classList.toggle('lit',event==='pointerenter'||event==='focus'));
      }
    });
    revealSide(returning);
  }
  // Mix fictional names locally, without collecting or displaying member records.
  const first = 'Alex Ruby Theo Mira Sam Isabel Nina Elliot Maya Owen Leah Finn Kai Lucy Ari Grace Noah Eva Luca Tessa Leo Ada Jon Lily Robin Cleo Anna Eli Rose Ben'.split(' ');
  const last = 'Martin Patel Wright Walker Chen Perry Reid Moore Scott Singh Cooper Kim Mills Ford James Chen Brooks Park Ross Lee Taylor Shah Grant Bell Nguyen Davis Wood Shaw Hunt Morgan Green'.split(' ');
  function showMembers(n) {
    const [,cities] = countries[countryIndex];
    const city = cities[n][0];
    const offset = (countryIndex * 6 + n) * 6;
    title(3,'Example members');
    cards[countryIndex].querySelectorAll('g').forEach((pin,j) => {
      pin.classList.remove('lit');
      pin.classList.toggle('current',n===j);
    });
    side.innerHTML = `<button class="back-city">← Change city</button>
      <h3 tabindex="-1">${city}</h3><p>Fictional names for this preview</p>
      <ul>${Array.from({length:6},(_,k)=>{
        const a = first[(offset+k)%first.length], b = last[((offset+k)*7)%last.length];
        return `<li><span aria-hidden="true">${a[0]+b[0]}</span>${a} ${b}</li>`;
      }).join('')}</ul>`;
    side.querySelector('button').onclick = () => showCities(true);
    revealSide(true);
  }
  reset.onclick = () => {
    const previous = countryIndex;
    countryIndex = -1;
    title(1,'Choose your location');
    side.replaceChildren();
    cards.forEach(card => {
      card.getAnimations().forEach(animation=>animation.cancel());
      card.classList.remove('chosen','leaving');
      card.removeAttribute('style');
      card.inert = false;
      card.querySelector('button').disabled = false;
      card.querySelectorAll('g').forEach(pin => pin.classList.remove('lit','current'));
    });
    cards[previous].querySelector('button').focus({preventScroll:true});
    region.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  };
  title(1,'Choose your location');
  styles.forEach((name,i) => picker.add(new Option((i+1)+' / 10 · '+name,i+1)));
  function display(index, save = true) {
    picker.selectedIndex = (index + styles.length) % styles.length;
    region.dataset.view = picker.value;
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
