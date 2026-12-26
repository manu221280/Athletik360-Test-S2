const PREFIX='a360-test-';
const CACHE=PREFIX+'2026-12-26-s2b';
const ASSETS=['./','./testdateien.js','./build.js?v=2026-12-26-s2b','./index.html','./storage-v2.js?v=2026-12-26-s2b','./sources.js?v=2026-12-26-s2b','./domain/energy.js?v=2026-12-26-s2b','./domain/trend.js?v=2026-12-26-s2b','./domain/progress.js?v=2026-12-26-s2b','./domain/macros.js?v=2026-12-26-s2b','./domain/gymrun.js?v=2026-12-26-s2b','./domain/body.js?v=2026-12-26-s2b','./domain/training.js?v=2026-12-26-s2b','./domain/sets.js?v=2026-12-26-s2b','./domain/muscles.js?v=2026-12-26-s2b','./domain/strength.js?v=2026-12-26-s2b','./domain/ramp.js?v=2026-12-26-s2b','./domain/swap.js?v=2026-12-26-s2b','./domain/sportblock.js?v=2026-12-26-s2b','./domain/workouts.js?v=2026-12-26-s2b','./domain/load.js?v=2026-12-26-s2b','./domain/dayneed.js?v=2026-12-26-s2b','./domain/season.js?v=2026-12-26-s2b','./domain/regeneration.js?v=2026-12-26-s2b','./domain/readiness.js?v=2026-12-26-s2b','./domain/stats.js?v=2026-12-26-s2b','./domain/goal.js?v=2026-12-26-s2b','./domain/backup.js?v=2026-12-26-s2b','./engine/safety.js?v=2026-12-26-s2b','./engine/rules/energy.js?v=2026-12-26-s2b','./engine/resolver.js?v=2026-12-26-s2b','./engine/explain.js?v=2026-12-26-s2b','./engine/context.js?v=2026-12-26-s2b','./ui/nutrition.js?v=2026-12-26-s2b','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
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
