const PREFIX='a360-test-';
const CACHE=PREFIX+'2027-01-02-e3';
const ASSETS=['./','./testdateien.js','./build.js?v=2027-01-02-e3','./index.html','./storage-v2.js?v=2027-01-02-e3','./sources.js?v=2027-01-02-e3','./domain/energy.js?v=2027-01-02-e3','./domain/trend.js?v=2027-01-02-e3','./domain/progress.js?v=2027-01-02-e3','./domain/macros.js?v=2027-01-02-e3','./domain/gymrun.js?v=2027-01-02-e3','./domain/body.js?v=2027-01-02-e3','./domain/training.js?v=2027-01-02-e3','./domain/sets.js?v=2027-01-02-e3','./domain/muscles.js?v=2027-01-02-e3','./domain/strength.js?v=2027-01-02-e3','./domain/ramp.js?v=2027-01-02-e3','./domain/swap.js?v=2027-01-02-e3','./domain/sportblock.js?v=2027-01-02-e3','./domain/workouts.js?v=2027-01-02-e3','./domain/load.js?v=2027-01-02-e3','./domain/dayneed.js?v=2027-01-02-e3','./domain/weekplan.js?v=2027-01-02-e3','./domain/season.js?v=2027-01-02-e3','./domain/regeneration.js?v=2027-01-02-e3','./domain/readiness.js?v=2027-01-02-e3','./domain/stats.js?v=2027-01-02-e3','./domain/goal.js?v=2027-01-02-e3','./domain/backup.js?v=2027-01-02-e3','./engine/safety.js?v=2027-01-02-e3','./engine/rules/energy.js?v=2027-01-02-e3','./engine/resolver.js?v=2027-01-02-e3','./engine/explain.js?v=2027-01-02-e3','./engine/context.js?v=2027-01-02-e3','./ui/nutrition.js?v=2027-01-02-e3','./manifest.webmanifest','./icon-192.png','./icon-512.png','./fonts/montserrat-latin-400-normal.woff2','./fonts/montserrat-latin-600-normal.woff2','./fonts/montserrat-latin-700-normal.woff2','./fonts/montserrat-latin-800-normal.woff2','./fonts/OFL.txt','./fonts/OFL-Inter.txt','./fonts/inter-latin-400-normal.woff2','./fonts/inter-latin-600-normal.woff2','./fonts/inter-latin-700-normal.woff2'];
self.addEventListener('install', event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))),self.clients.claim()]))});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 const req=event.request;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).then(resp=>{if(resp.ok){const copy=resp.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}return resp}).catch(()=>caches.open(CACHE).then(c=>c.match(req).then(r=>r||c.match('./index.html')))));
 }else{
  event.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(cached=>cached||fetch(req)));
 }
});
