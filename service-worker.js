const VERSION='jacopo-os-v7-shell';
const SHELL=['./','./index.html','./styles.css?v=7.0','./assets/golden-gate-tokens.css?v=7.0','./app.js?v=7.0','./firebase-config.js?v=7.0','./google-drive-config.js?v=7.0','./assets/gg-wallpaper.js?v=7.0','./assets/gg-window-drag.js?v=7.0','./assets/icons/jacopo-mark.svg','./assets/icons/jacopo-pwa-192.png','./assets/icons/jacopo-pwa-512.png','./manifest.webmanifest?v=7.0'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(VERSION);for(const path of SHELL){try{await cache.add(new Request(new URL(path,self.registration.scope),{cache:'reload'}));}catch(error){console.warn('Ressource hors cache:',path,error);}}await self.skipWaiting();})());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('jacopo-os-')&&key!==VERSION)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  const cached=await cache.match(req,{ignoreSearch:true});
  try{const response=await fetch(req);if(response.ok&&req.destination!=='document')cache.put(req,response.clone());return response;}
  catch(error){if(cached)return cached;if(req.mode==='navigate'){const shell=await cache.match(new URL('./index.html',self.registration.scope));if(shell)return shell;}return new Response('Connexion indisponible. Connectez-vous au réseau pour utiliser les services cloud.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
 })());
});
