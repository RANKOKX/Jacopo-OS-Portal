// Bureau : fond, icônes (sélection au lasso, clavier, glisser), menu contextuel, widgets.
import { h, $, $$, fill, menu, onContext, drag, prompt, pick, isMobile, clamp, dayKey, debounce, ago, bytes, fold, eatClick } from './ui.js';
import { icon } from './icons.js';
import { S, on, item, children, addItem, setPrefs, data, saveData, recents, local } from './store.js';
import { APPS, visibleApps } from './registry.js';
import { appIcon, notify } from './notify.js';
import { docIcon, kindOf } from './files.js';
import { importFiles, trash, rename, moveTo, thumb, D, driveReady, connectDrive } from './drive.js';
import { open, blurAll, W } from './wm.js';
import { openItem } from './open.js';
import { dragItems, setDesktopDrop } from './dnd.js';
import { itemMenu } from './itemmenu.js';
import { player } from './player.js';
import { forecast, place, WX } from './meteo.js';
import { fmtTime, dockList, appMenu } from './shell.js';
import { lens } from './glass.js';

let desk, icons, wlayer; const sel = new Set();
export function mountDesktop() {
  icons = h('div.icons'); wlayer = h('div.widgets'); W.layer = h('div.wins');
  desk = h('main.desktop', { 'aria-label': 'Bureau', data: { folder: '' } }, wlayer, icons); desk.id = 'desktop';
  onContext(desk, e => { if (e.target.closest?.('.win,.widget')) return; deskMenu(e); });
  desk.addEventListener('pointerdown', e => { if (e.target === desk || e.target === icons || e.target === wlayer) { blurAll(); if (!e.shiftKey) { sel.clear(); paint(); } } }); lasso();
  desk.addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); desk.classList.add('drop-os'); } }); desk.addEventListener('dragleave', e => { if (!e.relatedTarget) desk.classList.remove('drop-os'); });
  desk.addEventListener('drop', e => { desk.classList.remove('drop-os'); if (!e.dataTransfer.files.length) return; e.preventDefault(); const at = { x: e.clientX, y: e.clientY }; importFiles(e.dataTransfer.files).then(ids => ids?.length && !isMobile() && placeAt(ids, at)); }); setDesktopDrop(placeAt);
  addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => e.preventDefault());
  addEventListener('keydown', e => { if (W.active || !sel.size || e.target.closest('input,textarea,.overlay,.veil,.menu')) return; if (e.key === 'Delete' || e.key === 'Backspace') trash([...sel]); else if (e.key === 'Enter') openItem([...sel][0]); else if (e.key === 'F2') startRename([...sel][0]); else return; e.preventDefault(); });
  const di = debounce(drawIcons, 30); on('items prefs apps drive', di); addEventListener('resize', debounce(() => { drawIcons(); drawWidgets(); }, 120)); drawIcons(); on('prefs', drawWidgets); drawWidgets();
  return [desk, W.layer];
}
const deskMenu = e => menu([{ label: 'Nouveau dossier', icon: 'folder-plus', action: () => newFolder(null) }, { label: 'Nouvelle note', icon: 'compose', action: () => open('notes', { create: true }) }, { label: 'Importer des fichiers…', icon: 'upload', action: async () => importFiles(await pick({ multiple: true })) }, '-', { label: 'Ranger les icônes par', icon: 'grid', sub: Object.entries(SORTS).map(([k, [l]]) => ({ label: l, action: () => tidy(k) })) }, { label: 'Aligner sur la grille', check: !!S.prefs.gridSnap41, action: () => { const on = !S.prefs.gridSnap41; setPrefs({ gridSnap41: on }); if (on) snapAll(); } }, { label: 'Taille des icônes', icon: 'apps', sub: [[48, 'Petite'], [60, 'Moyenne'], [76, 'Grande']].map(([v, l]) => ({ label: l, check: (S.prefs.iconSize41 || 60) === v, action: () => setPrefs({ iconSize41: v }) })) }, { label: 'Afficher les widgets', icon: 'widgets', check: S.prefs.widgetsEnabled !== false, action: () => setPrefs({ widgetsEnabled: S.prefs.widgetsEnabled === false }) }, { label: 'Modifier les widgets…', action: () => open('settings', { tab: 'widgets' }) }, '-', { label: 'Changer le fond d’écran…', icon: 'image', action: () => open('settings', { tab: 'wallpaper' }) }], { x: e.clientX, y: e.clientY });
export async function newFolder(parentId, after) { const names = new Set(children(parentId).map(i => i.name)); let n = 'Nouveau dossier', k = 2; while (names.has(n)) n = `Nouveau dossier ${k++}`; const id = await addItem({ type: 'folder', name: n, parentId }); if (after) after(id); else if (!parentId) setTimeout(() => startRename(id), 60); return id; }
/* ── Icônes : libres au pixel près sur ordinateur, comme sur macOS ; écran d'accueil d'apps sur mobile ──
   Les positions tiennent dans un seul réglage (desktopPositions). Un élément jamais déplacé prend la première place libre et n'en bouge plus. */
const byName = (a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true }), when = i => +new Date(i.updatedAt?.toDate?.() || i.updatedAt || 0);
const SORTS = { type: ['Type', (a, b) => (a.type === 'folder' ? 0 : 1) - (b.type === 'folder' ? 0 : 1) || kindOf(a).localeCompare(kindOf(b)) || byName(a, b)], name: ['Nom', byName], date: ['Date de modification', (a, b) => when(b) - when(a)], size: ['Taille', (a, b) => (Number(b.size) || 0) - (Number(a.size) || 0)] };
const cell = () => { const s = S.prefs.iconSize41 || 60; return { w: s + 44, h: s + 46, s }; }, onDesk = () => children().filter(i => i.type !== 'note');
let spots = new Map(), flow = new Map(), fsig = '';
const room = () => { const r = $('#dock')?.getBoundingClientRect(); return { W: innerWidth, H: innerHeight - 30, dock: r && r.top < innerHeight - 20 ? { l: r.left - 6, r: r.right + 6, t: r.top - 36 } : null }; };
const fit = (x, y, c = cell(), R = room()) => { x = clamp(x, 0, R.W - c.w); y = clamp(y, 0, R.H - c.h); if (R.dock && x < R.dock.r && x + c.w > R.dock.l && y + c.h > R.dock.t) y = Math.max(0, R.dock.t - c.h); return { x: Math.round(x), y: Math.round(y) }; };
// Une icône rangée à droite ou en bas y reste quand la fenêtre du navigateur change de taille.
const stored = id => { const p = S.prefs.desktopPositions?.['item:' + id] || S.prefs.desktopPositions?.[id] || item(id)?.desktopPosition; if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null; const { W, H } = room(); return { x: p.x + (p.w && p.x > p.w / 2 ? W - p.w : 0), y: p.y + (p.h && p.y > p.h / 2 ? H - p.h : 0) }; };
const near = (a, b, c) => Math.abs(a.x - b.x) < c.w * .72 && Math.abs(a.y - b.y) < c.h * .8;
function grid(c = cell()) { const R = room(), out = [], rows = Math.max(1, Math.floor(((R.dock?.t ?? R.H) - 10) / c.h)), cols = Math.max(1, Math.floor((R.W - 24) / c.w)); for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) out.push({ x: 12 + x * c.w, y: 10 + y * c.h }); return out; }
/** Garde la place de toutes les icônes : en déplacer une ne décale jamais les autres. */
function keep(moves) { const { W, H } = room(), out = {}; for (const i of onDesk()) { const p = moves.get(i.id) || spots.get(i.id); if (p) out['item:' + i.id] = { x: Math.round(p.x), y: Math.round(p.y), w: W, h: H }; } setPrefs({ desktopPositions: out }); drawIcons(); }
const snap = (p, taken, c = cell()) => grid(c).filter(g => !taken.some(t => near(g, t, c))).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || p;
export async function placeAt(ids, at) {
  const c = cell(), moves = new Map(), R = room(), out = ids.filter(id => (item(id)?.parentId ?? null) !== null);
  ids.forEach((id, k) => { const o = at.real && spots.get(id); moves.set(id, fit(...(o ? [o.x + at.dx, o.y + at.dy] : [at.x - c.w / 2 + (k % 5) * c.w, at.y - 30 - c.s / 2 + Math.floor(k / 5) * c.h]), c, R)); });
  if (S.prefs.gridSnap41) { const taken = onDesk().filter(i => !moves.has(i.id)).map(i => spots.get(i.id)).filter(Boolean); for (const [id, p] of moves) { const g = snap(p, taken, c); moves.set(id, g); taken.push(g); } }
  for (const [id, p] of moves) flow.set(id, p); if (out.length) { const done = moveTo(out, null); keep(moves); await done; } keep(moves);
}
const snapAll = () => { const taken = [], m = new Map(); for (const [id, p] of spots) { const g = snap(p, taken); taken.push(g); m.set(id, g); } keep(m); };
const tidy = (by = 'type') => { const g = grid(), m = new Map(); onDesk().sort(SORTS[by][1]).forEach((i, k) => m.set(i.id, g[k] || g[g.length - 1])); keep(m); };
function layout(c) {
  const its = onDesk().sort(SORTS.type[1]), sig = [innerWidth, innerHeight, c.s].join(), out = new Map(), R = room(); if (sig !== fsig) { flow = new Map(); fsig = sig; }
  for (const i of its) { const p = stored(i.id); if (p) out.set(i.id, fit(p.x, p.y, c, R)); else if (flow.has(i.id)) out.set(i.id, flow.get(i.id)); }
  const cells = grid(c); for (const i of its) if (!out.has(i.id)) { const n = cells.findIndex(g => ![...out.values()].some(t => near(g, t, c))); const p = n < 0 ? cells[cells.length - 1] : cells[n]; out.set(i.id, p); flow.set(i.id, p); }
  return [its, spots = out];
}
function drawIcons() {
  if (!icons) return; document.documentElement.style.setProperty('--ico', (isMobile() ? 60 : S.prefs.iconSize41 || 60) + 'px'); for (const id of sel) if (!item(id) || item(id).deleted) sel.delete(id);
  if (isMobile()) { icons.className = 'icons home'; const dk = new Set(dockList().slice(0, 4)); fill(icons, visibleApps().filter(a => !dk.has(a.id)).map(a => { const b = h('button.ico', { onclick: () => { if (!b.dataset.held) open(a.id); } }, h('span.ico-im', {}, appIcon(a.id)), h('span.ico-nm', {}, a.name)); onContext(b, e => menu(appMenu(a.id), { x: e.clientX, y: e.clientY })); return b; })); return; }
  icons.className = 'icons'; const [its, pos] = layout(cell()), old = new Map($$('.ico', icons).map(b => [b.dataset.id, b]));
  fill(icons, its.map(i => { const p = pos.get(i.id), sig = i.name + i.type + (i.driveModifiedTime || '') + (i.mime || '') + (kindOf(i) === 'image' && driveReady()); let b = old.get(i.id); if (!b || b._sig !== sig) { b = iconEl(i); b._sig = sig; } b.style.transform = `translate(${p.x}px,${p.y}px)`; return b; })); paint();
}
function iconEl(i) {
  const im = h('span.ico-im', {}, docIcon(i)), b = h('button.ico', { data: { id: i.id, ...(i.type === 'folder' ? { folder: i.id } : {}) }, title: i.name, ondblclick: () => openItem(i.id) }, im, h('span.ico-nm', {}, i.name));
  if (kindOf(i) === 'image' && i.driveFileId) thumb(i).then(u => im.replaceChildren(h('img.ico-th', { src: u, alt: '', draggable: false }))).catch(() => {});
  b.addEventListener('pointerdown', e => { if (e.button) return; if (e.shiftKey || e.metaKey || e.ctrlKey) sel.has(i.id) ? sel.delete(i.id) : sel.add(i.id); else if (!sel.has(i.id)) { sel.clear(); sel.add(i.id); } blurAll(); paint(); });
  b.addEventListener('click', e => { if (e.pointerType === 'touch' && !b.dataset.held) openItem(i.id); });
  onContext(b, e => { if (!sel.has(i.id)) { sel.clear(); sel.add(i.id); paint(); } menu(itemMenu([...sel], { rename: startRename }), { x: e.clientX, y: e.clientY }); });
  dragItems(b, () => [...sel], { nodes: ids => ids.map(id => $(`.ico[data-id="${CSS.escape(id)}"]`, icons)).filter(Boolean) }); return b;
}
const paint = () => $$('.ico', icons).forEach(b => b.classList.toggle('sel', sel.has(b.dataset.id)));
export function startRename(id) { const n = $(`.ico[data-id="${CSS.escape(id)}"] .ico-nm`, icons); if (n) inlineRename(n, id); }
/** Renommage sur place, partagé avec le Finder. */
export function inlineRename(el, id) { const it = item(id); if (!it) return; const f = h('input.rename', { value: it.name, 'aria-label': 'Nom' }); let done = false; const end = ok => { if (done) return; done = true; const v = f.value.trim(); f.replaceWith(el); if (ok && v && v !== it.name) rename(id, v).catch(e => notify('Renommer', e.message, { icon: 'warn' })); }; f.addEventListener('blur', () => end(true)); f.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); }); for (const n of ['pointerdown', 'dblclick', 'click']) f.addEventListener(n, e => e.stopPropagation()); el.replaceWith(f); f.focus(); const d = it.type === 'file' ? it.name.lastIndexOf('.') : -1; f.setSelectionRange(0, d > 0 ? d : it.name.length); }
function lasso() { drag(desk, { threshold: 4, start: e => (isMobile() || (e.target !== desk && e.target !== icons && e.target !== wlayer)) ? null : { x: e.clientX, y: e.clientY }, move: (c, dx, dy) => { c.el ||= desk.appendChild(h('div.lasso')); const r = desk.getBoundingClientRect(), x = Math.min(c.x, c.x + dx), y = Math.min(c.y, c.y + dy), w = Math.abs(dx), hh = Math.abs(dy); Object.assign(c.el.style, { left: x - r.left + 'px', top: y - r.top + 'px', width: w + 'px', height: hh + 'px' }); sel.clear(); for (const b of $$('.ico', icons)) { const q = b.getBoundingClientRect(); if (q.left < x + w && q.right > x && q.top < y + hh && q.bottom > y) sel.add(b.dataset.id); } paint(); }, end: c => c.el?.remove() }); }

/* ───────── Widgets ───────── */
const line = (l, r, fn, dot) => h('button.wg-line', { onclick: fn }, dot && h('i', { style: { background: dot } }), h('span', {}, l), r && h('small', {}, r));
export const WIDGETS = {
  clock: ['Horloge', 's', el => { const f = h('div.wg-face', {}, Array.from({ length: 12 }, (_, i) => h('i', { style: { '--a': i * 30 + 'deg' } })), h('b.hh'), h('b.mm'), h('b.ss')); fill(el, f); const t = () => { const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60; f.style.setProperty('--h', (d.getHours() % 12 + m / 60) * 30 + 'deg'); f.style.setProperty('--m', m * 6 + 'deg'); f.style.setProperty('--s', s * 6 + 'deg'); }; t(); const i = setInterval(t, 1000); return () => clearInterval(i); }, 'clock'],
  date: ['Date', 's', el => { const f = () => { const d = new Date(), e = data('event').filter(x => x.date === dayKey()).sort((a, b) => (a.time || '').localeCompare(b.time || ''))[0]; fill(el, h('small.wg-red', {}, d.toLocaleDateString('fr-FR', { weekday: 'long' })), h('strong.wg-day', {}, d.getDate()), h('p', {}, e ? `${e.time || ''} ${e.title}` : 'Rien de prévu')); }; f(); return on('data', f); }, 'calendar'],
  weather: ['Météo', 'm', el => { let dead = false; const f = async () => { const p = place(); if (!p) return fill(el, h('b', {}, 'Météo'), h('p', {}, 'Choisissez une ville pour voir les prévisions.')); fill(el, h('b', {}, p.name), h('p', {}, 'Chargement…')); try { const w = await forecast(p); if (dead) return; el.dataset.sky = w.sky; fill(el, h('div.wg-wx', {}, h('div', {}, h('b', {}, p.name), h('strong', {}, w.now + '°')), h('div.r', {}, h('span.wx', {}, WX(w.code)[0]), h('small', {}, WX(w.code)[1]))), h('div.wg-hours', {}, w.hours.slice(0, 6).map(x => h('span', {}, h('small', {}, x.h), h('span.wx', {}, WX(x.code)[0]), h('b', {}, x.t + '°'))))); } catch { fill(el, h('b', {}, p.name), h('p', {}, 'Prévisions indisponibles.')); } }; f(); const i = setInterval(f, 18e5), o = on('place', f); return () => { dead = true; clearInterval(i); o(); }; }, 'weather'],
  reminders: ['Rappels', 'm', el => { const f = () => { const l = data('reminder').filter(r => !r.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')); fill(el, h('div.wg-hd', {}, h('b', {}, 'Rappels'), h('strong', {}, l.length)), l.length ? l.slice(0, 3).map(r => h('label.wg-line', {}, h('input.check', { type: 'checkbox', onchange: () => setTimeout(() => saveData('reminder', { done: true }, r.id), 300) }), h('span', {}, r.title), r.due && h('small', { class: r.due < dayKey() ? 'late' : '' }, r.due === dayKey() ? 'auj.' : new Date(r.due + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })))) : h('p', {}, 'Tout est fait.')); }; f(); return on('data', f); }, 'reminders'],
  events: ['Événements', 'm', el => { const f = () => { const l = data('event').filter(e => e.date >= dayKey()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 3); fill(el, h('div.wg-hd', {}, h('b', {}, 'À venir')), l.length ? l.map(e => line(e.title, `${new Date(e.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} ${e.time || ''}`, null, e.color || 'var(--accent)')) : h('p', {}, 'Aucun événement à venir.')); }; f(); return on('data', f); }, 'calendar'],
  music: ['Musique', 'm', el => { const f = () => { const t = player.track; fill(el, h('div.wg-mus', {}, h('div.cc-art', { style: { '--h': player.hue } }, icon('music')), h('div', {}, h('b', {}, t ? player.title(t) : 'Aucune lecture'), h('div.row', {}, [['prev', () => player.prev()], [player.playing ? 'pause' : 'play', () => t ? player.toggle() : open('music')], ['next', () => player.next()]].map(([i, fn]) => h('button.tool', { 'aria-label': i, onclick: e => { e.stopPropagation(); fn(); } }, icon(i))))))); }; f(); return on('player', f); }, 'music'],
  recent: ['Récents', 'm', el => { const f = () => fill(el, h('div.wg-hd', {}, h('b', {}, 'Récents')), recents().slice(0, 3).map(i => h('button.wg-line', { onclick: e => { e.stopPropagation(); openItem(i.id); } }, docIcon(i), h('span', {}, i.name), h('small', {}, ago(i.updatedAt))))); f(); return on('items recents', f); }, 'explorer'],
  storage: ['Stockage Drive', 's', el => { const f = () => { const q = D.quota, u = q?.limit ? q.usage / q.limit : 0; fill(el, h('b', {}, 'Drive'), driveReady() ? [h('div.ring', { style: { '--p': u * 360 + 'deg' } }, h('strong', {}, q?.limit ? Math.round(u * 100) + ' %' : '∞')), h('small', {}, bytes(q?.usage))] : [h('p', {}, 'Non connecté'), h('button.btn.small', { onclick: e => { e.stopPropagation(); connectDrive(); } }, 'Connecter')]); }; f(); return on('drive', f); }, 'explorer']
};
export const widgetList = () => Array.isArray(S.prefs.widgets41) ? S.prefs.widgets41.filter(w => WIDGETS[w.id]) : ['clock', 'date', 'weather', 'reminders'].map(id => ({ id }));
let offs = [], wsig = '';
function drawWidgets() {
  const show = S.prefs.widgetsEnabled !== false && !isMobile() && innerWidth > 820, l = show ? widgetList() : [], sig = JSON.stringify([l, innerWidth, innerHeight]); if (sig === wsig) return; wsig = sig; offs.forEach(f => f?.()); offs = [];
  const U = 164, G = 14; let y = 0, half = false; const maxY = innerHeight - 30 - 110; // colonne ordonnée à droite : deux petits côte à côte, puis les larges
  fill(wlayer, l.map((w, k) => { const [name, size, mount, app] = WIDGETS[w.id], wide = size === 'm', wd = wide ? U * 2 + G : U; if (wide && half) { half = false; y += U + G; } let x = innerWidth - 22 - (wide || !half ? U * 2 + G : U), ty = y + 16; if (wide) y += U + G; else { if (half) y += U + G; half = !half; } if (Number.isFinite(w.x)) { x = clamp(w.x * innerWidth, 0, innerWidth - wd); ty = clamp(w.y * innerHeight, 0, maxY - 40); } else if (ty + U > maxY) return null;
    const c = h('div.wg'), el = h(`article.widget.glass.wg-${w.id}`, { data: { size }, 'aria-label': name, style: { transform: `translate(${x}px,${ty}px)`, width: wd + 'px', height: U + 'px' }, onclick: e => { if (!e.target.closest('input,label,button:not(.wg-line)')) open(app); } }, c); offs.push(mount(c), lens(el, { bezel: 18, power: 46, blur: 7 }));
    onContext(el, e => menu([{ head: name }, { label: 'Retirer', icon: 'trash', action: () => setPrefs({ widgets41: widgetList().filter(q => q.id !== w.id) }) }, { label: 'Ranger tous les widgets', icon: 'grid', action: () => setPrefs({ widgets41: widgetList().map(q => ({ id: q.id })) }) }, { label: 'Ajouter des widgets…', icon: 'plus', action: () => open('settings', { tab: 'widgets' }) }], { x: e.clientX, y: e.clientY }));
    drag(el, { threshold: 6, hold: 300, start: e => e.target.closest('input') ? null : { x, y: ty }, move: (q, dx, dy) => { q.nx = clamp(q.x + dx, 0, innerWidth - wd); q.ny = clamp(q.y + dy, 0, innerHeight - 30 - U); el.style.transform = `translate(${q.nx}px,${q.ny}px)`; el.classList.add('lift'); }, end: (q, m) => { el.classList.remove('lift'); if (!m) return; eatClick(); setPrefs({ widgets41: widgetList().map(z => z.id === w.id ? { id: w.id, x: q.nx / innerWidth, y: q.ny / innerHeight } : z) }); } }); return el; }));
}
