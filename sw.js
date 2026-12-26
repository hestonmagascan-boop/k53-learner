const C='k53-v2',F=['./','index.html','config.js','sb.js','stats.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Network first, so updates arrive; saved copy when offline.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('.supabase.co'))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request)))});
