'use strict';
const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
// Live pages a 'live' slide may show — a fixed list, never a URL from the playlist.
const LIVE_PAGES = {
  lookups:   'https://ecologicalregistry.org/studio/lookups',
  registry:  'https://ecologicalregistry.org/studio/registry',
  boroondara:'https://ecologicalregistry.org/studio/boroondara',
  flowering: 'https://ecologicalregistry.org/studio/flowering',
  signals:   'https://ecologicalregistry.org/studio/signals',
  weather:   'live/weather.html',
  plantsofplace: 'https://plantsofplace.com/',
};
let playlist = {version:'fallback',slides:[{type:'brand',duration:20}]};
let pending = null, position = 0, timer, paused = false, refreshing = false;
const text = (tag, value, className) => {
  const el = document.createElement(tag);
  el.textContent = value; if (className) el.className = className; return el;
};
function validate(data, allowEmpty = false) {
  if (!data || typeof data.version !== 'string' || !Array.isArray(data.slides) || (!allowEmpty && !data.slides.length) || data.slides.length > 100) throw Error('Invalid playlist');
  for (const s of data.slides) {
    if (!['brand','statement','image','website','live','video'].includes(s.type) || !Number.isFinite(s.duration) || s.duration < 8 || s.duration > 120) throw Error('Invalid slide');
    if (!['brand','live','video'].includes(s.type) && (typeof s.title !== 'string' || s.title.length > 110)) throw Error('Title too long');
    if (s.label && (typeof s.label !== 'string' || s.label.length > 90)) throw Error('Label too long');
    if (s.imageSide !== undefined && !['left','right'].includes(s.imageSide)) throw Error('Invalid image side');
    if (s.type === 'website') validateWebsiteSlide(s);
    if (s.type === 'live' && !Object.hasOwn(LIVE_PAGES, s.page)) throw Error('Unknown live page');
    if (s.type === 'video') {
      const url = new URL(s.video, location.href);
      if (url.origin !== location.origin || !/\.mp4$/i.test(url.pathname) || typeof s.alt !== 'string' || !s.alt) throw Error('Use a local video with alt text');
      if (s.sound !== undefined && typeof s.sound !== 'boolean') throw Error('Invalid video sound');
    }
    if (s.edition !== undefined && s.edition !== 'film') throw Error('Unknown edition');
    if (s.source !== undefined || s.excerpt !== undefined) throw Error('Journal slides are disabled');
    if (s.type === 'image' || s.image !== undefined) {
      if (s.type !== 'image' && s.type !== 'website') throw Error('Invalid slide image');
      const url = new URL(s.image, location.href);
      if (url.origin !== location.origin || !/\.(webp|jpe?g|png)$/i.test(url.pathname) || typeof s.alt !== 'string' || !s.alt) throw Error('Use a local image with alt text');
    }
  }
  return data;
}
// Two editions from one playlist: /studio-screen/ (standard) and /studio-screen/?film, which also
// plays slides marked "edition": "film". Each edition keeps its own saved rotation.
const EDITION = /[?&]film(?:[=&]|$)/.test((typeof location !== 'undefined' && location.search) || '') ? 'film' : 'standard';
const SAVED = EDITION === 'film' ? 'studio-playlist-film' : 'studio-playlist';
function withoutJournal(data) {
  if (!data || !Array.isArray(data.slides)) throw Error('Invalid playlist');
  return validate({...data, slides:data.slides.filter(slide => !slide?.source && !slide?.excerpt && (!slide?.edition || slide.edition === EDITION))});
}
function compose(base, photos) {
  return validate({version:['display-4',EDITION,base.version,photos.version].join('|'),slides:[...base.slides,...photos.slides]});
}
async function prepare(data) {
  await Promise.all(data.slides.filter(s=>s.image).map(s=>new Promise((resolve,reject)=>{
    const img = new Image(); const timeout = setTimeout(()=>reject(Error('Image timeout')),15000);
    img.onload=()=>{clearTimeout(timeout);resolve();}; img.onerror=()=>{clearTimeout(timeout);reject(Error('Image unavailable'));}; img.src=s.image;
  })));
}
function render() {
  const s = playlist.slides[position];
  document.querySelector('main').style.background = s.dark || s.type === 'image' ? 'var(--green)' : 'var(--beige)';
  const section = document.createElement('section'); section.className='slide'+(s.dark?' dark':'')+(s.type==='image'?' image':'');
  if (s.type === 'website') renderWebsite(s, section);
  else if (s.type === 'live') {
    // A live, data-driven page shown in a frame. The page paces itself to the slide length (?d=).
    // Registry pages are served from ecologicalregistry.org so the ledger and the
    // referrer-restricted lookup sheet are read from their own origin.
    section.classList.add('dark','live');
    const frame=document.createElement('iframe');
    frame.src=`${LIVE_PAGES[s.page]}?d=${s.duration}${s.page==='lookups'?`&n=${Math.max(10,Math.floor((s.duration-24)/4))}&s=4`:''}`;
    frame.title=s.alt||'Live studio data';frame.setAttribute('tabindex','-1');
    frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    section.append(frame);
  }
  else if (s.type === 'video') {
    // Full-bleed film. Silent unless the playlist sets "sound": true. Starts from the top each
    // time; the slide's duration should match the film's length.
    section.classList.add('dark','video');
    const v=document.createElement('video');
    v.src=s.video; v.muted=!s.sound; v.autoplay=true; v.playsInline=true; v.preload='auto';
    v.setAttribute('aria-label',s.alt); v.setAttribute('tabindex','-1');
    section.append(v);
    // A film that can't load moves straight on rather than leaving the window black.
    v.addEventListener?.('error',()=>{if(playlist.slides[position]===s)advance(1);},{once:true});
    const p=v.play?.(); if(p&&p.catch)p.catch(()=>{ v.muted=true; v.play?.(); });   // fall back to silent if sound is blocked
  }
  else if (s.type==='image') {
    section.classList.add('side-image','image-' + (s.imageSide || 'left'));

    const img=document.createElement('img'); img.src=s.image;img.alt=s.alt;section.append(img);
    const caption=document.createElement('div');caption.className='caption';caption.append(text('p',s.label||'Gardener & Son','label'),text('h2',s.title));section.append(caption);
  } else {

    if(s.type==='brand'){
      const h=document.createElement('h1');h.append(text('span','Ecological gardens.'));
      const middle=document.createElement('span');middle.append(text('em','Heirloom objects.'));h.append(middle,text('span','Living systems.'));section.append(h);
    }else {
      section.append(text('p',s.label||'Gardener & Son','label'),text('h2',s.title));
    }
    section.append(text('p','Ecological design studio · Melbourne','footer'));
  }
  const old=stage.lastElementChild;stage.append(section);fitSlideLeading(section);requestAnimationFrame(()=>requestAnimationFrame(()=>section.classList.add('active')));
  if(old){old.classList.remove('active');old.setAttribute('aria-hidden','true');setTimeout(()=>old.remove(),1500);}
  schedule();
}
function schedule(){clearTimeout(timer);if(!paused)timer=setTimeout(()=>advance(1),playlist.slides[position].duration*1000);}
function advance(direction){
  if(direction===1 && position===playlist.slides.length-1 && pending){playlist=pending;pending=null;position=0;}
  else position=(position+direction+playlist.slides.length)%playlist.slides.length;
  // Live slides need the network; skip them while offline so the window never shows an error page.
  if(playlist.slides[position].type==='live' && navigator.onLine===false && playlist.slides.some(x=>x.type!=='live'))return advance(direction);
  render();
}
async function refresh(){
  if(refreshing)return;refreshing=true;
  try{
    const response=await fetch('playlist.json',{cache:'no-store',signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw Error('Playlist unavailable');
    const base=withoutJournal(await response.json());
    const photoResponse=await fetch('photos.json',{cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!photoResponse.ok)throw Error('Photos unavailable');
    const photos=validate(await photoResponse.json(), true);
    const data=compose(base, photos);
    await prepare(data);
    if(data.version!==playlist.version){pending=data;try{localStorage.setItem(SAVED,JSON.stringify(data));}catch{}}
    status.textContent='Playlist ready · checks every 5 minutes';
  }catch{status.textContent='Keeping saved rotation · retrying automatically';}
  finally{refreshing=false;}
}
document.querySelector('#previous').onclick=()=>advance(-1);
document.querySelector('#next').onclick=()=>advance(1);
document.querySelector('#pause').onclick=()=>{paused=!paused;document.querySelector('#pause').textContent=paused?'Play':'Pause';schedule();};
document.querySelector('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{status.textContent='Use your browser’s fullscreen command';}};
document.addEventListener('keydown',e=>{if(e.target.closest('button'))return;if(e.key==='ArrowRight')advance(1);if(e.key==='ArrowLeft')advance(-1);if(e.code==='Space'){e.preventDefault();document.querySelector('#pause').click();}if(e.key.toLowerCase()==='f')document.querySelector('#fullscreen').click();});
let hide;function controls(){document.body.classList.add('controls');clearTimeout(hide);hide=setTimeout(()=>document.body.classList.remove('controls'),4000);}document.addEventListener('pointermove',controls);document.addEventListener('keydown',controls);controls();
// Fill the whole screen whatever its shape: scale so a 1920×1080 design fits, then grow the
// stage in the spare direction so slides run edge to edge instead of leaving bands.
function resize(){const m=document.querySelector("main"),w=m.clientWidth,h=m.clientHeight,k=Math.min(w/1920,h/1080);
  stage.style.width=`${w/k}px`;stage.style.height=`${h/k}px`;stage.style.transform=`scale(${k})`;}addEventListener('resize',resize);resize();
(async()=>{
  // Cache installation is optional: a missing cached asset must never block playback or refresh.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
  try{const saved=localStorage.getItem(SAVED);if(saved){const data=withoutJournal(JSON.parse(saved));await prepare(data);playlist=data;position=0;}}catch{}
  await refresh();if(pending){playlist=pending;pending=null;position=0;}
  render();
  setInterval(refresh,300000);addEventListener('online',refresh);
})();
