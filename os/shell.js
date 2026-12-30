// Barre des menus et Dock.
import { h, $, $$, fill, menu, closeMenus, drag, onContext, isMobile, calm, clamp, copy, dialog, eatClick } from './ui.js';
import { icon } from './icons.js';
import { S, on, emit, setPrefs, item, recents } from './store.js';
import { APPS, installed } from './registry.js';
import { appIcon, notify } from './notify.js';
import { driveReady, connectDrive, importFiles, trash } from './drive.js';
import { W, wins, open, find, focus, close, closeAll, minimize, restore, fullscreen, layoutItems, sideBySide, cycle, blurAll, visible } from './wm.js';
import { lens } from './glass.js';
import { accepts } from './files.js';
import { chime } from './sound.js';
import * as P from './panels.js';
import { lock } from './session.js';
import { openItem } from './open.js';
import { newFolder } from './desktop.js';

export const fmtTime = (d = new Date(), o = {}) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: S.prefs.timeFormat === '12', ...o });

/* ───────── Barre des menus ───────── */
const mod = /Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl ';
const editCmd = c => () => { const f = document.activeElement?.tagName === 'IFRAME' ? document.activeElement.contentDocument : document; f?.execCommand(c); };
export function systemMenu() {
  return [{ label: 'À propos de Jacopo OS', icon: 'info', action: about }, '-', { label: 'Réglages…', icon: 'gear', key: mod + ',', action: () => open('settings') }, { label: 'Shop…', icon: 'bag', action: () => open('shop') }, '-',
    { label: 'Éléments récents', icon: 'clock', sub: recents().slice(0, 10).map(i => ({ label: i.name, action: () => openItem(i.id) })).concat(recents().length ? [] : [{ label: 'Aucun élément', disabled: true }]) }, '-',
    { label: 'Verrouiller l’écran', icon: 'lock', key: 'Ctrl Alt L', action: () => lock() }, { label: 'Recharger Jacopo OS', icon: 'refresh', action: () => location.reload() }, { label: `Fermer la session de ${S.user?.displayName?.split(' ')[0] || 'ce compte'}…`, icon: 'logout', action: () => import('./session.js').then(m => m.askLogout()) }];
}
function menusFor(w) {
  const own = w?.menus?.() || {}, a = [];
  a.push([w ? w.A.name : 'Finder', w ? [{ label: `À propos de ${w.A.name}`, action: () => dialog({ title: w.A.name, message: `${w.A.desc || 'App intégrée'}\nJacopo OS 41`, ic: appIcon(w.app) }) }, '-', { label: `Masquer ${w.A.name}`, action: () => find(w.app).forEach(minimize) }, { label: 'Fermer toutes les fenêtres', action: () => find(w.app).forEach(x => close(x)) }] : [{ label: 'Nouvelle fenêtre Finder', action: () => open('explorer', { fresh: true }) }, { label: 'Réglages du bureau…', action: () => open('settings', { tab: 'dock' }) }], true]);
  a.push(['Fichier', [...(own.Fichier || [{ label: 'Nouvelle fenêtre Finder', key: 'Alt N', action: () => open('explorer', { fresh: true }) }, { label: 'Nouveau dossier', action: () => newFolder(null) }, { label: 'Importer des fichiers…', icon: 'upload', action: async () => importFiles(await (await import('./ui.js')).pick({ multiple: true })) }]), '-', w && { label: 'Fermer la fenêtre', key: 'Alt W', action: () => close(w) }]]);
  a.push(['Édition', own['Édition'] || [{ label: 'Annuler', action: editCmd('undo') }, { label: 'Rétablir', action: editCmd('redo') }, '-', { label: 'Couper', action: editCmd('cut') }, { label: 'Copier', action: editCmd('copy') }, { label: 'Tout sélectionner', action: editCmd('selectAll') }]]);
  for (const [k, v] of Object.entries(own)) if (!['Fichier', 'Édition'].includes(k)) a.push([k, v]);
  if (!own['Présentation']) a.push(['Présentation', [{ label: 'Mission Control', key: 'Ctrl ↑', action: P.missionControl }, { label: 'Launchpad', key: 'F4', action: P.launchpad }, '-', { label: 'Afficher les widgets', check: S.prefs.widgetsEnabled !== false, action: () => setPrefs({ widgetsEnabled: S.prefs.widgetsEnabled === false }) }, { label: 'Plein écran du navigateur', action: browserFull }]]);
  a.push(['Fenêtre', [...(w ? [{ label: 'Placer dans le Dock', key: 'Alt M', action: () => minimize(w) }, ...layoutItems(w), '-'] : []), { label: 'Deux fenêtres côte à côte', icon: 'columns', disabled: visible().length < 2, action: sideBySide }, { label: 'Afficher le bureau', key: 'F11', action: showDesktop }, '-', ...wins.map(x => ({ label: x.title, check: x === W.active, action: () => restore(x) })), wins.length ? '-' : null, { label: 'Tout fermer', disabled: !wins.length, action: closeAll }]]);
  a.push(['Aide', [{ label: 'Raccourcis clavier', key: '?', action: P.shortcuts }, { label: 'Confidentialité', action: () => window.open('privacy.html', '_blank', 'noopener') }]]);
  return a;
}
export const browserFull = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => notify('Plein écran', 'Ce navigateur ne l’autorise pas ici.', { transient: true }));
export function showDesktop() { const v = visible(); if (v.length) { shown = v; v.forEach(minimize); } else { shown.filter(x => wins.includes(x)).forEach(restore); shown = []; } } let shown = [];
function about() { dialog({ title: 'Jacopo OS Portal', message: `Version 41 — Liquid Glass\n${S.user.displayName || ''} · ${S.user.email || ''}\n${S.items.filter(i => !i.deleted).length} éléments synchronisés`, ic: h('img', { src: 'assets/icons/jacopo-mark.svg', alt: '' }) }); }

let bar, left, bat = null;
export function mountMenubar() {
  left = h('div.mb-left'); const clock = h('button.mb-item.mb-clock', { data: { menubar: 1 }, 'aria-label': 'Centre de notifications', onclick: P.notificationCenter });
  const status = h('button.mb-item', { data: { menubar: 1 }, onclick: () => P.controlCenter('sync') }), focusIc = h('button.mb-item', { data: { menubar: 1 }, title: 'Ne pas déranger est actif', 'aria-label': 'Ne pas déranger est actif', onclick: P.controlCenter }, icon('moon')), batt = h('span.mb-item.mb-bat', { hidden: true });
  bar = h('header.menubar', {}, left, h('div.mb-right', {}, batt, focusIc, status, h('button.mb-item', { title: 'Spotlight (Ctrl/⌘ K)', 'aria-label': 'Spotlight', data: { menubar: 1 }, onclick: P.spotlight }, icon('search')), h('button.mb-item', { title: 'Centre de contrôle', 'aria-label': 'Centre de contrôle', data: { menubar: 1 }, onclick: () => P.controlCenter() }, icon('control')), clock)); bar.id = 'menubar';
  const tick = () => { const d = new Date(), t = isMobile() ? fmtTime(d) : `${d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}  ${fmtTime(d)}`; if (clock.textContent !== t) clock.textContent = t; }; tick(); setInterval(tick, 1000);
  const sync = () => { const off = !S.online, err = S.sync === 'error', dr = driveReady(); fill(status, icon(off ? 'wifi-off' : err ? 'warn' : dr ? 'cloud' : 'cloud-off')); status.title = off ? 'Hors ligne : les changements partiront au retour du réseau' : err ? S.syncError : dr ? 'Synchronisé · Drive connecté' : 'Synchronisé · Drive non connecté'; status.setAttribute('aria-label', status.title); status.classList.toggle('dim', !dr && !off && !err); status.classList.toggle('bad', err); }; sync(); on('sync drive', sync);
  const pr = () => { focusIc.hidden = !S.prefs.dnd; tick(); }; pr(); on('prefs', pr);
  navigator.getBattery?.().then(b => { bat = b; const d = () => { batt.hidden = false; fill(batt, h('span.bat', { style: { '--l': Math.round(b.level * 100) + '%' }, class: (b.charging ? 'chg ' : '') + (b.level < .2 && !b.charging ? 'low' : '') }), h('span', {}, Math.round(b.level * 100) + ' %')); }; d(); b.addEventListener('levelchange', d); b.addEventListener('chargingchange', d); }).catch(() => {});
  on('focus windows prefs', drawMenus); drawMenus(); return bar;
}
export const battery = () => bat;
let openAt = -1;
function drawMenus() {
  if (openAt >= 0) return; const w = W.active, ms = menusFor(w), items = [];
  const show = i => { const b = items[i]; closeMenus(); openAt = i; b.classList.add('on'); menu(i ? ms[i - 1][1] : systemMenu(), { anchor: b, onclose: () => { b.classList.remove('on'); openAt = -1; } }); };
  const mk = (kids, i, cls) => { const b = h('button.mb-item', { class: cls || '', data: { menubar: 1 }, onpointerdown: e => { if (e.pointerType === 'mouse') { e.preventDefault(); openAt === i ? closeMenus() : show(i); } }, onclick: e => { if (e.pointerType !== 'mouse') openAt === i ? closeMenus() : show(i); }, onpointerenter: () => { if (openAt >= 0 && openAt !== i) show(i); } }, kids); items.push(b); return b; };
  fill(left, mk(h('img.mb-logo', { src: 'assets/icons/jacopo-mark.svg', alt: 'Menu Jacopo OS' }), 0), ms.map(([n, , main], i) => mk(n, i + 1, main ? 'mb-app' : 'mb-menu')));
}

/* ───────── Dock ───────── */
let dock, apps, mini, label; const BASE = 52;
export function mountDock() {
  apps = h('div.dock-apps'); mini = h('div.dock-mini'); label = h('div.dock-tip.glass');
  const sys = (id, name, el, fn) => h('button.dock-item', { data: { sys: id }, 'aria-label': name, onclick: fn }, el);
  dock = h('nav.dock.glass', { 'aria-label': 'Dock', data: { shine: 1 } }, sys('launchpad', 'Launchpad', h('span.dock-ic.lp', {}, Array.from({ length: 9 }, (_, i) => h('i', { style: { '--h': i * 40 } }))), P.launchpad), apps, h('hr'), mini, h('button.dock-item', { data: { sys: 'trash', app: 'trash' }, 'aria-label': 'Corbeille', onclick: () => open('trash') }, h('span.dock-ic', {}, appIcon('trash')))); dock.id = 'dock';
  lens(dock, { bezel: 26, power: 90, blur: 3 }); draw(); on('prefs apps windows items', draw);
  on('launch', id => { const b = $(`[data-app="${id}"] .dock-ic`, dock); if (b && !calm()) b.animate([{ translate: '0 0' }, { translate: '0 -22px', easing: 'cubic-bezier(.4,0,1,1)' }, { translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 620, easing: 'cubic-bezier(0,0,.4,1)' }); });
  magnify(); tips(); drops(); onContext(dock, dockContext);
  // Masquage automatique : le Dock revient quand le pointeur touche le bas de l'écran.
  addEventListener('pointermove', e => { const hide = S.prefs.dockAutoHide || document.body.classList.contains('has-full'); if (!hide) return; dock.classList.toggle('peek', e.clientY > innerHeight - (dock.classList.contains('peek') ? 110 : 4)); }, { passive: true });
  return h('div.dock-wrap', {}, dock, label);
}
export const dockList = () => (S.prefs.dockApps || []).filter((id, i, a) => APPS[id] && installed(id) && id !== 'trash' && a.indexOf(id) === i);
let sig = '';
function draw() {
  const pinned = dockList(), run = [...new Set(wins.map(w => w.app))].filter(id => !pinned.includes(id) && id !== 'trash'), mins = wins.filter(w => w.min), full = S.items.some(i => i.deleted);
  document.documentElement.style.setProperty('--dock', (isMobile() ? 48 : BASE * (S.prefs.dockSize || 100) / 100) + 'px');
  dock.classList.toggle('auto', !!S.prefs.dockAutoHide); $('[data-sys=trash]', dock).classList.toggle('filled', full);
  const s = JSON.stringify([pinned, run, mins.map(w => w.id + w.title), wins.map(w => w.app)]); if (s === sig) return; sig = s;
  const old = new Map($$('.dock-item', apps).map(b => [b.dataset.app, b]));
  apps.replaceChildren(...[...pinned, ...run].map(id => { let b = old.get(id); if (!b) { b = h('button.dock-item', { data: { app: id }, 'aria-label': APPS[id].name, onclick: () => tap(id) }, h('span.dock-ic', {}, appIcon(id)), h('i.dot')); if (sigInit && !calm()) b.animate([{ width: 0, opacity: 0 }, { opacity: 1 }], { duration: 240 }); reorder(b); } b.classList.toggle('run', wins.some(w => w.app === id)); return b; }));
  sigInit = true;
  mini.replaceChildren(...mins.map(w => h('button.dock-item.mini', { data: { win: w.id }, 'aria-label': `Restaurer ${w.title}`, onclick: () => restore(w) }, h('span.dock-ic', {}, h('span.mini-win', {}, appIcon(w.app))))));
} let sigInit = false;
function tap(id) { const l = find(id); if (!l.length) return open(id); const v = l.filter(w => !w.min && w.space === W.space); if (v.includes(W.active)) return v.length > 1 ? focus(v[(v.indexOf(W.active) + 1) % v.length]) : minimize(W.active); const w = v.at(-1) || l.at(-1); w.space !== W.space ? open(id) : restore(w); }
function magnify() {
  let raf = 0, x = null; const run = () => {
    raf = 0; const items = $$('.dock-item', dock), k = x == null || isMobile() || calm() || document.body.classList.contains('dragging') ? 0 : (S.prefs.dockMagnification ?? 45) / 100, size = BASE * (S.prefs.dockSize || 100) / 100, reach = size * 2.6;
    const rs = items.map(i => i._c ??= (r => r.left + r.width / 2)(i.getBoundingClientRect()));
    items.forEach((el, i) => { const d = x == null ? reach : Math.abs(x - rs[i]), s = 1 + (d < reach ? k * (Math.cos(d / reach * Math.PI) + 1) / 2 : 0); el.style.setProperty('--s', s.toFixed(3)); });
  };
  const reset = () => { for (const i of $$('.dock-item', dock)) i._c = undefined; };
  dock.addEventListener('pointerenter', reset); dock.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; raf ||= requestAnimationFrame(run); }, { passive: true });
  dock.addEventListener('pointerleave', () => { x = null; raf ||= requestAnimationFrame(run); }); on('windows prefs apps', () => { reset(); });
}
function tips() { dock.addEventListener('pointerover', e => { const b = e.target.closest('.dock-item'); if (!b || e.pointerType !== 'mouse') return label.classList.remove('on'); label.textContent = b.getAttribute('aria-label').replace('Restaurer ', ''); const r = b.getBoundingClientRect(); label.style.left = r.left + r.width / 2 + 'px'; label.classList.add('on'); }); dock.addEventListener('pointerleave', () => label.classList.remove('on')); }
function reorder(b) {
  drag(b, { threshold: 8, hold: 260, start: e => ({ id: b.dataset.app }), move: (c, dx, dy, e) => {
    if (!c.on) { c.on = true; b.classList.add('drag'); label.classList.remove('on'); } b.style.translate = `${dx}px ${Math.min(0, dy)}px`; c.out = dy < -110; b.classList.toggle('poof', c.out);
    if (!c.out) { const l = $$('.dock-item', apps).filter(x => x !== b), i = l.filter(x => { const r = x.getBoundingClientRect(); return e.clientX > r.left + r.width / 2; }).length; c.i = i; }
  }, end: (c, moved) => { b.classList.remove('drag', 'poof'); b.style.translate = ''; if (!moved) return; eatClick(); const l = dockList().filter(x => x !== c.id); if (c.out) { chime('trash'); setPrefs({ dockApps: l }); } else if (c.i != null) { l.splice(c.i, 0, c.id); setPrefs({ dockApps: l }); } } });
}
export const pin = id => { if (!dockList().includes(id)) setPrefs({ dockApps: [...dockList(), id] }); };
export const unpin = id => setPrefs({ dockApps: dockList().filter(x => x !== id) });
export const appMenu = id => { const l = find(id), p = dockList().includes(id); return [...l.map(w => ({ label: w.title, check: w === W.active, action: () => { if (w.space !== W.space) open(id); restore(w); } })), l.length ? '-' : null, { label: l.length && APPS[id].multi ? 'Nouvelle fenêtre' : 'Ouvrir', action: () => open(id, { fresh: !!APPS[id].multi }) }, { label: p ? 'Retirer du Dock' : 'Garder dans le Dock', icon: 'pin', action: () => p ? unpin(id) : pin(id) }, APPS[id].store && { label: 'Désinstaller…', icon: 'trash', action: () => import('./apps/shop.js').then(m => m.uninstall(id)) }, l.length && '-', l.length && { label: 'Quitter', action: () => l.forEach(w => close(w)) }]; };
function dockContext(e) {
  const b = e.target.closest('.dock-item'), id = b?.dataset.app;
  if (id === 'trash') return menu([{ label: 'Ouvrir', action: () => open('trash') }, '-', { label: 'Vider la corbeille…', icon: 'trash', danger: true, disabled: !S.items.some(i => i.deleted), action: () => import('./apps/finder.js').then(m => m.emptyTrash()) }], { x: e.clientX, y: e.clientY });
  if (id) return menu(appMenu(id), { x: e.clientX, y: e.clientY });
  menu([{ label: 'Masquer automatiquement', check: !!S.prefs.dockAutoHide, action: () => setPrefs({ dockAutoHide: !S.prefs.dockAutoHide }) }, { label: 'Agrandissement', check: (S.prefs.dockMagnification ?? 45) > 0, action: () => setPrefs({ dockMagnification: S.prefs.dockMagnification ? 0 : 45 }) }, '-', { label: 'Réglages du Dock…', action: () => open('settings', { tab: 'dock' }) }], { x: e.clientX, y: e.clientY });
}
/* Dépôt sur le Dock : éléments internes (Finder, bureau) et fichiers de l'ordinateur. */
export function dockTarget(x, y) { const el = document.elementsFromPoint(x, y).map(e => e.closest?.('.dock-item[data-app]')).find(Boolean); return el || null; }
export function dropOnApp(app, ids) {
  if (app === 'trash') return trash(ids); const its = ids.map(item).filter(Boolean);
  if (app === 'explorer') return open('explorer'); const good = its.filter(i => accepts(app, i));
  if (!good.length) return notify(APPS[app].name, 'Cette app n’ouvre pas ce type d’élément.', { app, transient: true });
  good.forEach(i => open(app, { itemId: i.id }));
}
function drops() {
  const hot = e => $$('.drop', dock).forEach(x => x !== e && x.classList.remove('drop'));
  dock.addEventListener('dragover', e => { const b = e.target.closest('.dock-item[data-app]'); e.preventDefault(); hot(b); b?.classList.add('drop'); }); dock.addEventListener('dragleave', e => { if (!dock.contains(e.relatedTarget)) hot(); });
  dock.addEventListener('drop', async e => { e.preventDefault(); e.stopPropagation(); hot(); const b = e.target.closest('.dock-item[data-app]'), f = [...e.dataTransfer.files]; if (!b || !f.length) return; if (b.dataset.app === 'trash') return; const ids = await importFiles(f); if (ids.length && b.dataset.app !== 'explorer') dropOnApp(b.dataset.app, ids); });
}
export { blurAll, cycle, connectDrive };
