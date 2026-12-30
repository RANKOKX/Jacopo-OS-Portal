// Point d'entrée de Jacopo OS 41.
import { h, $, isMobile, debounce, closeMenus } from './ui.js';
import { S, on } from './store.js';
import { mountMenubar, mountDock, showDesktop } from './shell.js';
import { mountDesktop } from './desktop.js';
import { start, lock, isLocked } from './session.js';
import { W, open, close, minimize, fullscreen, tile, maximize, cycle, reopen, switchSpace } from './wm.js';
import * as P from './panels.js';
import { applyTheme } from './theme.js';
import { loadGis } from './drive.js';
import { notify } from './notify.js';

const form = matchMedia('(max-width: 760px), (max-height: 480px) and (pointer: coarse)'), setForm = () => document.body.classList.toggle('mobile', form.matches); setForm(); form.addEventListener('change', () => { setForm(); dispatchEvent(new Event('resize')); });
applyTheme();
start(async () => {
  const shell = $('#shell') || document.body.appendChild(h('div')); shell.id = 'shell'; const wall = h('div'); wall.id = 'wall'; const dock = mountDock();
  shell.replaceChildren(wall, ...mountDesktop(), mountMenubar(), dock); applyTheme(); loadGis(); keys(); corners(); await reopen();
  if (!S.prefs.seen41) { import('./store.js').then(m => m.setPrefs({ seen41: true })); setTimeout(() => notify('Jacopo OS 41', 'Nouveau bureau, nouvelles apps. Vos données sont inchangées.', { icon: 'star', transient: true, actions: [['Raccourcis', P.shortcuts]] }), 900); }
});
function keys() {
  addEventListener('keydown', e => {
    if (isLocked() || document.querySelector('.veil')) return; const m = e.ctrlKey || e.metaKey, typing = e.target.closest?.('input,textarea,[contenteditable=true]'), w = W.active, hit = f => { e.preventDefault(); e.stopPropagation(); closeMenus(); f(); };
    if (m && !e.altKey && !e.shiftKey && e.code === 'KeyK' || (e.altKey && e.code === 'Space')) return hit(P.spotlight);
    if (e.key === 'F4') return hit(P.launchpad); if (e.key === 'F3' || (e.ctrlKey && e.key === 'ArrowUp' && !typing)) return hit(P.missionControl); if (e.key === 'F11') return hit(showDesktop);
    if (e.ctrlKey && !e.altKey && !typing && e.key === 'ArrowLeft') return hit(() => switchSpace(W.space - 1)); if (e.ctrlKey && !e.altKey && !typing && e.key === 'ArrowRight') return hit(() => switchSpace(W.space + 1));
    if (m && e.key === ',') return hit(() => open('settings')); if (e.ctrlKey && e.altKey && e.code === 'KeyL') return hit(() => lock());
    if (e.altKey && !m) { const k = { KeyW: () => close(w), KeyM: () => minimize(w), Enter: () => fullscreen(w), KeyN: () => open('explorer', { fresh: true }), Backquote: () => cycle(e.shiftKey), ArrowLeft: typing ? 0 : () => tile(w, 'left'), ArrowRight: typing ? 0 : () => tile(w, 'right'), ArrowUp: typing ? 0 : () => maximize(w) }[e.code]; if (k && (w || ['KeyN', 'Backquote'].includes(e.code))) return hit(k); }
    if (e.key === '?' && !typing) return hit(P.shortcuts); if (e.key === 'Escape' && w?.full && !typing) return hit(() => fullscreen(w));
  }, true);
}
/** Coins actifs : lance une action quand le pointeur s'arrête dans un coin. */
function corners() { const A = { mission: P.missionControl, launchpad: P.launchpad, lock: () => lock(), desktop: showDesktop, notif: P.notificationCenter }; let t = 0, was = null; addEventListener('pointermove', e => { const c = S.prefs.hotCorners41; if (!c || e.pointerType !== 'mouse' || e.buttons) return; const k = (e.clientY < 3 ? 't' : e.clientY > innerHeight - 4 ? 'b' : '') + (e.clientX < 3 ? 'l' : e.clientX > innerWidth - 4 ? 'r' : ''); if (k === was) return; was = k; clearTimeout(t); if (k.length === 2 && A[c[k]]) t = setTimeout(A[c[k]], 260); }, { passive: true }); }
addEventListener('unhandledrejection', e => { console.error(e.reason); if (S.ready && e.reason?.code) import('./store.js').then(m => notify('Synchronisation', m.errorText(e.reason), { icon: 'warn', transient: true })); });
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('service-worker.js').then(r => r.addEventListener('updatefound', () => { const n = r.installing; n?.addEventListener('statechange', () => { if (n.state === 'installed' && navigator.serviceWorker.controller) notify('Mise à jour prête', 'Une nouvelle version de Jacopo OS est disponible.', { icon: 'refresh', sticky: true, actions: [['Relancer', () => { n.postMessage('skip'); location.reload(); }]] }); }); })).catch(() => {});
