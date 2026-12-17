(() => {
  const region = document.querySelector('#regions');
  const picker = region.querySelector('select');
  const [back, forward] = region.querySelectorAll('button');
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
  const intro = region.querySelector('.regions-intro');
  const step = document.createElement('p');
  step.className = 'regions-step';
  heading.before(step);
  const reset = document.createElement('button');
  reset.className = 'change-country';
  reset.type = 'button';
  reset.innerHTML = `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 12H4m7-7-7 7 7 7"/>
  </svg>Back`;
  region.querySelector('.city-head').append(reset);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // One timeline per interaction. Cancel unfinished entrances on fast navigation.
  const motions = [
    {name:'Cascade', from:{transform:'translateY(28px)'}, gap:75, order:'down'},
    {name:'West to east', from:{transform:'translateX(-48px)'}, gap:90, order:'east'},
    {name:'Ripple', from:{transform:'scale(.78)'}, gap:95, order:'centre', spring:true},
    {name:'Curtain', from:{clipPath:'inset(0 100% 0 0)'}, gap:66, order:'east'},
    {name:'Crossing', from:{transform:'translateX(46px)'}, gap:78, order:'pairs', alternate:true},
    {name:'Focus', from:{filter:'blur(9px)',transform:'scale(1.06)'}, gap:48, order:'centre'},
    {name:'Fold', from:{transform:'perspective(780px) rotateX(-68deg) translateY(16px)'}, gap:83, order:'down'},
    {name:'Northbound', from:{transform:'translateY(-32px)',clipPath:'inset(100% 0 0 0)'}, gap:95, order:'up'},
    {name:'Spring', from:{transform:'translateY(32px) scale(.88)'}, gap:72, order:'zigzag', spring:true},
    {name:'Converge', from:{clipPath:'inset(0 48% 0 48%)',transform:'scale(1.08)'}, gap:110, order:'edges'}
  ];
  let motion = motions[0];
  const running = new Set();
  const ease = 'cubic-bezier(.2,.78,.22,1)';
  function stopMotion() {
    running.forEach(a => a.cancel());
    running.clear();
  }
  reduce.addEventListener('change', stopMotion);
  function play(node, frames, delay, duration, easing = ease) {
    if (!node || reduce.matches) return;
    const a = node.animate(frames,{delay,duration,easing,fill:'backwards'});
    running.add(a);
    a.onfinish = a.oncancel = () => running.delete(a);
  }
  function enter(node, delay, i=0) {
    const from = {...motion.from,opacity:0};
    if (motion.alternate && i%2===0) from.transform = 'translateX(-46px)';
    const to = {opacity:1};
    if (from.transform) to.transform = 'none';
    if (from.clipPath) to.clipPath = 'inset(0 0 0 0)';
    if (from.filter) to.filter = 'blur(0px)';
    play(node,[from,to],delay,motion.spring ? 610 : 470,
      motion.spring ? 'cubic-bezier(.22,1.48,.38,1)' : ease);
  }
  function rank(i,count) {
    switch (motion.order) {
      case 'up': return count-1-i;
      case 'centre': return Math.floor(Math.abs(i-(count-1)/2));
      case 'edges': return Math.min(i,count-1-i);
      case 'pairs': return Math.floor(i/2);
      case 'zigzag': return i%2 ? Math.ceil(count/2)+Math.floor(i/2) : i/2;
      default: return i;
    }
  }
  function mapReveal(card,delay,detail) {
    const regional = mode === 'regions';
    const pins = [...card.querySelectorAll(regional ? '.area-labels g' : 'g[data-city]')];
    const ordered = [...pins];
    const point = g => g.querySelector('circle');
    const x = g => +point(g).getAttribute('cx');
    const y = g => +point(g).getAttribute('cy');
    const distance = g => Math.hypot(x(g)-300,y(g)-200);
    if (motion.order==='east') ordered.sort((a,b)=>x(a)-x(b));
    if (['down','up'].includes(motion.order)) ordered.sort((a,b)=>y(a)-y(b));
    if (['centre','edges'].includes(motion.order)) ordered.sort((a,b)=>distance(a)-distance(b));
    return pins.map((g,i)=>{
      if (detail && !g.matches('.current,.active-area')) return 0;
      const pos = ordered.indexOf(g);
      const order = motion.order==='centre' ? pos : motion.order==='edges' ? pins.length-1-pos : rank(pos,pins.length);
      const t = delay + (detail ? 0 : order*motion.gap);
      // Pins, lines and names stay fixed to the moving country. Only fills and list rows stagger.
      if (regional) play(card.querySelectorAll('polygon')[i],[{opacity:0},{opacity:1}],t,315);
      return t;
    });
  }
  function reveal(stage,delay=0) {
    stopMotion();
    if (reduce.matches) return;
    if (mode) enter(step,0);
    enter(heading,45);
    if (!mode) enter(intro,85);
    if (countryIndex < 0) {
      const items = mode ? cards : choices.querySelectorAll('button');
      items.forEach((node,i)=>enter(node,105+i*125,i));
      return;
    }
    const detail = !!side.querySelector('.back-city');
    const card = cards[countryIndex];
    const times = mapReveal(card,delay,detail && stage!=='preview');
    const base = detail ? 80 : delay+50;
    side.querySelectorAll(':scope > :is(h3,p,button,a)').forEach((el,i)=>{
      if (!el.matches('.area-more')) enter(el,base+i*55);
    });
    const rows = side.querySelectorAll('.city-list button,.area-list button,li,dt');
    rows.forEach((row,i)=>{
      const t = detail ? base+145+rank(i,rows.length)*motion.gap : times[i]+240;
      enter(row,t,i);
      if (row.matches('dt')) enter(row.nextElementSibling,t+50,i);
      if (row.matches('li')) play(row.firstElementChild,[{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],t+70,340);
    });
    const more = side.querySelector('.area-more');
    if (more) enter(more,base+240+rows.length*motion.gap);
  }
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
  function startFinder(nextMode, returning = false) {
    mode = nextMode;
    region.dataset.mode = mode;
    intro.hidden = !!mode;
    choices.hidden = !!mode;
    panels.hidden = !mode;
    title(1,mode ? 'Choose your location' : 'Regions');
    if (returning) stopMotion();
    else reveal('intro');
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
    revealSide(returning, returning);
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
    step.hidden = !mode;
    step.textContent = mode ? (mode === 'regions' ? 'Regional contacts' : 'Find a practitioner') +
      '  /  Step ' + (n + 1) + ' of 4' : '';
    heading.textContent = text;
    reset.hidden = !mode;
  }
  function revealSide(focus, returning = false) {
    const h = side.querySelector('h3');
    h.focus({preventScroll:true});
    if (returning) stopMotion();
    else reveal('selection',focus ? 0 : countryIndex ? 630 : 365);
    const target = !focus && innerWidth <= 1100 ? panels : side;
    const rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.top > innerHeight * .55) {
      target.scrollIntoView({block:'start',behavior:returning || reduce.matches?'instant':'smooth'});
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
      const exit = {...motion.from,opacity:0,transform:'translateX('+(i?-135:135)+'%) '+(motion.from.transform || '')};
      play(other,[{transform:'none',opacity:1},exit],0,400,'cubic-bezier(.5,0,.8,.35)');
      play(card,[{transform:`translate(${start.left-end.left}px,${start.top-end.top}px) scale(${start.width/end.width})`},{transform:'none'}],
        i?240:0,485);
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
    revealSide(returning, returning);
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
      <h3 tabindex="-1">${city}</h3><p>Example names and email addresses</p>
      <ul>${Array.from({length:6},(_,k)=>{
        const a = first[(offset+k)%first.length], b = last[((offset+k)*7)%last.length];
        const email = `${a}.${b[0]}@example.com`.toLowerCase();
        return `<li><span aria-hidden="true">${a[0]+b[0]}</span>
          <div>${a} ${b}<small>${email}</small></div></li>`;
      }).join('')}</ul>`;
    side.querySelector('button').onclick = () => showCities(true);
    revealSide(true);
  }
  reset.onclick = () => {
    if (side.querySelector('.back-city')) {
      if (mode === 'regions') showAreas(true);
      else showCities(true);
      return;
    }
    if (countryIndex === -1) {
      const previousMode = mode;
      startFinder('', true);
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
    stopMotion();
    cards[previous].querySelector('button').focus({preventScroll:true});
    region.scrollIntoView({block:'start',behavior:'instant'});
  };
  motions.forEach(({name},i) => picker.add(new Option((i+1)+' / 10 · '+name,i+1)));
  function display(index, save = true) {
    picker.selectedIndex = (index + motions.length) % motions.length;
    motion = motions[picker.selectedIndex];
    if (save) {
      reveal('preview');
      const url = new URL(location.href);
      url.searchParams.delete('join');
      url.searchParams.set('regions',picker.value);
      url.hash = 'regions';
      history.replaceState(history.state,'',url);
    }
  }
  const initial = Number(new URL(location.href).searchParams.get('regions')) - 1;
  display(motions[initial] ? initial : 0, false);
  startFinder('');
  region.querySelector('.replay-regions').onclick = () => reveal('preview');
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
