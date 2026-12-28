const CACHE_NAME = 'rotina-pwa-v240';
const ASSETS = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE_NAME).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))));
 self.skipWaiting();
});
self.addEventListener('activate',e=>{
 e.waitUntil(
  caches.keys()
   .then(ks=>Promise.all(ks.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))))
   .then(()=>self.clients.claim())
 );
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;
 const ehPagina=e.request.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname.endsWith('/');
 if(ehPagina){
  // rede primeiro: nunca prende em bundle antigo; offline cai pro cache
  e.respondWith(fetch(e.request).then(r=>{
    if(r&&r.ok){
     const copia=r.clone();
     caches.open(CACHE_NAME).then(c=>c.put('./index.html',copia));
    }
    return r;
   }).catch(()=>caches.match('./index.html')));
  return;
 }
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(r=>{
   if(r&&r.status===200){const copia=r.clone();caches.open(CACHE_NAME).then(c=>c.put(e.request,copia));}
   return r;
  })));
});
