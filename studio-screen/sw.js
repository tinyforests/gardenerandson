'use strict';
const CACHE='gardener-studio-screen-v37';
// Films live in their own cache so screen updates never trigger a fresh download.
const MEDIA='gardener-studio-media-v1';
const core=['./','index.html','player.js','player.js?v=35','chime.js?v=34','website-slides.js?v=33','website-slides.css','website-slides.css?v=33','playlist.json','photos.json',
  '../images/indigenous-forest-garden.webp',
  '../images/maylands-meadow.webp',
  '../images/victoria-grove-elevation.webp',
  '../images/natasha-tyson.webp',
  '../images/heirloom/heirloom-mont-albert-1.jpeg',
  '../presentation/maylands/fonts/AbrilFatface-Regular.ttf',
  '../presentation/maylands/fonts/Literata-Regular.woff2',
  '../presentation/maylands/fonts/Literata-Italic.woff2',
  '../presentation/maylands/fonts/IBMPlexSans-Regular.ttf',
  '../presentation/maylands/fonts/IBMPlexMono-Regular.ttf',
  '../presentation/maylands/images/hero.webp',
  '../presentation/maylands/images/texture.webp',
  '../presentation/maylands/images/habitat.webp'];
// Take over straight away: the studio tab stays open for days, so a waiting update would never apply.
self.addEventListener('install',event=>{self.skipWaiting();event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(core)));});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
/* Video: browsers ask for byte ranges, which the page cache can't store. Keep one full copy
   per film (downloaded once in the background) and answer range requests from it, so the film
   plays from the iMac itself and survives a dropped connection. */
async function film(event){
  const req=event.request,url=req.url.split('#')[0],media=await caches.open(MEDIA);
  const full=await media.match(url);
  if(!full){
    event.waitUntil(fetch(url).then(r=>r.ok&&r.status===200?media.put(url,r):null).catch(()=>{}));
    return fetch(req);
  }
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'');
  if(!range)return full;
  const blob=await full.blob(),start=+range[1],end=range[2]?Math.min(+range[2],blob.size-1):blob.size-1;
  if(start>=blob.size)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${blob.size}`}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':full.headers.get('Content-Type')||'video/mp4',
    'Content-Range':`bytes ${start}-${end}/${blob.size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  if(/\.mp4$/i.test(new URL(event.request.url).pathname))return event.respondWith(film(event));
  if(event.request.headers.has('range'))return;   // partial downloads can't be cached; let the browser handle them
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(event.request,{signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('Fetch failed');if(response.status===200)await cache.put(event.request,response.clone());return response;}
    catch(error){const saved=await cache.match(event.request);if(saved)return saved;throw error;}
  })());
});
