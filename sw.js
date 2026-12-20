/* Cache names include the publication scope so unrelated GitHub Pages apps are untouched. */
const PREFIX='mi-ritmo:'+self.registration.scope+':';
const CACHE=PREFIX+'v2.0.0';
const ASSETS=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const absolute=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(CACHE);
   for(const path of ASSETS){
      const req=new Request(absolute(path),{cache:'reload'});
      const res=await fetch(req);
      if(!res.ok||res.redirected&&new URL(res.url).origin!==self.location.origin)throw Error('Un archivo no pudo descargarse: '+path);
      await cache.put(absolute(path),res);
   }
   await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
   event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(absolute('./index.html')))||(await cache.match(absolute('./')))||fetch(req)})());
   return;
 }
 const key=ASSETS.map(absolute).find(x=>x===url.href);
 if(key)event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(key))||fetch(req)})());
});
