/* Job Tracker – Service Worker
   - Eigene Dateien: erst Netz (max. 4 s), sonst gespeicherte Version → Updates kommen sofort an
   - Bibliotheken: aus dem Speicher
   - Supabase-Anfragen werden NICHT gespeichert (Bewerbungen bleiben privat).
     Offline-Änderungen hält die App selbst zurück und schickt sie nach, sobald wieder Netz da ist. */
const P="jobtracker-",V=P+"v10";
const CORE=['./','index.html','shared/ios-nav.js','manifest.json','icon.svg','icon.png','apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/favicon-32.png'];
const EXTRA=["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js","https://cdn.jsdelivr.net/npm/alpinejs@3.14.1/dist/cdn.min.js"];
const CDN=/cdn\.jsdelivr\.net/;
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE);await Promise.allSettled(EXTRA.map(u=>c.add(u)));await self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(P)&&k!==V)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.protocol!=='https:'&&u.protocol!=='http:')return;
  let s=null;
  if(u.origin===location.origin){if(!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;s='nf';}
  else if(CDN.test(u.host))s='cf';
  if(s)e.respondWith(handle(r,s));
});
async function handle(r,s){
  const c=await caches.open(V);
  const nav=r.mode==='navigate';
  const hit=await c.match(r,{ignoreSearch:nav});
  const net=()=>fetch(r).then(async res=>{if(res.ok||res.type==='opaque')await c.put(r,res.clone());return res;});
  if(s==='cf')return hit||net();
  try{return await Promise.race([net(),new Promise((_,j)=>setTimeout(j,4000))]);}
  catch(_){return hit||(nav?await c.match('index.html'):null)||Response.error();}
}
