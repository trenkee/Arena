const C='arena-v11-16';
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png",...["unbounded","manrope","cormorant"].flatMap(f=>["cyrillic","latin"].map(x=>`./fonts/${f}-${x}.woff2`))];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('arena-v')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function timeout(ms){return new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const cached=await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await caches.match('./index.html'):null);
  try{const r=await Promise.race([fetch(e.request),timeout(cached?4000:15000)]);if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}
  catch(err){if(cached)return cached;throw err}})())});
function lastVisit(){return new Promise(res=>{try{const r=indexedDB.open('arena',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');
 r.onsuccess=()=>{try{const g=r.result.transaction('b').objectStore('b').get('meta:lastVisit');g.onsuccess=()=>res(g.result||0);g.onerror=()=>res(0)}catch(e){res(0)}};r.onerror=()=>res(0)}catch(e){res(0)}})}
self.addEventListener('periodicsync',e=>{if(e.tag!=='arena-daily')return;
 e.waitUntil(lastVisit().then(t=>{if(Date.now()-t<16*3600e3)return;return self.registration.showNotification('Арена',{body:'Загляни в Арену',icon:'icon-192.png',tag:'arena-daily'})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus'in c)return c.focus()}return clients.openWindow('./')}))});
