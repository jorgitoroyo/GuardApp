const C='guardapp-v2';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','data/catalogo.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Página y datos (.json): primero la red (3 s máx.) para ver siempre lo último; si no hay internet, lo guardado.
// Íconos y demás: lo guardado al instante y se actualiza en segundo plano.
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const fresco=/(\/|\.html|\.json)$/.test(new URL(r.url).pathname);
  e.respondWith(caches.open(C).then(async c=>{
    if(fresco){
      try{const res=await Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,3000))]);if(res.ok)c.put(r,res.clone());return res}
      catch(x){return (await c.match(r,{ignoreSearch:true}))||fetch(r)}
    }
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
