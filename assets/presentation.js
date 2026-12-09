const menuButton = document.querySelector('.menu-toggle');
const megaMenu = document.querySelector('.mega-menu');
function showMenu(open) {
  megaMenu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => showMenu(megaMenu.hidden));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target) && (!megaMenu.contains(event.target) || event.target.closest('a'))) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !megaMenu.hidden) {
    showMenu(false);
    menuButton.focus();
  }
});
if (deckMode) {
  const drawings=document.createElement('script');
  drawings.src='assets/specimen-sketches.js';
  drawings.onload=startPresentation;
  document.head.append(drawings);
}

function startPresentation() {
  document.title='AANZPA Presentation';
  const cover=document.querySelector('.first-screen');
  document.querySelector('.cover-copy h1').innerHTML='AANZPA<br>Presentation';
  const slide=document.createElement('section');
  slide.className='wire-slide';
  slide.setAttribute('aria-labelledby','wire-title');
  slide.innerHTML='<h2 id="wire-title">Wireframes</h2><div class="wire-stage"></div>';
  document.body.append(slide);
  // Slice a single drawing at the whitespace between its actual content sections.
  const drawingsBySide={};
  const sectionsBySide=window.aanzpaSections;
  for(const [side,markup] of Object.entries(window.aanzpaSketches)){
    const template=document.createElement('template');
    template.innerHTML=markup;
    drawingsBySide[side]=template.content.firstElementChild;
  }
  function sectionArt(side,index){
    const bounds=sectionsBySide[side];
    const y=bounds[index][1], height=bounds[index+1][1]-y;
    const drawing=drawingsBySide[side].cloneNode(false);
    drawing.setAttribute('viewBox','0 '+y+' 440 '+height);
    drawing.style.aspectRatio='440 / '+height;
    drawing.append(drawingsBySide[side].querySelectorAll(':scope > g')[index].cloneNode(true));
    return drawing;
  }
  const sections=sectionsBySide.center.slice(0,-1);
  const paper=document.createElement('div');
  paper.className='sheet center anatomy';
  slide.querySelector('.wire-stage').append(paper);
  const cuts=[], pieces=[], captions=[];
  for(const [i,[name,start]] of sections.entries()){
    const piece=document.createElement('div');
    piece.className='paper-piece';
    const sketch=sectionArt('center',i);
    sketch.classList.add('piece-art');
    const caption=document.createElement('span');
    caption.className='piece-label';
    caption.style.visibility='hidden';
    const labelText=document.createElement('span');
    labelText.textContent=name;
    caption.append(labelText);
    caption.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 32 18" preserveAspectRatio="none"><path d="M32 16H14V2H0" pathLength="1"/></svg>');
    piece.append(sketch,caption);
    paper.append(piece);
    pieces.push(piece); captions.push(caption);
    if(i>0){
      const cut=document.createElement('span');
      cut.className='paper-cut';
      cut.style.visibility='hidden';
      cut.style.top="0";
      piece.append(cut);cuts.push(cut);
    }
  }
  async function posePaper(raised){
    const width=raised?'min(34vw,15dvh)':'var(--paper-width)';
    await Promise.all([move(paper,'width',width,650),move(paper,'top',raised?'22%':'45%',650)]);

  }
  async function drawCuts(show){
    const order=show?cuts:[...cuts].reverse();
    for(const cut of order){
      if(show)cut.style.visibility='visible';
      await move(cut,'clipPath',show?'inset(0 0% 0 0)':'inset(0 100% 0 0)',show?432:144,0,'steps(24, end)');
      if(!show)cut.style.visibility='hidden';
    }
  }
  async function separate(open){
    if(open)await drawCuts(false);
    await Promise.all(pieces.map(async(piece,i)=>{
      const label=captions[i].querySelector('span');
      const leader=captions[i].querySelector('path');
      if(open){
        await move(piece,'transform','translateY('+i+'dvh)',430,i*100);
        captions[i].style.visibility='visible';
        await move(leader,'strokeDashoffset','0',230);
        await move(label,'opacity','1',170);
      }else{
        await move(label,'opacity','0',120,(pieces.length-1-i)*70);
        await move(leader,'strokeDashoffset','1',150);
        captions[i].style.visibility='hidden';
        await move(piece,'transform','translateY(0)',350);
      }
    }));
    if(!open)await drawCuts(true);
  }
  function arrow(back) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(back?'M20 12H4m7-7-7 7 7 7':'M4 12h16m-7-7 7 7-7 7')+'"/></svg>';
  }
  const controls=document.createElement('div');
  controls.className='deck-controls';
  controls.innerHTML='<small role="status"></small><button aria-label="Previous step">'+arrow(true)+'</button> <button aria-label="Next step">'+arrow(false)+'</button>';
  document.body.append(controls);
  const exit=document.createElement('a');
  exit.className='deck-exit';exit.href='index.html';exit.setAttribute('aria-label','Exit presentation');exit.textContent='×';
  document.body.append(exit);
  const [prev,next]=controls.querySelectorAll('button');
  const label=controls.querySelector('small');
  const heading=slide.querySelector('h2');
  const off='translateY(120vh)';
  const variations=document.createElement('section');
  variations.className='wire-slide variations-slide';
  variations.hidden=true;
  variations.setAttribute('aria-labelledby','variations-title');
  variations.innerHTML='<h2 id="variations-title">Variations</h2><div class="wire-stage"></div>';
  slide.before(variations);
  const variationTitle=variations.querySelector('h2');
  const cards={};
  const descriptions={left:'Full-width banner, events list and association links',center:'Split introduction, events and illustrated association cards',right:'Association links before the events calendar and psychodrama methods'};
  for(const [side,description] of Object.entries(descriptions)){
    const card=document.createElement('div');
    card.className='sheet '+side;
    card.style.transform=off;
    card.setAttribute('role','img');
    card.setAttribute('aria-label',descriptions[side]);
    sectionsBySide[side].slice(0,-1).forEach(([name],row)=>{
      const piece=document.createElement('div');
      piece.className='mix-piece';
      piece.dataset.row=row;
      piece.dataset.origin=side;
      piece.append(sectionArt(side,row));
      card.append(piece);
    });
    variations.querySelector('.wire-stage').append(card);
    cards[side]=card;
  }
  const typography=document.createElement('section');
  typography.className='wire-slide typography-slide';
  typography.hidden=true;
  typography.setAttribute('aria-labelledby','typography-title');
  typography.innerHTML='<h2 id="typography-title">Typography</h2><div class="type-grid"></div>';
  variations.before(typography);
  for(const family of ['Poppins','Inter','Archivo Black']){
    const card=document.createElement('article');
    card.className='type-card';
    card.dataset.family=family;
    card.innerHTML='<h3>'+family+'</h3><p class="type-headline">Encounter in action</p><p class="type-line">Discover psychodrama</p>';
    typography.querySelector('.type-grid').append(card);
  }
  const families=['Poppins','Inter','Archivo Black'];
  const palettes=[
    {name:'Harbour',colours:['#162E43','#24556B','#75ADBA','#CEE3E5','#F4F8F7']},
    {name:'Terracotta',colours:['#382722','#984E3F','#D9916E','#EBD2BE','#FCF6EE']},
    {name:'Orchard',colours:['#24352C','#496447','#A7B573','#DAE3C1','#F7F8EF']}
  ];
  const colour=document.createElement('section');
  colour.className='wire-slide typography-slide colour-slide';
  colour.hidden=true;
  colour.setAttribute('aria-labelledby','colour-heading');
  colour.innerHTML='<h2 id="colour-heading">Colour</h2><div class="type-grid"></div>';
  typography.before(colour);
  for(const palette of palettes){
    const card=document.createElement('article');
    card.className='type-card palette-card';
    card.innerHTML='<h3>'+palette.name+'</h3><div class="swatch-strip"></div>';
    for(const hex of palette.colours){
      const swatch=document.createElement('span');
      swatch.style.background=hex;swatch.title=hex;
      swatch.setAttribute('aria-label',hex);
      card.lastChild.append(swatch);
    }
    colour.querySelector('.type-grid').append(card);
  }
  function addSpecimens(panel,withColour){
    const grid=document.createElement('div');
    grid.className='specimen-grid';
    for(const [index,side] of ['left','center','right'].entries()){
      const page=document.createElement('div');
      page.className='specimen-page';
      page.style.setProperty('--family','"'+families[index]+'"');
      page.dataset.family=families[index];
      palettes[index].colours.forEach((hex,i)=>page.style.setProperty('--p'+i,hex));
      for(const applied of [false,true]){
        const layer=document.createElement('div');
        layer.className='specimen-layer';
        layer.classList.toggle('typed',withColour||applied);
        layer.classList.toggle('coloured',withColour&&applied);
        layer.innerHTML=window.aanzpaSketches[side];
        layer.setAttribute('aria-hidden','true');
        if(applied)layer.classList.add('treatment');
        page.append(layer);
      }
      page.setAttribute('role','img');
      page.setAttribute('aria-label',families[index]+' homepage'+(withColour?' in the '+palettes[index].name+' palette':' typography study'));
      grid.append(page);
    }
    panel.append(grid);
  }
  addSpecimens(typography,false);
  addSpecimens(colour,true);
  const imagery=document.createElement('section');
  imagery.className='wire-slide typography-slide imagery-slide';
  imagery.hidden=true;
  imagery.setAttribute('aria-labelledby','imagery-heading');
  imagery.innerHTML='<h2 id="imagery-heading">Photography</h2>';
  const illustrations=document.createElement('section');
  illustrations.className='wire-slide';
  illustrations.hidden=true;
  illustrations.setAttribute('aria-labelledby','illustrations-heading');
  illustrations.innerHTML='<h2 id="illustrations-heading">Illustrations</h2>';
  colour.before(illustrations,imagery);
  const imageryGrid=colour.querySelector('.specimen-grid').cloneNode(true);
  imagery.append(imageryGrid);
  const imageryPages=[...imageryGrid.children];
  const photoSets=[[2827,3597,3590,3591],[3567,3594,3593,3592,3596],[2828,3595]];
  const photos=[];
  imageryPages.forEach((page,i)=>{
    page.firstElementChild.remove();
    const layer=page.firstElementChild;
    layer.classList.remove('treatment');
    layer.querySelectorAll('g[data-section] > svg').forEach((frame,j)=>{
      const photo=document.createElementNS(frame.namespaceURI,'image');
      for(const attr of ['x','y','width','height'])photo.setAttribute(attr,frame.getAttribute(attr));
      photo.setAttribute('href','assets/imagery/'+photoSets[i][j]+'.webp');
      photo.setAttribute('preserveAspectRatio','xMidYMid slice');
      photo.style.opacity='0';
      frame.after(photo);
      // Each image frame has four pencil edges and a lighter finishing stroke.
      const border=document.createElementNS(frame.namespaceURI,'g');
      for(let edge=0;edge<5;edge++)border.prepend(frame.previousElementSibling);
      frame.before(border);
      photos.push({photo,border});
    });
  });

  async function dockSpecimens(panel,forward){
    const items=[...panel.querySelectorAll('article')];
    const pages=[...panel.querySelectorAll('.specimen-page')];
    if(!forward)await Promise.all(pages.map((p,i)=>move(p,'transform',off,400,i*55)));
    const before=items.map(el=>el.getBoundingClientRect());
    panel.classList.toggle('docked',forward);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      await Promise.all(items.map((el,i)=>{
        const after=el.getBoundingClientRect(),from=before[i];
        return el.animate([{transform:'translate('+(from.x-after.x)+'px,'+(from.y-after.y)+'px) scale('+from.width/after.width+','+from.height/after.height+')'},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'}).finished;
      }));
    }
    if(forward)await Promise.all(pages.map((p,i)=>move(p,'transform','translateY(0)',600,i*75)));
  }
  async function applyTreatment(panel,forward){
    const layers=[...panel.querySelectorAll('.treatment')];
    for(const layer of forward?layers:layers.reverse())await move(layer,'opacity',forward?'1':'0',430);
  }
  const fanPositions=['translate(-67%,7%) rotate(-9deg)','translateY(0)','translate(64%,10%) rotate(7deg)'];
  async function arrangeCards(straight){
    await Promise.all(Object.values(cards).map(async(card,i)=>{
      card.scrollTop=0;
      card.classList.toggle('on-board',straight);
      await Promise.all([
        move(card,'width',straight?'var(--board-width)':'var(--paper-width)',650),
        move(card,'top',straight?'23%':'max(25%,calc(50% - var(--paper-width)*.55))',650),
        move(card,'transform',straight?'translateX(calc('+ (i-1)+' * var(--lane)))':fanPositions[i],650)
      ]);
    }));
  }
  async function exchange(first,second,row){
    const pair=[cards[first],cards[second]];
    const parts=pair.map(card=>card.querySelector('[data-row="'+row+'"]'));
    for(const [i,card] of pair.entries())card.scrollTop=Math.max(0,parts[i].offsetTop-card.clientHeight*.12);
    const starts=parts.map(el=>el.getBoundingClientRect());
    const marker=document.createComment('section');
    parts[0].replaceWith(marker);parts[1].replaceWith(parts[0]);marker.replaceWith(parts[1]);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    await Promise.all(parts.map(async(el,i)=>{
      const end=el.getBoundingClientRect(),start=starts[i];
      const ghost=el.cloneNode(true);
      Object.assign(ghost.style,{position:'fixed',left:end.left+'px',top:end.top+'px',width:end.width+'px',pointerEvents:'none',zIndex:'3'});
      el.style.visibility='hidden';variations.append(ghost);
      try{
        const dx=start.left-end.left,dy=start.top-end.top;
        await ghost.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+dx*.5+'px,'+(dy*.5+(i?1:-1)*end.height*.55)+'px)'},{transform:'none'}],{duration:900,easing:'cubic-bezier(.4,0,.2,1)'}).finished;
      }finally{ghost.remove();el.style.visibility='';}
    }));
  }
  let step=-1, target=-1, moving=false;
  function setCoverPart(opening){
    // Recreate the original CSS timelines so returning to the opening replays the rings.
    cover.classList.add('reset-cover');
    cover.dataset.part=opening?'opening':'title';
    void cover.offsetWidth;
    cover.classList.remove('reset-cover');
  }
  setCoverPart(true);
  paper.style.transform=off;
  slide.hidden=true;
  const stepsOnSlide = 4;
  const lastBeat=18;
  const meter=document.createElement('div');
  meter.className='step-meter';
  meter.setAttribute('role','progressbar');
  meter.setAttribute('aria-label','Slide 2 progress');
  meter.setAttribute('aria-valuemin','0');
  meter.setAttribute('aria-valuemax',stepsOnSlide);
  for(let n=1;n<=5;n++){
    const segment=document.createElement('i');
    segment.style.setProperty('--rise',n*2+3+'px');
    meter.append(segment);
  }
  document.body.append(meter);
  function update(){
    const slideNumber=target<=0?1:target<=stepsOnSlide?2:target<=9?3:target<=12?4:target<=15?5:target<=17?6:7;
    const part=slideNumber===1?target+2:slideNumber===2?target:slideNumber===3?target-stepsOnSlide:slideNumber===4?target-9:slideNumber===5?target-12:slideNumber===6?target-15:1;
    const count=[0,2,stepsOnSlide,5,3,3,2,1][slideNumber];
    meter.hidden=count===1;
    label.textContent='Slide '+slideNumber+(count>1?' · '+part+'/'+count:'');
    meter.setAttribute('aria-label','Slide '+slideNumber+' progress');
    meter.setAttribute('aria-valuemax',count);
    meter.setAttribute('aria-valuenow',part);
    Array.from(meter.children).forEach((item,i)=>{
      item.hidden=i>=count;
      item.classList.toggle('on',i<part);
    });
    prev.disabled=target===-1;next.disabled=target===lastBeat;
  }
  async function move(el,prop,value,ms,delay=0,easing='cubic-bezier(.22,.72,.19,1)'){
    const from=getComputedStyle(el)[prop];
    el.style[prop]=value;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const animation=el.animate([{[prop]:from},{[prop]:value}],{duration:ms,delay,fill:'backwards',easing});
    await animation.finished;
  }
  async function navigate(delta){
    target=Math.max(-1,Math.min(lastBeat,target+delta));update();
    if(moving)return;
    moving=true;
    while(step!==target){
      const forward=target>step;
      const beat=forward?step+1:step;
      if(beat===0){
        setCoverPart(!forward);
      }else if(beat===1){
        if(forward){
          slide.hidden=false;
          await move(cover,'transform','translateX(-102%)',550);
          cover.inert=true;
          await move(heading,'opacity','1',350);
        }else{
          await move(heading,'opacity','0',260);
          cover.inert=false;
          await move(cover,'transform','translateX(0)',520);
          slide.hidden=true;
        }
      }else if(beat===2){
        if(forward){
          await move(heading,'top','7%',530);
          await move(paper,'transform','translateY(0)',620);
        }else{
          await move(paper,'transform',off,450);
          await move(heading,'top','calc(50% - .56em)',530);
        }
      }else if(beat===3){
        if(forward){await posePaper(true);await drawCuts(true);}
        else {await drawCuts(false);await posePaper(false);}
      }else if(beat===4){
        await separate(forward);
      }else if(beat===5){
        if(forward){
          variations.hidden=false;
          await move(slide,'transform','translateX(-102%)',550);
          slide.hidden=true;
          await move(variationTitle,'opacity','1',350);
          await move(cards.center,'transform','translateY(0)',650);
        }else{
          await Promise.all([move(cards.center,'transform',off,410),move(variationTitle,'opacity','0',280)]);
          slide.hidden=false;
          await move(slide,'transform','translateX(0)',530);
          variations.hidden=true;
        }
      }else if(beat===6){
        await Promise.all([
          move(cards.left,'transform',forward?'translate(-67%,7%) rotate(-9deg)':off,650),
          move(cards.right,'transform',forward?'translate(64%,10%) rotate(7deg)':off,680,forward?170:0)
        ]);
      }else if(beat===7){
        await arrangeCards(forward);
      }else if(beat===8){
        await exchange('left','center',1);
      }else if(beat===9){
        await exchange('center','right',2);
      }else if(beat===10 || beat===13){
        const previous=beat===10?variations:typography;
        const arriving=beat===10?typography:colour;
        const reveal=[arriving.querySelector('h2'),...arriving.querySelectorAll('article')];
        if(forward){
          arriving.hidden=false;
          await move(previous,'transform','translateX(-102%)',550);
          previous.hidden=true;
          await move(reveal[0],'opacity','1',320);
          await Promise.all(reveal.slice(1).map((el,i)=>move(el,'opacity','1',380,i*100)));
        }else{
          previous.hidden=false;
          await move(previous,'transform','translateX(0)',530);
          arriving.hidden=true;
          for(const el of reveal)el.style.opacity='0';
        }
      }else if(beat===11 || beat===14){
        await dockSpecimens(beat===11?typography:colour,forward);
      }else if(beat===12 || beat===15){
        await applyTreatment(beat===12?typography:colour,forward);
      }else if(beat===16){
        const title=imagery.querySelector('h2');
        if(forward){
          imagery.hidden=false;
          await move(colour,'transform','translateX(-102%)',550);
          colour.hidden=true;
          await move(title,'opacity','1',300);
          await Promise.all(imageryPages.map((page,i)=>move(page,'transform','translateY(0)',570,i*65)));
        }else{
          colour.hidden=false;
          await move(colour,'transform','translateX(0)',530);
          imagery.hidden=true;
          title.style.opacity='0';
          for(const page of imageryPages)page.style.transform=off;
        }
      }else if(beat===17){
        const sequence=forward?photos:[...photos].reverse();
        for(const {photo,border} of sequence){
          const page=photo.closest('.specimen-page');
          const pos=photo.getBoundingClientRect(),box=page.getBoundingClientRect();
          if(pos.bottom>box.bottom || pos.top<box.top)page.scrollTop+=pos.top-box.top-(box.height-pos.height)/2;
          await Promise.all([
          move(photo,'opacity',forward?'1':'0',280),
          move(border,'opacity',forward?'0':'1',280)
        ]);
        }
        for(const page of imageryPages)page.scrollTop=0;
      }else if(beat===18){
        const title=illustrations.querySelector('h2');
        if(forward){
          illustrations.hidden=false;
          await move(imagery,'transform','translateX(-102%)',550);
          imagery.hidden=true;
          await move(title,'opacity','1',320);
        }else{
          imagery.hidden=false;
          await move(imagery,'transform','translateX(0)',530);
          illustrations.hidden=true;
          title.style.opacity='0';
        }
      }
      step+=forward?1:-1;
    }
    moving=false;
  }
  prev.onclick=()=>navigate(-1);next.onclick=()=>navigate(1);
  document.addEventListener('keydown',e=>{
    if(e.target.closest('select')||e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight',' '].includes(e.key))return;
    e.preventDefault();if(!e.repeat)navigate(e.key==='ArrowLeft'?-1:1);
  });
  update();
}

