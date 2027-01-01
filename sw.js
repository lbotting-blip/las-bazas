// Con internet usa siempre la última versión; sin internet, la guardada.
const V='basas-dcf703459f',FILES=["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/familjen-grotesk.woff2", "fonts/reenie-beanie.woff2"];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('basas-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(V);const nav=r.mode==='navigate';
    try{const x=await fetch(r,{cache:'no-cache',signal:AbortSignal.timeout(4000)});if(x.ok)return x}catch{}
    return await c.match(nav?'./':r)||fetch(r)})())});
