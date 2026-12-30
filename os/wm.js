// Gestionnaire de fenêtres : déplacement au compositeur (transform), 8 poignées, calage, plein écran, génie, bureaux.
import { h, $, $$, clamp, drag, menu, isMobile, calm, uid, debounce } from './ui.js';
import { icon } from './icons.js';
import { S, on, emit, local, setPrefs } from './store.js';
import { APPS, installed } from './registry.js';
import { appIcon, notify } from './notify.js';
import { chime } from './sound.js';

export const wins = []; // ordre d'ouverture
export const W = { layer: null, top: 100, active: null, space: 0 };
const BAR = 30, GAP = 8;
export const area = () => { const m = isMobile(), d = $('#dock'), dh = m ? (d?.offsetHeight || 66) + 14 : S.prefs.dockAutoHide ? 6 : (d?.offsetHeight || 74) + 12; return { x: 0, y: m ? 32 : BAR, w: innerWidth, h: innerHeight - (m ? 32 : BAR) - dh }; };
const place = w => { const { x, y, w: a, h: b } = w.r; w.el.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; w.el.style.width = Math.round(a) + 'px'; w.el.style.height = Math.round(b) + 'px'; };
const tiles = { left: a => ({ x: a.x + GAP, y: a.y + GAP, w: a.w / 2 - GAP * 1.5, h: a.h - GAP * 2 }), right: a => ({ x: a.x + a.w / 2 + GAP / 2, y: a.y + GAP, w: a.w / 2 - GAP * 1.5, h: a.h - GAP * 2 }), max: a => ({ x: a.x + GAP, y: a.y + GAP, w: a.w - GAP * 2, h: a.h - GAP * 2 }), tl: a => ({ x: a.x + GAP, y: a.y + GAP, w: a.w / 2 - GAP * 1.5, h: a.h / 2 - GAP * 1.5 }), tr: a => ({ x: a.w / 2 + GAP / 2, y: a.y + GAP, w: a.w / 2 - GAP * 1.5, h: a.h / 2 - GAP * 1.5 }), bl: a => ({ x: a.x + GAP, y: a.y + a.h / 2 + GAP / 2, w: a.w / 2 - GAP * 1.5, h: a.h / 2 - GAP * 1.5 }), br: a => ({ x: a.w / 2 + GAP / 2, y: a.y + a.h / 2 + GAP / 2, w: a.w / 2 - GAP * 1.5, h: a.h / 2 - GAP * 1.5 }), center: (a, r) => ({ ...r, x: a.x + (a.w - r.w) / 2, y: a.y + (a.h - r.h) / 2 }) };
export const tileRect = (n, a, r) => tiles[n]?.(a, r);

export const find = app => wins.filter(w => w.app === app && !w.closing);
export const visible = () => wins.filter(w => !w.min && !w.closing && w.space === W.space);

/** Ouvre une app. args.itemId / args.folder / args.tab… sont transmis à l'app. args.fresh force une nouvelle fenêtre. */
export async function open(app, args = {}) {
  const A = APPS[app]; if (!A) return null;
  if (!installed(app)) { notify(A.name, 'Installez cette app depuis le Shop pour l’ouvrir.', { app: 'shop', transient: true, actions: [['Installer', () => import('./apps/shop.js').then(m => m.install(app)).then(() => open(app, args))]] }); return open('shop', { app }); }
  const ex = find(app).filter(w => !args.fresh); let w = ex.find(x => x === W.active) || ex.at(-1);
  if (w && args.folder && A.multi && ex.find(x => x.api?.folder === args.folder)) w = ex.find(x => x.api?.folder === args.folder);
  if (w && !(A.multi && app === 'preview' && args.itemId)) { if (w.space !== W.space) switchSpace(w.space); w.min ? restore(w) : focus(w); if (Object.keys(args).some(k => k !== 'fresh')) w.api?.onArgs?.(args); return w; }
  return create(A, args);
}
async function create(A, args) {
  const a = area(), saved = local.get('geo', {})[A.id], n = visible().length;
  const width = clamp(saved?.w || A.size[0], A.min[0], a.w - GAP * 2), height = clamp(saved?.h || A.size[1], A.min[1], a.h - GAP * 2);
  const same = visible().filter(x => x.app === A.id).length;
  const r = { w: width, h: height, x: saved ? clamp(saved.x + same * 26, -width + 120, a.w - 120) : clamp((a.w - width) / 2 + (n % 6) * 26 - 50, GAP, Math.max(GAP, a.w - width - GAP)), y: saved ? clamp(saved.y + same * 26, a.y, a.y + a.h - 60) : clamp(a.y + (a.h - height) / 2.6 + (n % 6) * 22 - 30, a.y + GAP, Math.max(a.y + GAP, a.y + a.h - height)) };
  const w = { id: uid(), app: A.id, A, title: A.name, r, space: W.space, min: false, full: false, tile: null, offs: [], menus: null };
  const lights = h('div.lights', {}, [['close', 'Fermer', () => close(w), 'x'], ['mini', 'Placer dans le Dock', () => minimize(w), 'minus'], ['zoom', 'Plein écran', () => fullscreen(w), 'full']].map(([c, t, f, i]) => h(`button.${c}`, { title: t, 'aria-label': t, onclick: e => { e.stopPropagation(); e.altKey && c === 'zoom' ? maximize(w) : f(); } }, icon(i))));
  w.titleEl = h('span.win-title', {}, A.name); w.tools = h('div.win-tools');
  w.sideBtn = A.side && h('button.tool.side-btn', { 'aria-label': 'Barre latérale', title: 'Barre latérale', onclick: () => w.el.classList.toggle('side-open') }, icon('sidebar'));
  w.bar = h('header.win-bar', {}, lights, w.sideBtn, w.titleEl, w.tools);
  w.body = h('div.win-body', {}, h('div.win-load', {}, appIcon(A.id)));
  w.el = h('section.win', { role: 'dialog', 'aria-label': A.name, tabindex: -1, data: { app: A.id }, class: A.side ? 'has-side' : '' }, w.body, w.bar, ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(d => h(`i.grip.g-${d}`, { data: { d } })));
  Object.assign(w, {
    on: (e, f) => { const o = on(e, f); w.offs.push(o); return o; }, later: f => w.offs.push(f),
    setTitle: t => { w.title = t || A.name; w.titleEl.textContent = w.title; w.el.setAttribute('aria-label', w.title); if (W.active === w) emit('focus', w); },
    setTools: (...k) => { w.tools.replaceChildren(...k.flat().filter(Boolean)); }, close: () => close(w), focus: () => focus(w)
  });
  wins.push(w); place(w); W.layer.append(w.el); bind(w); focus(w); chime('open'); emit('windows'); emit('launch', A.id);
  if (!calm()) w.el.animate(isMobile() ? [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }] : [{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.25,1.08)' });
  try { const m = await A.load(); if (w.closing) return w; w.body.replaceChildren(); w.api = await m.default(w, args) || {}; if (w.api.menus) { w.menus = w.api.menus; emit('focus', W.active); } }
  catch (e) { console.error(A.id, e); w.body.replaceChildren(h('div.empty', {}, icon('warn'), h('h3', {}, `${A.name} n’a pas pu s’ouvrir`), h('p', {}, navigator.onLine ? e.message : 'Cette app n’est pas encore en cache. Reconnectez-vous à Internet.'), h('button.btn.primary', { onclick: () => { close(w); open(A.id, args); } }, 'Réessayer'))); }
  return w;
}
export function focus(w) {
  if (!w || w.closing) return; if (W.active !== w) { W.active?.el.classList.remove('active'); W.active = w; w.el.classList.add('active'); w.el.style.zIndex = ++W.top; if (!w.el.contains(document.activeElement)) w.el.focus({ preventScroll: true }); }
  emit('focus', w); document.body.classList.toggle('has-full', !!w.full); saveSession();
}
export function blurAll() { W.active?.el.classList.remove('active'); W.active = null; document.body.classList.remove('has-full'); emit('focus', null); }
const next = () => { const v = visible().sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; v ? focus(v) : blurAll(); };

export async function close(w, force) {
  if (!w || w.closing) return; if (!force && w.api?.canClose && !(await w.api.canClose())) return;
  w.closing = true; keepGeo(w); chime('close'); w.el.classList.add('closing');
  const done = () => { w.offs.forEach(f => { try { f(); } catch {} }); try { w.api?.onClose?.(); } catch (e) { console.warn(e); } w.el.remove(); };
  wins.splice(wins.indexOf(w), 1); emit('windows'); if (W.active === w) { W.active = null; next(); } saveSession();
  if (calm()) return done(); w.el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .94 }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).finished.then(done, done);
}
export const closeAll = () => [...wins].forEach(w => close(w));

/* ── Effet génie : la fenêtre s'étire en entonnoir vers son icône ── */
export function genie(from, to, steps = 18) { // images-clés pures, testées
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, F = [], tx = to.x + to.w / 2 - from.x, L = tx - to.w / 2, R = tx + to.w / 2, drop = to.y - from.y;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, pinch = ease(clamp(t / .55, 0, 1)), fall = ease(clamp((t - .3) / .7, 0, 1)), top = fall * drop, bot = from.h + pinch * (drop + to.h - from.h), H = Math.max(2, bot - top), l = [], r = [];
    for (let k = 0; k <= 12; k++) { const v = k / 12, y = top + v * H, u = clamp((y) / (drop || 1), 0, 1), s = pinch * (u * u * (3 - 2 * u)); l.push([L * s, y]); r.push([from.w + (R - from.w) * s, y]); }
    F.push({ poly: [...l, ...r.reverse()], sy: H / from.h, ty: top, t });
  }
  return F;
}
function runGenie(w, back) {
  if (calm() || isMobile()) return w.el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .85 }], { duration: 180, direction: back ? 'reverse' : 'normal' }).finished;
  const d = ($(`#dock [data-win="${w.id}"]`) || $(`#dock [data-app="${w.app}"]`) || $('#dock')).getBoundingClientRect(), r = w.full ? { x: 0, y: 0, w: innerWidth, h: innerHeight } : w.r, F = genie(r, { x: d.left + d.width * .2, y: d.top, w: d.width * .6, h: 10 });
  const base = `translate3d(${r.x}px,${r.y}px,0)`;
  const kf = F.map(f => ({ offset: f.t, transform: `${base} translateY(${f.ty.toFixed(1)}px) scaleY(${f.sy.toFixed(4)})`, clipPath: `polygon(${f.poly.map(([x, y]) => `${x.toFixed(1)}px ${((y - f.ty) / f.sy).toFixed(1)}px`).join(',')})`, opacity: f.t > .86 ? (1 - f.t) / .14 : 1 }));
  w.el.classList.add('genie'); return w.el.animate(kf, { duration: 430, direction: back ? 'reverse' : 'normal', easing: 'linear' }).finished.finally(() => w.el.classList.remove('genie'));
}
export async function minimize(w) { if (!w || w.min) return; w.min = true; emit('windows'); await runGenie(w).catch(() => {}); if (w.min) w.el.classList.add('hidden'); if (W.active === w) { W.active = null; w.el.classList.remove('active'); next(); } saveSession(); }
export async function restore(w) { if (!w.min) return focus(w); w.min = false; w.el.classList.remove('hidden'); focus(w); await runGenie(w, true).catch(() => {}); emit('windows'); }

function animTo(w, r) { const a = w.r; w.r = { ...r }; place(w); if (!calm()) w.el.animate([{ transform: `translate3d(${a.x}px,${a.y}px,0)`, width: a.w + 'px', height: a.h + 'px' }, { transform: `translate3d(${r.x}px,${r.y}px,0)`, width: r.w + 'px', height: r.h + 'px' }], { duration: 240, easing: 'cubic-bezier(.2,.85,.25,1)' }); keepGeo(w); }
export function tile(w, name) { if (!w || isMobile()) return; if (w.full) fullscreen(w); if (!w.tile && name !== 'center') w.prev = { ...w.r }; const r = tileRect(name, area(), w.r); w.tile = name === 'center' ? null : name; w.el.classList.toggle('tiled', !!w.tile); animTo(w, r); chime('snap'); }
export function maximize(w) { if (!w || isMobile()) return; if (w.tile) { w.tile = null; w.el.classList.remove('tiled'); animTo(w, w.prev || w.r); } else tile(w, 'max'); }
export function fullscreen(w) {
  if (!w || isMobile()) return; const from = w.el.getBoundingClientRect(); w.full = !w.full; w.el.classList.toggle('full', w.full); document.body.classList.toggle('has-full', w.full && W.active === w);
  const to = w.el.getBoundingClientRect(), b = w.full ? '' : `translate3d(${w.r.x}px,${w.r.y}px,0)`;
  if (!calm()) w.el.animate(w.full ? [{ transform: `translate3d(${from.x}px,${from.y}px,0)`, width: from.width + 'px', height: from.height + 'px' }, { transform: 'none', width: innerWidth + 'px', height: innerHeight + 'px' }] : [{ transform: 'none', width: innerWidth + 'px', height: innerHeight + 'px' }, { transform: b, width: to.width + 'px', height: to.height + 'px' }], { duration: 320, easing: 'cubic-bezier(.3,.8,.2,1)' });
  emit('windows'); focus(w);
}
const saveGeo = debounce(() => { const g = local.get('geo', {}); for (const w of wins) if (!w.tile && !w.full) g[w.app] = w.r; local.set('geo', g); }, 400);
const keepGeo = w => { if (!w.tile && !isMobile()) saveGeo(); };

/* ── Gestes ── */
let ghost;
const zone = (x, y) => { const a = area(), e = 14, c = 90; if (x <= e) return y < a.y + c ? 'tl' : y > a.y + a.h - c ? 'bl' : 'left'; if (x >= innerWidth - e) return y < a.y + c ? 'tr' : y > a.y + a.h - c ? 'br' : 'right'; if (y <= BAR + 2) return 'max'; return null; };
function showGhost(z) { if (!z) { ghost?.classList.remove('on'); return; } ghost ||= W.layer.parentNode.appendChild(h('div.ghost')); const r = tileRect(z, area()); Object.assign(ghost.style, { transform: `translate3d(${r.x}px,${r.y}px,0)`, width: r.w + 'px', height: r.h + 'px', zIndex: W.top - 1 }); ghost.classList.add('on'); }
function bind(w) {
  w.el.addEventListener('pointerdown', () => focus(w), true);
  drag(w.bar, {
    start: e => (e.target.closest('button,input,select,textarea,a,[data-nodrag]') || w.full || isMobile()) ? null : { ox: w.r.x, oy: w.r.y, e, from: w.tile ? { ...(w.prev || w.r) } : { ...w.r } },
    move: (c, dx, dy, e) => {
      if (w.tile) { const p = w.prev || w.r, k = (c.e.clientX - w.r.x) / w.r.w; w.tile = null; w.el.classList.remove('tiled'); w.r = { ...p, x: c.e.clientX - p.w * k, y: w.r.y }; c.ox = w.r.x; c.oy = w.r.y; }
      w.r.x = clamp(c.ox + dx, 90 - w.r.w, innerWidth - 90); w.r.y = clamp(c.oy + dy, BAR, innerHeight - 50); place(w); const z = zone(e.clientX, e.clientY); if (z !== c.z) { c.z = z; showGhost(z); }
    },
    end: (c, moved) => { showGhost(null); if (!moved) return; if (!c.z) return keepGeo(w); tile(w, c.z); w.prev = c.from; }
  });
  w.bar.addEventListener('dblclick', e => { if (!e.target.closest('button,input,select,a')) maximize(w); });
  for (const g of $$('.grip', w.el)) drag(g, {
    threshold: 0, start: () => w.full || isMobile() ? null : { r: { ...w.r }, d: g.dataset.d },
    move: (c, dx, dy) => { const [mw, mh] = w.A.min, r = { ...c.r }; if (c.d.includes('e')) r.w = Math.max(mw, c.r.w + dx); if (c.d.includes('s')) r.h = Math.max(mh, c.r.h + dy); if (c.d.includes('w')) { r.w = Math.max(mw, c.r.w - dx); r.x = c.r.x + c.r.w - r.w; } if (c.d.includes('n')) { r.h = Math.max(mh, c.r.h - Math.max(dy, BAR - c.r.y)); r.y = c.r.y + c.r.h - r.h; } w.tile = null; w.el.classList.remove('tiled'); w.r = r; place(w); },
    end: (c, m) => m && keepGeo(w)
  });
  let t = 0; const z = $('.zoom', w.el); // survol du bouton vert : dispositions
  z.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || isMobile()) return; t = setTimeout(() => menu([{ head: 'Déplacer et redimensionner' }, ...layoutItems(w)], { anchor: z }), 650); }); z.addEventListener('pointerleave', () => clearTimeout(t)); z.addEventListener('click', () => clearTimeout(t));
}
export const layoutItems = w => [{ label: 'Moitié gauche', icon: 'left', action: () => tile(w, 'left') }, { label: 'Moitié droite', icon: 'right', action: () => tile(w, 'right') }, { label: 'Remplir', icon: 'maxi', action: () => maximize(w) }, { label: 'Centrer', icon: 'center', action: () => tile(w, 'center') }, { label: 'Quart supérieur gauche', icon: 'quarter', action: () => tile(w, 'tl') }, '-', { label: w?.full ? 'Quitter le plein écran' : 'Plein écran', icon: 'full', action: () => fullscreen(w) }];
export function sideBySide() { const v = visible().sort((a, b) => b.el.style.zIndex - a.el.style.zIndex); if (v[1]) tile(v[1], 'right'); if (v[0]) { tile(v[0], 'left'); focus(v[0]); } }
export function cycle(back) { const v = visible(); if (v.length < 2) return; const i = v.indexOf(W.active); focus(v[(i + (back ? -1 : 1) + v.length) % v.length]); }

/* ── Bureaux ── */
export function switchSpace(i) { const n = S.prefs.spaces41 || 1; i = clamp(i, 0, n - 1); if (i === W.space) return; const dir = i > W.space ? 1 : -1; W.space = i; for (const w of wins) w.el.classList.toggle('elsewhere', w.space !== i); W.active = null; if (!calm()) W.layer.animate([{ translate: `${dir * 60}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }); next(); emit('space'); }
export function addSpace() { const n = S.prefs.spaces41 || 1; if (n < 6) setPrefs({ spaces41: n + 1 }); emit('space'); return n; }
export function removeSpace(i) { const n = S.prefs.spaces41 || 1; if (n < 2) return; for (const w of wins) { if (w.space === i) w.space = Math.max(0, i - 1); else if (w.space > i) w.space--; } if (W.space >= i) W.space = Math.max(0, W.space - 1); for (const w of wins) w.el.classList.toggle('elsewhere', w.space !== W.space); setPrefs({ spaces41: n - 1 }); emit('space'); next(); }
export function sendTo(w, i) { w.space = i; w.el.classList.toggle('elsewhere', i !== W.space); if (W.active === w && i !== W.space) { W.active = null; w.el.classList.remove('active'); next(); } emit('space'); }

/* ── Session ── */
const saveSession = debounce(() => local.set('session', wins.filter(w => !['preview', 'terminal'].includes(w.app)).map(w => ({ app: w.app, min: w.min, space: w.space, args: w.api?.session?.() || null }))), 500);
export async function reopen() { if (S.prefs.v7RestoreWindows === false || isMobile()) return; for (const s of local.get('session', []).slice(0, 8)) { if (!installed(s.app)) continue; const w = await open(s.app, { ...(s.args || {}), fresh: true }); if (w && s.space < (S.prefs.spaces41 || 1) && s.space !== W.space) sendTo(w, s.space); if (w && s.min) { w.min = true; w.el.classList.add('hidden'); if (W.active === w) { W.active = null; next(); } emit('windows'); } } }
addEventListener('resize', debounce(() => { const a = area(); for (const w of wins) { if (w.tile) w.r = tileRect(w.tile, a, w.r); else { w.r.w = Math.min(w.r.w, Math.max(w.A.min[0], innerWidth - GAP * 2)); w.r.h = Math.min(w.r.h, Math.max(w.A.min[1], a.h - GAP)); w.r.x = clamp(w.r.x, 90 - w.r.w, innerWidth - 90); w.r.y = clamp(w.r.y, BAR, innerHeight - 50); } place(w); } }, 80));
on('windows', saveSession);
