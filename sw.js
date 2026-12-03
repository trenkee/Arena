const C='arena-v4-1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))))});
function lastVisit(){return new Promise(res=>{try{const r=indexedDB.open('arena',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');
 r.onsuccess=()=>{try{const g=r.result.transaction('b').objectStore('b').get('meta:lastVisit');g.onsuccess=()=>res(g.result||0);g.onerror=()=>res(0)}catch(e){res(0)}};r.onerror=()=>res(0)}catch(e){res(0)}})}
self.addEventListener('periodicsync',e=>{if(e.tag!=='arena-daily')return;
 e.waitUntil(lastVisit().then(t=>{if(Date.now()-t<16*3600e3)return;return self.registration.showNotification('Арена',{body:'Загляни в Арену',icon:'icon-192.png',tag:'arena-daily'})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus'in c)return c.focus()}return clients.openWindow('./')}))});
