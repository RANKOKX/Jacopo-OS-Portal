const VERSION='jacopo-os-v25-shell';
const SHELL=[
 './','./index.html','./privacy.html','./styles.css?v=25.0','./assets/golden-gate-tokens.css?v=25.0','./assets/v10-golden-gate.css?v=25.0','./assets/v11-golden-gate.css?v=25.0',
 './assets/v12-golden-gate.css?v=25.0','./assets/v12-document-formats.js?v=25.0',
 './assets/v13-workspace.js?v=25.0','./assets/v13-golden-gate.css?v=25.0',
 './assets/v14-workspace.js?v=25.0','./assets/v14-golden-gate.css?v=25.0',
 './assets/v15-workspace.js?v=25.0','./assets/v15-golden-gate.css?v=25.0',
 './assets/v16-workspace.js?v=25.0','./assets/v16-golden-gate.css?v=25.0',
 './assets/v17-workspace.js?v=25.0','./assets/v17-golden-gate.css?v=25.0',
 './assets/v18-workspace.js?v=25.0','./assets/v18-golden-gate.css?v=25.0',
 './assets/v19-workspace.js?v=25.0','./assets/v19-golden-gate.css?v=25.0',
 './assets/v20-workspace.js?v=25.0','./assets/v20-golden-gate.css?v=25.0',
 './assets/v21-workspace.js?v=25.0','./assets/v21-golden-gate.css?v=25.0',
 './assets/v22-workspace.js?v=23.0','./assets/v22-golden-gate.css?v=25.0',
 './assets/v23-workspace.js?v=24.0','./assets/v23-golden-gate.css?v=25.0',
 './assets/v24-workspace.js?v=25.0','./assets/v24-golden-gate.css?v=25.0',
 './assets/v25-workspace.js?v=25.0','./assets/v25-golden-gate.css?v=25.0',
 './assets/v13-workspace.js?v=19.0','./assets/v14-workspace.js?v=19.0','./assets/v15-workspace.js?v=19.0','./assets/v17-workspace.js?v=19.0',
 './assets/v20-workspace.js?v=21.0','./assets/v21-workspace.js?v=22.0',
 './app.js?v=25.0','./firebase-config.js?v=25.0','./google-drive-config.js?v=25.0',
 './assets/gg-wallpaper.js?v=25.0','./assets/gg-window-drag.js?v=25.0',
 './assets/icons/jacopo-mark.svg','./assets/icons/jacopo-pwa-192.png','./assets/icons/jacopo-pwa-512.png',
 './assets/icons/apps/browser.svg',
 './assets/icons/apps/calculator.svg',
 './assets/icons/apps/calendar.svg',
 './assets/icons/apps/clock.svg',
 './assets/icons/apps/explorer.svg',
 './assets/icons/apps/jacopo-draw.svg',
 './assets/icons/apps/jacopo-pack.svg',
 './assets/icons/apps/jacopo-pdf.svg',
 './assets/icons/apps/jacopo-sheet.svg',
 './assets/icons/apps/jacopo-slides.svg',
 './assets/icons/apps/jacopo-text.svg',
 './assets/icons/apps/jacopo-video.svg',
 './assets/icons/apps/music.svg',
 './assets/icons/apps/notes.svg',
 './assets/icons/apps/notifications.svg',
 './assets/icons/apps/photos.svg',
 './assets/icons/apps/reminders.svg',
 './assets/icons/apps/settings.svg',
 './assets/icons/apps/shop.svg',
 './assets/icons/apps/studio-photo.svg',
 './assets/icons/apps/terminal.svg',
 './assets/icons/apps/translator.svg',
 './assets/icons/apps/trash.svg',
 './assets/icons/apps/wallet.svg',
 './assets/icons/apps/weather.svg',
 './manifest.webmanifest?v=25.0',
 './assets/wallpapers/golden-gate-sunset.jpg','./assets/wallpapers/golden-gate-bay.jpg',
 './assets/wallpapers/yosemite-valley.jpg','./assets/wallpapers/big-sur-mcway-falls.jpg','./assets/wallpapers/big-sur-fog.jpg',
 './assets/wallpapers/thumbs/golden-gate-sunset.jpg','./assets/wallpapers/thumbs/golden-gate-bay.jpg',
 './assets/wallpapers/thumbs/yosemite-valley.jpg','./assets/wallpapers/thumbs/big-sur-mcway-falls.jpg','./assets/wallpapers/thumbs/big-sur-fog.jpg'
];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(VERSION);for(const path of SHELL){try{await cache.add(new Request(new URL(path,self.registration.scope),{cache:'reload'}));}catch(error){console.warn('Ressource hors cache :',path,error);}}await self.skipWaiting();})());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('jacopo-os-')&&key!==VERSION)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION),cached=await cache.match(req,{ignoreSearch:true});
  try{const response=await fetch(req);if(response.ok&&req.destination!=='document')cache.put(req,response.clone());return response;}
  catch(error){if(cached)return cached;if(req.mode==='navigate'){const shell=await cache.match(new URL('./index.html',self.registration.scope));if(shell)return shell;}return new Response('Connexion indisponible. Connectez-vous au réseau pour utiliser les services cloud.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
 })());
});
