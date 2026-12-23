/* Works offline. Pages: network first, so updates show up right away. Everything else: saved copy first. */
const C="fif-5d96c56e6883",F=["./", "cases.html", "img/bat.jpg", "img/bay.jpg", "img/blower.jpg", "img/brake.jpg", "img/car-black.jpg", "img/car-blue.jpg", "img/car-gold.jpg", "img/car-silver.jpg", "img/car-white.jpg", "img/coils.jpg", "img/cool.jpg", "img/dash.jpg", "img/drive.jpg", "img/filter.jpg", "img/icon-180.png", "img/icon-192.png", "img/icon-512.png", "img/lamp.jpg", "img/neg.jpg", "img/oilf.jpg", "img/pan.jpg", "img/plug.jpg", "img/ports.jpg", "img/pos.jpg", "img/rear.jpg", "img/tail.jpg", "img/tbulb.jpg", "img/throttle.jpg", "img/vent.jpg", "img/wheel.jpg", "index.html"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("fif-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(r.mode==="navigate")e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("./"))));
  else e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
