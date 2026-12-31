const C='angee-v2',F=['./','index.html','rivalidade.js','manifest.json','icon-192.png','icon-512.png',...Array.from(['pingo','biscoito','nuvem','toto','faisca','luma','astro','safira'],n=>'assets/'+n+'.webp')];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('angee-')&&k!==C).map(k=>caches.delete(k)));await clients.claim()})()));
// Internet primeiro; sem internet, usa a cópia salva.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
