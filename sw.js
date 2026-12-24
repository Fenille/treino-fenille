const CACHE = 'treino-fenille-v2.2.0';
const ASSETS=['./','./index.html','./style.css?v=2.2','./app.js?v=2.2','./catalog.js?v=2.2','./animations.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable.png','./exercicios/incline-machine.webp','./exercicios/dumbbell-press.webp','./exercicios/lat-pulldown.webp','./exercicios/cable-row.webp','./exercicios/lateral-raise.webp','./exercicios/front-raise.webp','./exercicios/alternating-curl.webp','./exercicios/ez-pushdown.webp','./exercicios/decline-crunch.webp','./exercicios/leg-press.webp','./exercicios/hack-squat.webp','./exercicios/leg-extension.webp','./exercicios/lying-curl.webp','./exercicios/standing-calf.webp','./exercicios/machine-crunch.webp','./exercicios/flat-machine.webp','./exercicios/pec-deck.webp','./exercicios/neutral-pulldown.webp','./exercicios/supported-row.webp','./exercicios/reverse-fly.webp','./exercicios/cable-curl.webp','./exercicios/rope-pushdown.webp','./exercicios/seated-curl.webp','./exercicios/hip-thrust.webp','./exercicios/hip-abduction.webp','./exercicios/seated-calf.webp','./exercicios/floor-crunch.webp','./exercicios/free-squat.webp','./exercicios/single-leg-calf.webp','./exercicios/rower-crunch.webp','./exercicios/single-dumbbell-row.webp','./exercicios/romanian-deadlift.webp','./exercicios/bulgarian-split.webp','./exercicios/sumo-goblet.webp','./exercicios/glute-kickback.webp','./exercicios/glute-bridge.webp','./exercicios/forward-lunge.webp','./exercicios/shoulder-press.webp','./exercicios/hammer-curl.webp','./exercicios/pushup.webp','./exercicios/assisted-pullup.webp','./exercicios/plank.webp','./exercicios/side-plank.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE && (k.startsWith('treino-fenille')||k.startsWith('fenille-treino'))).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  // Fetch canonical index without redirects, never cache redirected responses.
  const canonical=new URL('./index.html',self.location.href);
  e.respondWith(fetch(canonical.href,{cache:'no-store',redirect:'error'}).then(async r=>{if(!r.ok||r.redirected)throw Error('navigation');const cache=await caches.open(CACHE);await cache.put(canonical.href,r.clone());return r}).catch(async()=>{const cache=await caches.open(CACHE);return await cache.match(canonical.href)||Response.error()}));return;
 }
 if(!ASSETS.some(a=>new URL(a,self.location.href).href===u.href))return;
 e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(req);if(hit&&!hit.redirected)return hit;const r=await fetch(req);if(r.ok&&!r.redirected)await c.put(req,r.clone());return r}));
});
