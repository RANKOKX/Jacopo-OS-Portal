// Génère service-worker.js : liste des fichiers du bureau + version calculée sur leur contenu.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
const root = new URL('..', import.meta.url).pathname, walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const rel = p => './' + relative(root, p).split('\\').join('/');
// Le moteur historique a ses propres styles « !important » : le ruban y est servi dans une couche CSS prioritaire.
const src = ['ribbon.css', 'engine.css'].map(f => readFileSync(join(root, 'studio/office', f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, ''), imp = src.replace(/\{([^{}]*)\}/g, (m, b) => '{' + b.replace(/(:[^;{}]+?)(\s*!important)?\s*(;|$)/g, (x, v, i, e) => /^:\s*$/.test(v) ? x : v + ' !important' + e) + '}');
writeFileSync(join(root, 'studio/office/ribbon.engine.css'), '/* Fichier généré par tools/build-sw.mjs depuis ribbon.css et engine.css. */\n@layer jos {\n:where(.rb, .rb-pop, .rb-back, .rb-dlg, .rb-status, .st-rail, .st-menu) :where(:not(svg, svg *, input[type=range], input[type=color], input[type=checkbox], [style])) { all: revert !important; box-sizing: border-box !important; }\n[hidden] { display: none !important; }\n' + imp + '\n}\n');
const core = ['index.html', 'manifest.webmanifest', 'firebase-config.js', 'google-drive-config.js'].map(f => join(root, f)).concat(walk(join(root, 'os')), walk(join(root, 'assets/icons')), walk(join(root, 'assets/wallpapers/thumbs')), [join(root, 'assets/wallpapers/golden-gate-sunset.jpg')]).sort();
const studio = walk(join(root, 'studio')), hash = createHash('sha256'); for (const f of [...core, ...studio]) hash.update(rel(f)).update(readFileSync(f)); const v = 'jacopo-os-41-' + hash.digest('hex').slice(0, 10);
writeFileSync(join(root, 'service-worker.js'), `// Fichier généré par « node tools/build-sw.mjs ». Relancez la commande après toute modification du site.
const VERSION = '${v}';
const CORE = ${JSON.stringify(['./', ...core.map(rel)], null, 1)};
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
`); console.log(v, core.length + 1, 'fichiers');
