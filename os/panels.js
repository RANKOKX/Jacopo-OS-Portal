// Centre de contrôle, centre de notifications, Spotlight, Launchpad, Mission Control.
import { h, $, $$, fill, fold, clamp, slider, search, isMobile, calm, menu, onContext, copy, dayKey, dialog, ago, ask, debounce, drag } from './ui.js';
import { icon } from './icons.js';
import { S, on, setPrefs, data, saveData, alive, addItem, local } from './store.js';
import { APPS, visibleApps } from './registry.js';
import { appIcon, notify, history, clearHistory } from './notify.js';
import { driveReady, connectDrive, disconnectDrive, D } from './drive.js';
import { W, wins, open, focus, restore, visible, switchSpace, addSpace, removeSpace, sendTo, close } from './wm.js';
import { lens } from './glass.js';
import { docIcon, kindOf, KIND_LABEL } from './files.js';
import { openItem } from './open.js';
import { player } from './player.js';
import { compute, convert, parseReminder } from './smart.js';
import { dark, night, setDim, dim } from './theme.js';

/* Une seule surcouche à la fois. */
let cur = null;
export function dismiss() { cur?.close(); }
function overlay(name, el, { onclose, veil = true, anim = 'pop' } = {}) {
  if (cur?.name === name) { cur.close(); return null; } cur?.close(); const last = document.activeElement, offs = [];
  const box = h('div.overlay', { tabindex: -1, class: name + (veil ? ' veiled' : ''), onpointerdown: e => { if (e.target === box) me.close(); } }, el);
  const me = { name, box, on: (e, f) => offs.push(on(e, f)), off: f => offs.push(f), close() { if (cur === me) cur = null; offs.forEach(f => f()); box.classList.add('out'); box.inert = true; setTimeout(() => box.remove(), calm() ? 0 : 220); onclose?.(); last?.isConnected && last.focus?.({ preventScroll: true }); } };
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); me.close(); } }); document.body.append(box); cur = me; box.focus({ preventScroll: true }); return me;
}

/* ───────── Centre de contrôle ───────── */
export function controlCenter(sec) {
  const el = h('aside.cc', { 'aria-label': 'Centre de contrôle' }), o = overlay('control', el); if (!o) return;
  const tile = (cls, ic, name, sub, on, fn) => h('button.cc-tile.glass', { class: cls + (on ? ' on' : ''), 'aria-pressed': !!on, onclick: fn, data: { shine: 1 } }, h('span.cc-ic', {}, icon(ic)), h('span.cc-txt', {}, h('b', {}, name), sub && h('small', {}, sub)));
  const round = (ic, name, on, fn) => h('button.cc-round.glass', { class: on ? 'on' : '', title: name, 'aria-label': name, 'aria-pressed': !!on, onclick: fn }, icon(ic));
  const sl = (ic, name, v, fn, max = 100, min = 0) => h('div.cc-slide.glass', {}, h('b', {}, name), h('label', {}, icon(ic), slider(v, fn, { label: name, max, min })));
  const draw = () => {
    if (el.contains(document.activeElement) && document.activeElement.type === 'range') return; const p = S.prefs, t = player.track;
    fill(el, h('div.cc-net.glass', {},
      ...[[S.online ? 'wifi' : 'wifi-off', 'Réseau', S.online ? 'En ligne' : 'Hors ligne', S.online, () => location.reload()], ['refresh', 'Synchronisation', S.sync === 'error' ? S.syncError : S.online ? 'À jour' : 'En attente du réseau', S.sync !== 'error' && S.online, () => notify('Synchronisation', S.sync === 'error' ? S.syncError : 'Vos données sont à jour.', { transient: true, icon: 'refresh' })], [driveReady() ? 'cloud' : 'cloud-off', 'Google Drive', driveReady() ? D.email : 'Toucher pour connecter', driveReady(), () => driveReady() ? menu([{ head: D.email }, { label: 'Déconnecter Drive', action: disconnectDrive }], { anchor: el.querySelector('.cc-net') }) : connectDrive()]].map(([i, n, s, on, f]) => h('button', { class: on ? 'on' : '', onclick: f }, h('span.cc-ic', {}, icon(i)), h('span.cc-txt', {}, h('b', {}, n), h('small', {}, s))))),
      h('div.cc-now.glass', {}, h('div.cc-art', { style: { '--h': player.hue } }, icon('music')), h('b', {}, t?.name || 'Aucune lecture'), h('div.row', {}, ['prev', player.playing ? 'pause' : 'play', 'next'].map((i, k) => h('button.tool', { 'aria-label': ['Précédent', 'Lecture', 'Suivant'][k], onclick: () => k === 1 ? (t ? player.toggle() : open('music')) : k ? player.next() : player.prev() }, icon(i))))),
      tile('wide', 'moon', 'Ne pas déranger', p.dnd ? 'Activé' : 'Désactivé', p.dnd, () => setPrefs({ dnd: !p.dnd })), round('widgets', 'Widgets', p.widgetsEnabled !== false, () => setPrefs({ widgetsEnabled: p.widgetsEnabled === false })), round('full', 'Plein écran', !!document.fullscreenElement, () => import('./shell.js').then(m => m.browserFull())),
      sl('sun', 'Luminosité', dim(), v => setDim(v), 100, 25), sl(p.sounds ? 'volume' : 'mute', 'Son', player.volume, v => { player.volume = v; setPrefs({ soundVolume: v, sounds: v > 0 }); }), sl('drop', 'Liquid Glass', p.glassIntensity, (v, end) => { if (end) setPrefs({ glassIntensity: v, glass: v / 100 }); else document.documentElement.style.setProperty('--g', v / 100); }),
      h('div.cc-row', {}, round('contrast', 'Mode sombre', dark(), () => setPrefs({ theme: dark() ? 'light' : 'dark' })), round('sun-low', 'Couleurs chaudes', night(), () => setPrefs({ nightShift41: !night() })), round('lock', 'Verrouiller', false, () => { o.close(); import('./session.js').then(m => m.lock()); }), round('gear', 'Réglages', false, () => { o.close(); open('settings'); })));
    $$('.glass', el).forEach(x => lens(x, { bezel: 14, power: 40, blur: 11 }));
  };
  draw(); for (const e of ['prefs', 'sync', 'drive', 'player']) o.on(e, draw);
}

/* ───────── Centre de notifications ───────── */
export function notificationCenter() {
  const el = h('aside.nc', { 'aria-label': 'Centre de notifications' }), o = overlay('notif', el); if (!o) return;
  const draw = () => {
    const l = history(), groups = new Map(); for (const n of l) { const k = n.app && APPS[n.app] ? n.app : ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(n); }
    const d = new Date(), y = d.getFullYear(), m = d.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), ev = data('event'), today = ev.filter(e => e.date === dayKey()).sort((a, b) => (a.time || '').localeCompare(b.time || '')), todo = data('reminder').filter(r => !r.done && r.due && r.due <= dayKey());
    fill(el, l.length ? h('div.nc-head', {}, h('b', {}, 'Notifications'), h('button.btn.small', { onclick: () => clearHistory() }, 'Tout effacer')) : h('p.nc-none', {}, 'Aucune notification'),
      [...groups].slice(0, 6).map(([app, ns]) => { let openG = false; const g = h('div.nc-group', { class: ns.length > 1 ? 'stack' : '' }); const dr = () => { g.classList.toggle('open', openG); fill(g, (openG ? ns.slice(0, 12) : ns.slice(0, 1)).map(x => h('button.nc-item.glass', { onclick: () => { if (!openG && ns.length > 1) { openG = true; return dr(); } if (app) { o.close(); open(app); } } }, app ? appIcon(app) : h('span.nc-ic', {}, icon(x.icon || 'bell')), h('span', {}, h('b', {}, x.title), h('small', {}, x.message)), h('time', {}, ago(x.at || x.createdAt))))); }; dr(); return g; }),
      h('div.nc-card.glass', {}, h('b.nc-month', {}, d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })), h('div.nc-cal', {}, 'LMMJVSD'.split('').map(x => h('i', {}, x)), Array.from({ length: first }, () => h('span')), Array.from({ length: n }, (_, i) => { const k = dayKey(new Date(y, m, i + 1)); return h('button', { class: (i + 1 === d.getDate() ? 'now ' : '') + (ev.some(e => e.date === k) ? 'has-ev' : ''), onclick: () => { o.close(); open('calendar', { date: k }); } }, i + 1); }))),
      h('div.nc-card.glass', {}, h('b', {}, 'Aujourd’hui'), today.length || todo.length ? [...today.map(e => h('button.nc-line', { onclick: () => { o.close(); open('calendar', { date: e.date }); } }, h('i', { style: { background: e.color || 'var(--accent)' } }), h('span', {}, e.title), h('time', {}, e.time || ''))), ...todo.map(r => h('button.nc-line', { onclick: () => { o.close(); open('reminders'); } }, icon('bullet'), h('span', {}, r.title), h('time', {}, r.due < dayKey() ? 'En retard' : 'Rappel')))] : h('p.dim', {}, 'Rien de prévu. Profitez-en.')));
    $$('.glass', el).forEach(x => lens(x, { bezel: 14, power: 40, blur: 11 }));
  }; draw(); o.on('data', draw);
}

/* ───────── Spotlight ───────── */
const ACTIONS = () => [
  ['Mode sombre / clair', 'contrast', 'theme apparence nuit', () => setPrefs({ theme: dark() ? 'light' : 'dark' })], ['Ne pas déranger', 'moon', 'silence concentration focus', () => setPrefs({ dnd: !S.prefs.dnd })], ['Verrouiller l’écran', 'lock', 'lock', () => import('./session.js').then(m => m.lock())], ['Nouvelle note', 'compose', 'ecrire memo', () => open('notes', { create: true })], ['Nouveau dossier', 'folder-plus', '', () => import('./desktop.js').then(m => m.newFolder(null))], ['Nouvel événement', 'calendar', 'rendez-vous agenda', () => open('calendar', { create: true })], ['Importer des fichiers', 'upload', 'envoyer drive', async () => { const { pick } = await import('./ui.js'), { importFiles } = await import('./drive.js'); importFiles(await pick({ multiple: true })); }], ['Mission Control', 'windows', 'fenetres', missionControl], ['Connecter Google Drive', 'cloud', 'synchroniser', connectDrive], ['Raccourcis clavier', 'keyboard', 'aide', shortcuts], ['Fermer la session', 'logout', 'deconnexion quitter compte', () => import('./session.js').then(m => m.askLogout())]
];
export function results(q) {
  const f = fold(q.trim()), out = []; if (!f) return out; const push = (group, title, sub, ic, run, score = 0) => out.push({ group, title, sub, ic, run, score });
  const rank = (t, extra = '') => { const a = fold(t); return a === f ? 100 : a.startsWith(f) ? 80 : a.split(/[\s’'-]+/).some(w => w.startsWith(f)) ? 60 : a.includes(f) ? 40 : f.length > 2 && fold(extra).includes(f) ? 25 : 0; };
  const c = compute(q); if (c != null) push('Calcul', c, `${q} =`, 'calculator', () => copy(c).then(() => notify('Spotlight', 'Résultat copié.', { transient: true, icon: 'copy' })), 200);
  const u = convert(q); if (u) push('Conversion', u, q, 'swap', () => copy(u), 200);
  const r = parseReminder(q); if (r) push('Action', `Me rappeler « ${r.title} »`, r.label, 'bell', () => saveData('reminder', { title: r.title, due: r.due, time: r.time, priority: 'Normale', done: false }).then(() => notify('Rappels', `« ${r.title} » ${r.label}.`, { app: 'reminders' })), 190);
  for (const a of visibleApps()) { const s = rank(a.name, a.words); if (s) push('Apps', a.name, a.cat, a.id, () => open(a.id), s + 12); }
  for (const i of alive()) { const s = rank(i.name || '', i.content?.slice(0, 4000)); if (s) push(i.type === 'note' ? 'Notes' : i.type === 'folder' ? 'Dossiers' : 'Fichiers', i.name, s === 25 ? snippet(i.content, f) : KIND_LABEL[kindOf(i)], i, () => openItem(i.id), s); }
  for (const e of data('event')) { const s = rank(e.title); if (s) push('Événements', e.title, `${new Date(e.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} ${e.time || ''}`, 'calendar', () => open('calendar', { date: e.date }), s); }
  for (const e of data('reminder')) { const s = !e.done && rank(e.title); if (s) push('Rappels', e.title, e.due || 'Sans échéance', 'bullet', () => open('reminders'), s); }
  for (const b of S.bookmarks) { const s = rank(b.title || '', b.url); if (s) push('Favoris web', b.title, b.url, 'globe', () => open('browser', { url: b.url }), s); }
  for (const [n, ic, w, run] of ACTIONS()) { const s = rank(n, w); if (s) push('Actions', n, 'Jacopo OS', ic, run, s); }
  for (const [id, n, w] of SETTINGS_INDEX) { const s = rank(n, w); if (s) push('Réglages', n, 'Réglages', 'gear', () => open('settings', { tab: id }), s - 5); }
  out.sort((a, b) => b.score - a.score); const per = {}; const top = out.filter(x => (per[x.group] = (per[x.group] || 0) + 1) <= 5).slice(0, 16);
  top.push({ group: 'Web', title: `Chercher « ${q.trim()} » sur le web`, sub: 'Navigateur', ic: 'globe', run: () => open('browser', { query: q.trim() }) }); return top;
}
const snippet = (t = '', f) => { const i = fold(t).indexOf(f), s = Math.max(0, i - 25); return (s ? '…' : '') + t.slice(s, s + 80).replace(/\s+/g, ' '); };
export const SETTINGS_INDEX = [['account', 'Compte', 'google email photo deconnexion'], ['appearance', 'Apparence', 'theme sombre clair accent verre'], ['wallpaper', 'Fond d’écran', 'image photo'], ['dock', 'Bureau et Dock', 'taille agrandissement icones coins'], ['widgets', 'Widgets', 'meteo horloge'], ['notifications', 'Notifications', 'bannieres'], ['sound', 'Son', 'volume'], ['lock', 'Verrouillage', 'mot de passe economiseur ecran'], ['accessibility', 'Accessibilité', 'contraste mouvement texte'], ['keyboard', 'Clavier', 'raccourcis'], ['datetime', 'Date et heure', 'format 24'], ['browser', 'Navigateur', 'moteur recherche'], ['apps', 'Apps par défaut', 'ouvrir avec'], ['drive', 'Google Drive', 'stockage quota synchronisation'], ['privacy', 'Confidentialité', 'donnees isolation'], ['data', 'Données', 'export sauvegarde reinitialiser'], ['about', 'À propos', 'version']];
export function spotlight() {
  const list = h('div.sp-list', { role: 'listbox' }), input = h('input', { placeholder: 'Recherche Spotlight', 'aria-label': 'Recherche Spotlight', autocomplete: 'off', spellcheck: false, enterKeyHint: 'go' }), el = h('div.sp.glass', {}, h('label.sp-field', {}, icon('search'), input), list), o = overlay('spot', el); if (!o) return;
  let rs = [], i = 0; const run = r => { o.close(); r?.run(); };
  const sel = n => { const b = $$('.sp-row', list); if (!b.length) return; i = (n + b.length) % b.length; b.forEach((x, k) => x.setAttribute('aria-selected', k === i)); b[i].scrollIntoView({ block: 'nearest' }); };
  const draw = () => { rs = results(input.value); let g = ''; fill(list, rs.flatMap(r => { const hd = r.group !== g ? h('div.sp-group', {}, g ? r.group : `Meilleur résultat · ${r.group}`) : null; g = r.group; return [hd, h('button.sp-row', { role: 'option', onclick: () => run(r), onpointermove: () => { const k = rs.indexOf(r); if (k !== i) sel(k); } }, typeof r.ic === 'object' ? docIcon(r.ic) : APPS[r.ic] ? appIcon(r.ic) : h('span.sp-ic', {}, icon(r.ic)), h('span', {}, h('b', {}, r.title), h('small', {}, r.sub)))]; })); el.classList.toggle('has', !!rs.length); sel(0); };
  input.addEventListener('input', draw); input.addEventListener('keydown', e => { if (e.key === 'ArrowDown') sel(i + 1); else if (e.key === 'ArrowUp') sel(i - 1); else if (e.key === 'Enter') run(rs[i]); else return; e.preventDefault(); });
  lens(el, { bezel: 24, power: 70, blur: 7 }); input.focus();
}

/* ───────── Launchpad ───────── */
export function launchpad() {
  const pages = h('div.lp-pages'), dots = h('div.lp-dots'), inp = search('Rechercher', q => draw(q)), el = h('div.lp', { onclick: e => { if (!e.target.closest('button,label')) o.close(); } }, inp, pages, dots), o = overlay('launch', el, { onclose: () => document.body.classList.remove('lp-open') }); if (!o) return; document.body.classList.add('lp-open');
  const draw = (q = '') => {
    const f = fold(q), l = visibleApps().filter(a => !f || fold(a.name + ' ' + a.words).includes(f)).sort((a, b) => a.name.localeCompare(b.name, 'fr')), cols = innerWidth < 560 ? 4 : innerWidth < 900 ? 5 : 7, per = cols * (innerWidth < 560 ? 5 : innerHeight < 640 ? 3 : 4), n = Math.max(1, Math.ceil(l.length / per));
    fill(pages, Array.from({ length: n }, (_, p) => h('div.lp-page', { style: { '--c': cols } }, l.slice(p * per, p * per + per).map((a, k) => { const b = h('button.lp-app', { style: { '--i': k }, onclick: () => { if (b.dataset.held) return; o.close(); open(a.id); } }, appIcon(a.id), h('span', {}, a.name)); onContext(b, e => import('./shell.js').then(m => menu(m.appMenu(a.id), { x: e.clientX, y: e.clientY }))); return b; }))));
    fill(dots, n > 1 ? Array.from({ length: n }, (_, p) => h('button', { 'aria-label': `Page ${p + 1}`, class: p ? '' : 'on', onclick: () => pages.scrollTo({ left: p * pages.clientWidth, behavior: 'smooth' }) })) : []); if (!l.length) fill(pages, h('p.lp-none', {}, 'Aucune app trouvée.'));
  };
  pages.addEventListener('scroll', () => { const p = Math.round(pages.scrollLeft / pages.clientWidth); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === p)); }, { passive: true });
  o.box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.type === 'search') $('.lp-app', pages)?.click(); }); draw(); o.on('apps', () => draw(inp.querySelector('input').value)); if (!isMobile()) inp.querySelector('input').focus();
}

/* ───────── Mission Control ───────── */
/** Range n rectangles dans une zone en gardant leurs proportions (pur, testé). */
export function spread(rs, a) {
  if (!rs.length) return []; let best = null;
  for (let c = 1; c <= rs.length; c++) { const r = Math.ceil(rs.length / c), cw = a.w / c, ch = a.h / r, s = Math.min(...rs.map(x => Math.min((cw - 36) / x.w, (ch - 54) / x.h, .9))); if (!best || s > best.s) best = { c, r, cw, ch, s }; }
  return rs.map((x, i) => { const row = Math.floor(i / best.c), inRow = row === best.r - 1 ? rs.length - row * best.c : best.c, off = (a.w - inRow * best.cw) / 2; return { s: best.s, x: a.x + off + (i % best.c) * best.cw + (best.cw - x.w * best.s) / 2, y: a.y + row * best.ch + (best.ch - 24 - x.h * best.s) / 2 }; });
}
export function missionControl() {
  if (isMobile()) return switcher(); const strip = h('div.mc-spaces'), hits = h('div.mc-hits'), el = h('div.mc', {}, strip, hits);
  const back = () => { for (const w of wins) { const f = w.el.style.transform; w.el.classList.remove('mc-win'); if (w._mc) { const m = w._mc; w._mc = null; if (!calm()) w.el.animate([{ transform: m }, { transform: f }], { duration: 260, easing: 'cubic-bezier(.2,.85,.25,1)' }); w.mcAnim?.cancel(); w.mcAnim = null; } } document.body.classList.remove('mc-on'); };
  const o = overlay('mission', el, { onclose: back }); if (!o) return; document.body.classList.add('mc-on'); el.addEventListener('pointerdown', e => { if (e.target === el || e.target === hits) o.close(); });
  const draw = () => {
    const v = visible(), n = S.prefs.spaces41 || 1, rs = v.map(w => w.full ? { x: 0, y: 0, w: innerWidth, h: innerHeight } : w.r), p = spread(rs, { x: 40, y: 150, w: innerWidth - 80, h: innerHeight - 260 });
    v.forEach((w, i) => { const to = `translate3d(${p[i].x}px,${p[i].y}px,0) scale(${p[i].s})`; w.el.classList.add('mc-win'); w.mcAnim?.cancel(); w.mcAnim = w.el.animate([{ transform: w._mc || (w.full ? 'none' : `translate3d(${w.r.x}px,${w.r.y}px,0)`) }, { transform: to }], { duration: calm() ? 1 : 300, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'forwards' }); w._mc = to; });
    fill(hits, v.length ? v.map((w, i) => { const b = h('button.mc-hit', { style: { left: p[i].x + 'px', top: p[i].y + 'px', width: rs[i].w * p[i].s + 'px', height: rs[i].h * p[i].s + 'px' }, 'aria-label': w.title, onclick: () => { if (b._moved) return; o.close(); focus(w); } }, h('span', {}, appIcon(w.app), w.title), h('i.mc-x', { role: 'button', title: 'Fermer', onclick: e => { e.stopPropagation(); w.mcAnim?.cancel(); w._mc = null; close(w).then(() => setTimeout(draw, 30)); } }, icon('x')));
      drag(b, { start: () => ({}), move: (c, dx, dy, e) => { b._moved = true; b.style.translate = `${dx}px ${dy}px`; const s = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('mc-space')); $$('.mc-space', strip).forEach(x => x.classList.toggle('hot', x === s)); c.s = s; }, end: c => { b.style.translate = ''; setTimeout(() => b._moved = false, 30); if (c.s) { w.mcAnim?.cancel(); w._mc = null; w.el.classList.remove('mc-win'); sendTo(w, Number(c.s.dataset.i)); draw(); } } }); return b; }) : h('p.mc-none', {}, 'Aucune fenêtre ouverte sur ce bureau'));
    fill(strip, Array.from({ length: n }, (_, i) => h('div.mc-space', { data: { i }, class: i === W.space ? 'on' : '', role: 'button', tabindex: 0, onclick: () => { for (const w of wins) { w.mcAnim?.cancel(); w._mc = null; w.el.classList.remove('mc-win'); } switchSpace(i); draw(); } }, h('div.mc-prev', {}, wins.filter(w => w.space === i && !w.min).slice(0, 6).map(w => h('i', { style: { left: w.r.x / innerWidth * 100 + '%', top: w.r.y / innerHeight * 100 + '%', width: w.r.w / innerWidth * 100 + '%', height: w.r.h / innerHeight * 100 + '%' } }, appIcon(w.app)))), h('span', {}, `Bureau ${i + 1}`), n > 1 && h('button.mc-rm', { 'aria-label': `Supprimer le bureau ${i + 1}`, onclick: e => { e.stopPropagation(); removeSpace(i); draw(); } }, icon('x')))), n < 6 && h('button.mc-add', { 'aria-label': 'Ajouter un bureau', title: 'Ajouter un bureau', onclick: () => { addSpace(); draw(); } }, icon('plus')));
  }; draw();
}
/** Mobile : liste des apps ouvertes, à balayer vers le haut pour fermer. */
function switcher() {
  const el = h('div.sw'), o = overlay('mission', el); if (!o) return;
  const draw = () => fill(el, wins.length ? wins.map(w => { const c = h('button.sw-card.glass', { onclick: () => { o.close(); restore(w); } }, appIcon(w.app), h('b', {}, w.title), h('i', { role: 'button', 'aria-label': `Fermer ${w.title}`, onclick: e => { e.stopPropagation(); close(w); setTimeout(draw, 40); } }, icon('x'))); return c; }) : h('p.mc-none', {}, 'Aucune app ouverte')); draw();
}

/* ───────── Raccourcis ───────── */
export const KEYS = [['Ctrl/⌘ K', 'Spotlight'], ['F4', 'Launchpad'], ['Ctrl ↑ ou F3', 'Mission Control'], ['Ctrl ← / →', 'Changer de bureau'], ['Alt W', 'Fermer la fenêtre'], ['Alt M', 'Placer dans le Dock'], ['Alt Entrée', 'Plein écran'], ['Alt ← → ↑', 'Caler la fenêtre'], ['Alt ²  ou Alt `', 'Fenêtre suivante'], ['Alt N', 'Nouvelle fenêtre Finder'], ['Ctrl/⌘ ,', 'Réglages'], ['Ctrl Alt L', 'Verrouiller'], ['F11', 'Afficher le bureau'], ['Espace', 'Coup d’œil (Finder)']];
export const shortcuts = () => dialog({ title: 'Raccourcis clavier', wide: true, ic: 'keyboard', body: h('div.keys', {}, KEYS.map(([k, l]) => h('div', {}, h('span', {}, l), h('kbd', {}, k)))) });
