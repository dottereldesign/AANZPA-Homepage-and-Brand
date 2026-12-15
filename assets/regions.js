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
  const assetRoot = new URL('.', document.currentScript.src);
  let countryIndex = -1;
  // Schematic divisions in the country SVG viewboxes, not official boundaries.
  const committees = [
    [
      {name:'South Australia', slug:'sa', colour:'#ffad68', area:'252,191 372,191 372,345 252,345', pin:[311,238,277,340],
       president:'Jennifer Callanan', secretary:'Heather Warne', treasurer:'Di Pepicelli',
       committee:'Greg Siegele, Catherine Linnett-Young, Sally Watson', email:'hwarne@internode.on.net'},
      {name:'Queensland', slug:'qld', colour:'#75cabb', area:'342,0 540,0 540,226 480,226 469,220 451,221 442,216 432,216 432,213 372,213 372,191 342,191', pin:[419,152,465,101],
       president:'Bernadette Rutyna', secretary:'Neil Simmons', treasurer:'Jenny Macintosh', committee:'Diz Synnot, Jane Morgan, Christo Patty'},
      {name:'Victoria', slug:'vic', colour:'#c29cf6', area:'372,278 388,280 399,292 410,295 423,302 439,301 446,311 463,319 463,345 372,345', pin:[410,312,430,361],
       president:'Kate Cooke', secretary:'Phillip Corbett', treasurer:'Manuela Salz', committee:'Lee Palmer, Cecilia Fan', email:'victoria@aanzpa.org'},
      {name:'NSW/ACT', slug:'nsw-act', colour:'#ffd860', area:'372,213 432,213 432,216 442,216 451,221 469,220 480,226 540,226 540,319 463,319 446,311 439,301 423,302 410,295 399,292 388,280 372,278', pin:[435,260,490,261],
       president:'Dimitrios Papalexis', secretary:'Nikki McCoy', treasurer:'Andrew Petersen', email:'nsw-act@aanzpa.org'},
      {name:'Western Australia', slug:'wa', colour:'#83b9fa', area:'50,0 252,0 252,345 50,345', pin:[178,185,196,75],
       president:'Andrea Barrett', secretary:'Helen Phelan, Sofia', treasurer:'Kevin Franklin', committee:'Lynda Osborne', email:'wa@aanzpa.org'}
    ],
    [
      {name:'Northern', slug:'northern', colour:'#83b9fa', area:'190,0 460,0 460,151 393,151 337,133 190,133', pin:[352,110,409,72],
       president:'Sue Christie', secretary:'Jane Goessi', treasurer:'Cushla Clark', committee:'Vanesa Valentine, Vikki Baird, Ivy Hedger', email:'northern@aanzpa.org'},
      {name:'Central', slug:'central', colour:'#ffad68', area:'190,133 337,133 393,151 460,151 460,240 325,225 314,208 290,211 280,196 190,196', pin:[356,167,424,178],
       president:'Ali Watersong', secretary:'Marilyn Hunt', treasurer:'Anja van Holten', committee:'Zsofi Kigyossy, Jacqui Gough, Carol Parkinson-Jones'},
      {name:'Canterbury/Westland', slug:'canterbury', colour:'#75cabb', area:'190,196 280,196 290,211 314,208 325,225 460,240 460,300 265,300 239,266 190,266', pin:[280,254,229,225],
       president:'Walter Logeman', secretary:'Leslie Maclean', treasurer:'Mohammad Zareei', committee:'Ali Begg, Marcel van der Weerden, Janet Allan, Gillian Rose, Don Reekie, John Barton', email:'canterbury@aanzpa.org'},
      {name:'Otago/Southland', slug:'otago', colour:'#c29cf6', area:'170,266 239,266 265,300 460,300 460,400 170,400', pin:[233,316,317,341],
       president:'Rebecca Shaw', secretary:'Maria Snegirev', treasurer:'Judith McDonald', committee:'Reitu Cassidy, Megan Ellis', email:'psychodramadunedin@gmail.com'}
    ]
  ];
  const choices = region.querySelector('.finder-choices');
  let mode = '';
  function startFinder(nextMode) {
    mode = nextMode;
    region.dataset.mode = mode;
    choices.hidden = !!mode;
    panels.hidden = !mode;
    title(1,mode ? 'Choose your location' : 'Who are you looking for?');
  }
  choices.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      startFinder(button.dataset.find);
      cards[0].querySelector('button').focus({preventScroll:true});
    };
  });
  function areaMap(entries) {
    return `<div class="area-map" aria-hidden="true">
      <svg viewBox="0 0 600 400" class="area-fills">${entries.map((r,n)=>
        `<polygon data-area="${n}" points="${r.area}" fill="${r.colour}"/>`).join('')}</svg>
      <svg viewBox="0 0 600 400" class="area-labels">${entries.map(({pin:[x,y,lx,ly],name},n)=>{
        const dir = lx < x ? -1 : 1;
        return `<g data-area="${n}" style="--n:${n}">
          <path pathLength="1" d="M${x} ${y} L${lx} ${ly}h${dir*8}"/>
          <circle cx="${x}" cy="${y}" r="5"/>
          <text x="${lx+dir*12}" y="${ly+6}" text-anchor="${dir<0?'end':'start'}">${name}</text>
          <text class="pin-index" x="${lx+dir*23}" y="${ly+9}" text-anchor="middle">${n+1}</text>
        </g>`;
      }).join('')}</svg></div>`;
  }
  function highlightArea(n) {
    const card = cards[countryIndex];
    card.querySelectorAll('[data-area]').forEach(el=>el.classList.toggle('active-area',+el.dataset.area===n));
  }
  function showAreas(returning) {
    title(2,'Choose your region');
    highlightArea(-1);
    const entries = committees[countryIndex];
    side.innerHTML = `<h3 tabindex="-1">${entries.length} regions</h3>
      <div class="area-list">${entries.map((r,n)=>
       `<button style="--swatch:${r.colour}"><span>${n+1}</span>${r.name}<span aria-hidden="true">↗</span></button>`).join('')}</div>
      <p>Map boundaries are approximate.</p>`;
    side.querySelectorAll('button').forEach((button,n)=>{
      button.onclick = () => showCommittee(n);
      for (const event of ['pointerenter','focus','pointerleave','blur']) {
        button.addEventListener(event,()=>highlightArea(event==='pointerenter'||event==='focus'?n:-1));
      }
    });
    revealSide(returning);
  }
  function showCommittee(n) {
    const r = committees[countryIndex][n];
    title(3,'Regional contacts');
    const mail = address => `<a href="mailto:${address}">${address}</a>`;
    const row = (label,value) => `<dt>${label}</dt><dd>${value}</dd>`;
    side.innerHTML = `<button class="back-city">← Change region</button>
      <h3 tabindex="-1" class="committee-heading" style="--swatch:${r.colour}">AANZPA ${r.name}</h3>
      <dl>
       ${row('President',r.president+(r.slug==='wa'?'<br>'+mail('barrett.andrea@gmail.com'):''))}
       ${row(r.slug==='nsw-act'?'Acting Secretary':'Secretary',r.secretary)}
       ${row('Treasurer',r.treasurer)}
       ${r.committee?row(r.slug==='wa'?'Committee member':'Committee',r.committee):''}
       ${r.email?row('Contact',mail(r.email)+(r.slug==='wa'?'<br>For members to email the committee.':'')):''}
       ${r.slug==='canterbury'?row('Mailing list','<a href="https://mailchi.mp/ccb39f956f63/aanzpa-canterbury">Subscribe to Canterbury/Westland’s mailing list</a> for professional and personal development workshop updates.'):''}
      </dl>
      <a class="area-more" href="https://aanzpa.org/about/regions/${r.slug}/">More information ↗</a>`;
    side.querySelector('button').onclick = () => showAreas(true);
    highlightArea(n);
    revealSide(true);
  }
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
      <div class="place-map" aria-hidden="true"><svg viewBox="0 0 600 400">${markers}</svg>${areaMap(committees[i])}</div>`;
    panels.append(card);
    card.querySelector('button').onclick = () => chooseCountry(i);
    card.querySelector('svg').onclick = e => {
      const pin = e.target.closest('g');
      if (pin && countryIndex === i) showMembers(+pin.dataset.city);
    };
    // Clip hit testing to the coastline too. A CSS mask only hides the paint.
    const fills = card.querySelector('.area-fills');
    if (location.protocol !== 'file:') {
      fetch(new URL(i ? 'NZL.svg' : 'AUS.svg', assetRoot))
        .then(response => response.text())
        .then(source => {
          const d = new DOMParser().parseFromString(source, 'image/svg+xml').querySelector('path')?.getAttribute('d');
          if (!d) return;
          const clip = document.createElementNS(fills.namespaceURI, 'clipPath');
          clip.id = 'coast-' + i;
          const outline = document.createElementNS(fills.namespaceURI, 'path');
          outline.setAttribute('d', d);
          clip.append(outline);
          fills.prepend(clip);
          fills.querySelectorAll('polygon').forEach(shape => shape.setAttribute('clip-path', 'url(#' + clip.id + ')'));
        })
        .catch(() => { /* The labelled controls work offline. */ });
    }
    card.querySelector('.area-map').onclick = e => {
      const shape = e.target.closest('[data-area]');
      if (shape && countryIndex === i) showCommittee(+shape.dataset.area);
    };
    return card;
  });
  const side = document.createElement('div');
  side.className = 'place-side';
  panels.append(side);
  function title(n, text) {
    step.textContent = (mode === 'regions' ? 'Regional contacts' : mode ? 'Find a practitioner' : 'Our regions') +
      '  /  Step ' + (mode ? n + 1 : 1) + ' of 4';
    heading.textContent = text;
    reset.hidden = !mode;
    reset.textContent = countryIndex < 0 ? '← Start again' : '← Change country';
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
    if (mode === 'regions') showAreas(false);
    else showCities(false);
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
    title(3,'Example practitioners');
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
    if (countryIndex === -1) {
      const previousMode = mode;
      startFinder('');
      choices.querySelector('[data-find="' + previousMode + '"]').focus({preventScroll:true});
      return;
    }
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
  startFinder('');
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
