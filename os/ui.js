// Briques d'interface : DOM sûr (jamais de HTML non échappé), menus, dialogues, gestes.
import { icon } from './icons.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** Crée un élément. Les enfants texte passent toujours par textContent : pas d'injection possible. */
export function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (name === 'button') el.type = 'button';
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) p.startsWith('--') ? el.style.setProperty(p, x) : (el.style[p] = x);
    else if (k === 'data') Object.assign(el.dataset, v);
    else if (k === 'icon') el.append(icon(v));
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !['list', 'form', 'type', 'role', 'width', 'height'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) { for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k))); }
export function fill(el, ...kids) { el.replaceChildren(); add(el, kids); return el; }

export const debounce = (fn, ms) => { let t; const f = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; f.cancel = () => clearTimeout(t); f.now = (...a) => { clearTimeout(t); fn(...a); }; return f; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
export const fold = (s = '') => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const isMobile = () => document.body.classList.contains('mobile');
export const calm = () => document.documentElement.classList.contains('calm');

export function bytes(n) {
  n = Number(n); if (!n) return '—';
  const u = ['o', 'Ko', 'Mo', 'Go', 'To']; let i = 0;
  while (n >= 1000 && i < 4) { n /= 1000; i++; }
  return `${n.toLocaleString('fr-FR', { maximumFractionDigits: i > 1 ? 1 : 0 })} ${u[i]}`;
}
export const ms = v => !v ? 0 : typeof v.toMillis === 'function' ? v.toMillis() : typeof v.toDate === 'function' ? +v.toDate() : v.seconds ? v.seconds * 1000 : +new Date(v) || 0;
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function ago(v) {
  const t = ms(v); if (!t) return '—';
  const s = (Date.now() - t) / 1000, d = new Date(t);
  if (s < 60) return 'À l’instant';
  if (s < 3600) return `Il y a ${Math.floor(s / 60)} min`;
  if (dayKey(d) === dayKey()) return `Aujourd’hui ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  if (dayKey(d) === dayKey(new Date(Date.now() - 864e5))) return 'Hier';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}

/* ───────── Menus (contextuels, barre des menus) ───────── */
let openMenu = null;
export function closeMenus() { openMenu?.close(); }
/** items : {label, icon, key, action, danger, disabled, check, sub:[…]} ou '-' */
export function menu(items, { x = 0, y = 0, anchor = null, align = 'left', onclose, from } = {}) {
  if (!from) closeMenus();
  const list = items.filter(Boolean).filter((it, i, a) => it !== '-' || (i && a[i - 1] !== '-' && i < a.length - 1));
  const el = h('div.menu.glass', { role: 'menu', tabindex: -1 });
  let sub = null, subT = 0;
  const hasCheck = list.some(i => i.check !== undefined), hasIcon = list.some(i => i.icon);
  const run = it => { if (it.disabled || it.sub) return; closeMenus(); it.action?.(); };
  for (const it of list) {
    if (it === '-') { el.append(h('hr')); continue; }
    if (it.head) { el.append(h('div.menu-head', {}, it.head)); continue; }
    const b = h('button.menu-row', { role: 'menuitem', disabled: it.disabled, class: it.danger ? 'danger' : '', onclick: e => { e.stopPropagation(); run(it); } },
      hasCheck && h('span.menu-check', {}, it.check ? icon('check') : ''), hasIcon && h('span.menu-ic', {}, it.icon ? icon(it.icon) : ''),
      h('span.menu-label', {}, it.label), it.key && h('kbd', {}, it.key), it.sub && icon('chev-r'));
    b.addEventListener('pointerenter', () => {
      b.focus({ preventScroll: true }); clearTimeout(subT); sub?.close(); sub = null;
      if (it.sub && !it.disabled) subT = setTimeout(() => { const r = b.getBoundingClientRect(); sub = menu(it.sub, { x: r.right - 4, y: r.top - 6, flipX: r.left, from: el }); }, 110);
    });
    if (it.sub) b.addEventListener('click', () => { if (!sub) { const r = b.getBoundingClientRect(); sub = menu(it.sub, { x: r.right - 4, y: r.top - 6, from: el }); } });
    el.append(b);
  }
  document.body.append(el);
  if (anchor) { const r = anchor.getBoundingClientRect(); x = align === 'right' ? r.right - el.offsetWidth : r.left; y = r.bottom + 6; if (y + el.offsetHeight > innerHeight - 8) y = r.top - el.offsetHeight - 6; }
  const px = clamp(x, 8, innerWidth - el.offsetWidth - 8), py = clamp(y, 8, Math.max(8, innerHeight - el.offsetHeight - 8));
  Object.assign(el.style, { left: px + 'px', top: py + 'px', transformOrigin: `${clamp(x - px, 0, el.offsetWidth)}px ${clamp(y - py, 0, el.offsetHeight)}px` });
  const m = { el, close() { sub?.close(); el.classList.add('out'); setTimeout(() => el.remove(), 130); if (openMenu === m) { openMenu = null; onclose?.(); } } };
  if (!from) { openMenu = m; el.focus({ preventScroll: true }); }
  el.addEventListener('keydown', e => {
    const rows = $$('.menu-row:not(:disabled)', el), i = rows.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') rows[(i + 1) % rows.length]?.focus(); else if (e.key === 'ArrowUp') rows[(i - 1 + rows.length) % rows.length]?.focus();
    else if (e.key === 'Escape') closeMenus(); else return;
    e.preventDefault(); e.stopPropagation();
  });
  el.addEventListener('contextmenu', e => e.preventDefault());
  return m;
}
addEventListener('pointerdown', e => { if (openMenu && !e.target.closest('.menu') && !e.target.closest('[data-menubar]')) closeMenus(); }, true);
addEventListener('blur', () => closeMenus());

/** Menu contextuel : clic droit, ou appui long au doigt. */
export function onContext(el, fn) {
  let t = 0, sx = 0, sy = 0;
  el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); fn(e); });
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; sx = e.clientX; sy = e.clientY; clearTimeout(t); t = setTimeout(() => { navigator.vibrate?.(8); el.dataset.held = '1'; setTimeout(() => delete el.dataset.held, 600); fn({ clientX: sx, clientY: sy, target: e.target, preventDefault() {} }); }, 480); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => clearTimeout(t));
  el.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 9) clearTimeout(t); });
}

/* ───────── Dialogues ───────── */
export function dialog({ title, message, body, buttons = [{ label: 'OK', value: true, primary: true }], ic, input, wide }) {
  return new Promise(res => {
    const last = document.activeElement;
    const field = input && h('input.field', { value: input.value || '', placeholder: input.placeholder || '', type: input.type || 'text', maxLength: input.max || 200, 'aria-label': title });
    const form = h('form.dialog.glass', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title, class: wide ? 'wide' : '', onsubmit: e => { e.preventDefault(); const p = buttons.find(b => b.primary); done(p); } },
      ic && h('div.dialog-ic', {}, typeof ic === 'string' ? icon(ic) : ic), h('h3', {}, title), message && h('p', {}, message), body, field,
      h('div.dialog-btns', {}, buttons.map(b => h('button.btn', { class: (b.primary ? 'primary ' : '') + (b.danger ? 'danger' : ''), onclick: e => { e.preventDefault(); done(b); } }, b.label))));
    const veil = h('div.veil', {}, form);
    let over = false;
    const done = b => { if (over) return; if (b?.check && b.check(form) === false) return; over = true; veil.classList.add('out'); setTimeout(() => veil.remove(), 160); last?.focus?.({ preventScroll: true }); res(b ? (input ? (b.primary ? field.value : null) : b.value) : (input ? null : false)); };
    veil.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') done(null); if (e.key === 'Tab') trap(e, form); });
    veil.addEventListener('pointerdown', e => { if (e.target === veil) done(null); });
    document.body.append(veil);
    const f = field || $('input,select,textarea', form) || $('.btn.primary', form); f?.focus(); field?.select();
  });
}
function trap(e, root) { const f = $$('button,input,select,textarea,a[href]', root).filter(x => !x.disabled); if (!f.length) return; const a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
export const ask = (title, message, ok = 'Confirmer', danger = true) => dialog({ title, message, ic: danger ? 'warn' : 'info', buttons: [{ label: 'Annuler', value: false }, { label: ok, value: true, primary: true, danger }] });
export const prompt = (title, value = '', opts = {}) => dialog({ title, message: opts.message, input: { value, placeholder: opts.placeholder, type: opts.type, max: opts.max }, buttons: [{ label: 'Annuler', value: null }, { label: opts.ok || 'OK', primary: true }] }).then(v => v == null ? null : (opts.type === 'password' ? v : v.trim() || null));
/** Formulaire générique : fields = [{name,label,type,value,options,required}] → objet ou null */
export async function formDialog(title, fields, ok = 'Enregistrer') {
  const box = h('div.form', {}, fields.map(f => {
    let c;
    if (f.type === 'select') c = h('select.field', { name: f.name }, f.options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v, selected: String(v) === String(f.value ?? '') }, l); }));
    else if (f.type === 'textarea') c = h('textarea.field', { name: f.name, rows: f.rows || 3, value: f.value || '', placeholder: f.placeholder || '' });
    else if (f.type === 'checkbox') return h('label.form-row.inline', {}, h('input.switch', { type: 'checkbox', name: f.name, checked: !!f.value }), h('span', {}, f.label));
    else c = h('input.field', { name: f.name, type: f.type || 'text', value: f.value ?? '', required: f.required, placeholder: f.placeholder || '', maxLength: f.max || 200, inputMode: f.inputMode || '' });
    return h('label.form-row', {}, h('span', {}, f.label), c);
  }));
  let out = null;
  const good = await dialog({ title, body: box, wide: true, buttons: [{ label: 'Annuler', value: false }, { label: ok, value: true, primary: true, check: fm => { if (!fm.reportValidity()) return false; out = {}; for (const f of fields) { const c = fm.elements[f.name]; out[f.name] = f.type === 'checkbox' ? c.checked : c.value.trim(); } } }] });
  return good ? out : null;
}

/* ───────── Glisser au pointeur (souris, doigt, stylet) ───────── */
export function drag(el, { start, move, end, threshold = 4, hold = 0 }) {
  el.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    const ctx = start(e); if (!ctx) return;
    const sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch'; let on = false, raf = 0, last = e, ready = !(hold && touch), ht = 0;
    if (!ready) ht = setTimeout(() => ready = true, hold);
    const mv = ev => {
      if (ev.pointerId !== e.pointerId) return; last = ev;
      if (!on) { const d = Math.hypot(ev.clientX - sx, ev.clientY - sy); if (d < threshold) return; if (!ready) return stop(ev, true); on = true; document.body.classList.add('dragging'); ctx.begin?.(ev); }
      raf ||= requestAnimationFrame(() => { raf = 0; move(ctx, last.clientX - sx, last.clientY - sy, last); });
    };
    const stop = (ev, abort) => {
      if (ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return;
      clearTimeout(ht); cancelAnimationFrame(raf); document.body.classList.remove('dragging');
      for (const [n, f] of evs) removeEventListener(n, f, true);
      if (on && raf) move(ctx, last.clientX - sx, last.clientY - sy, last);
      end?.(ctx, on && abort !== true && ev.type !== 'pointercancel', last);
    };
    const noTouch = ev => { if (on) ev.preventDefault(); };
    const evs = [['pointermove', mv], ['pointerup', stop], ['pointercancel', stop]];
    for (const [n, f] of evs) addEventListener(n, f, true);
    el.addEventListener('touchmove', noTouch, { passive: false });
    addEventListener('pointerup', () => el.removeEventListener('touchmove', noTouch), { once: true });
  });
}

/* ───────── Petits composants ───────── */
export const btn = (label, onclick, o = {}) => h('button.btn', { class: (o.primary ? 'primary ' : '') + (o.danger ? 'danger ' : '') + (o.class || ''), onclick, title: o.title, disabled: o.disabled }, o.icon && icon(o.icon), label);
export const tool = (ic, title, onclick, o = {}) => h('button.tool', { title, 'aria-label': title, onclick, class: (o.on ? 'on ' : '') + (o.class || ''), disabled: o.disabled }, icon(ic), o.label && h('span', {}, o.label));
export const empty = (ic, title, text, ...actions) => h('div.empty', {}, icon(ic), h('h3', {}, title), h('p', {}, text), actions.length ? h('div.row', {}, actions) : null);
export function segmented(opts, value, onchange) {
  const el = h('div.seg', { role: 'tablist' }, opts.map(([v, l, ic]) => h('button', { role: 'tab', 'aria-selected': String(v === value), title: ic ? l : '', 'aria-label': l, onclick: () => { for (const b of el.children) b.setAttribute('aria-selected', String(b.dataset.v === String(v))); onchange(v); }, data: { v } }, ic ? icon(ic) : l)));
  return el;
}
export const search = (placeholder, oninput, value = '') => h('label.search', {}, icon('search'), h('input', { type: 'search', placeholder, value, 'aria-label': placeholder, autocomplete: 'off', spellcheck: false, oninput: e => oninput(e.target.value, e) }));
export const slider = (value, oninput, o = {}) => { const set = i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); const i = h('input.slider', { type: 'range', min: o.min ?? 0, max: o.max ?? 100, step: o.step ?? 1, 'aria-label': o.label || '', oninput: e => { set(e.target); oninput(Number(e.target.value), false); }, onchange: e => oninput(Number(e.target.value), true) }); i.value = value; set(i); i.sync = v => { i.value = v; set(i); }; return i; };
export const toggle = (value, onchange, label = '') => h('input.switch', { type: 'checkbox', role: 'switch', checked: !!value, 'aria-label': label, onchange: e => onchange(e.target.checked) });

export function download(blob, name) { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
export function pick({ accept = '', multiple = false } = {}) { return new Promise(r => { const i = h('input', { type: 'file', accept, multiple, style: { display: 'none' } }); i.onchange = () => { r([...i.files]); i.remove(); }; i.addEventListener('cancel', () => { r([]); i.remove(); }); document.body.append(i); i.click(); }); }
export async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch { const t = h('textarea', { value: text, style: { position: 'fixed', opacity: 0 } }); document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } }

/** Après un glisser : avale le clic que le navigateur envoie juste derrière. */
export function eatClick() { const f = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', f, { capture: true, once: true }); setTimeout(() => removeEventListener('click', f, true), 60); }
