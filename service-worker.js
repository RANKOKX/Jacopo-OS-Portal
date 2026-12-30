// Fichier généré par « node tools/build-sw.mjs ». Relancez la commande après toute modification du site.
const VERSION = 'jacopo-os-41-73f3a14c7f';
const CORE = [
 "./",
 "./assets/icons/apps/browser.svg",
 "./assets/icons/apps/calculator.svg",
 "./assets/icons/apps/calendar.svg",
 "./assets/icons/apps/clock.svg",
 "./assets/icons/apps/explorer.svg",
 "./assets/icons/apps/jacopo-draw.svg",
 "./assets/icons/apps/jacopo-pack.svg",
 "./assets/icons/apps/jacopo-pdf.svg",
 "./assets/icons/apps/jacopo-sheet.svg",
 "./assets/icons/apps/jacopo-slides.svg",
 "./assets/icons/apps/jacopo-text.svg",
 "./assets/icons/apps/jacopo-video.svg",
 "./assets/icons/apps/music.svg",
 "./assets/icons/apps/notes.svg",
 "./assets/icons/apps/notifications.svg",
 "./assets/icons/apps/photos.svg",
 "./assets/icons/apps/preview.svg",
 "./assets/icons/apps/reminders.svg",
 "./assets/icons/apps/settings.svg",
 "./assets/icons/apps/shop.svg",
 "./assets/icons/apps/studio-photo.svg",
 "./assets/icons/apps/terminal.svg",
 "./assets/icons/apps/translator.svg",
 "./assets/icons/apps/trash-full.svg",
 "./assets/icons/apps/trash.svg",
 "./assets/icons/apps/wallet.svg",
 "./assets/icons/apps/weather.svg",
 "./assets/icons/jacopo-mark.svg",
 "./assets/icons/jacopo-pwa-192.png",
 "./assets/icons/jacopo-pwa-512.png",
 "./assets/wallpapers/golden-gate-sunset.jpg",
 "./assets/wallpapers/thumbs/big-sur-fog.jpg",
 "./assets/wallpapers/thumbs/big-sur-mcway-falls.jpg",
 "./assets/wallpapers/thumbs/golden-gate-bay.jpg",
 "./assets/wallpapers/thumbs/golden-gate-sunset.jpg",
 "./assets/wallpapers/thumbs/yosemite-valley.jpg",
 "./firebase-config.js",
 "./google-drive-config.js",
 "./index.html",
 "./manifest.webmanifest",
 "./os/apps/browser.js",
 "./os/apps/calculator.js",
 "./os/apps/calendar.js",
 "./os/apps/clock.js",
 "./os/apps/finder.js",
 "./os/apps/kit.js",
 "./os/apps/music.js",
 "./os/apps/notes.js",
 "./os/apps/photos.js",
 "./os/apps/preview.js",
 "./os/apps/reminders.js",
 "./os/apps/settings.js",
 "./os/apps/shop.js",
 "./os/apps/studio.js",
 "./os/apps/terminal.js",
 "./os/apps/translator.js",
 "./os/apps/wallet.js",
 "./os/apps/weather.js",
 "./os/barcode.js",
 "./os/bridge.js",
 "./os/css/apps.css",
 "./os/css/shell.css",
 "./os/css/system.css",
 "./os/desktop.js",
 "./os/dnd.js",
 "./os/drive.js",
 "./os/files.js",
 "./os/glass.js",
 "./os/icons.js",
 "./os/ics.js",
 "./os/itemmenu.js",
 "./os/lock.js",
 "./os/main.js",
 "./os/meteo.js",
 "./os/notify.js",
 "./os/open.js",
 "./os/panels.js",
 "./os/player.js",
 "./os/quicklook.js",
 "./os/registry.js",
 "./os/session.js",
 "./os/shell.js",
 "./os/smart.js",
 "./os/sound.js",
 "./os/store.js",
 "./os/theme.js",
 "./os/timers.js",
 "./os/ui.js",
 "./os/wm.js"
];
const LIBS = 'jacopo-os-libs-1'; // bibliothèques à version fixe (SDK Firebase, moteurs bureautiques) : gardées après la première utilisation

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION); await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('jacopo-os-') && ![VERSION, LIBS].includes(k)) await caches.delete(k); await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
const net = (r, ms) => Promise.race([fetch(r), new Promise((_, j) => setTimeout(j, ms, new Error('lent')))]);
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'cdn.jsdelivr.net' || u.href.startsWith('https://www.gstatic.com/firebasejs/')) { e.respondWith((async () => { const c = await caches.open(LIBS), hit = await c.match(r); if (hit) return hit; const n = await fetch(r); if (n.ok) c.put(r, n.clone()); return n; })()); return; }
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return; // données Firebase, Drive, etc. : jamais mis en cache ici
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    if (r.mode === 'navigate') { try { return await net(r, 3000); } catch { return await c.match(r, { ignoreSearch: true }) || (u.pathname.endsWith('.html') ? null : await c.match('./index.html')) || fetch(r); } }
    const hit = await c.match(r, { ignoreSearch: true }); if (hit) return hit; // même version pour tous les fichiers : pas de mélange
    const n = await fetch(r); if (n.ok && n.status === 200) c.put(r, n.clone()); return n;
  })());
});
