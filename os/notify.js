// Bannières + historique. Les notifications importantes sont gardées dans users/{uid}/appData (kind: notification).
import { h, wait } from './ui.js';
import { icon } from './icons.js';
import { S, saveData, data, deleteData } from './store.js';
import { chime } from './sound.js';

let host; const holder = () => host ||= document.body.appendChild(h('div.toasts', { role: 'status', 'aria-live': 'polite' }));
export const appIcon = id => h('img.app-ic', { src: `assets/icons/apps/${id}.svg`, alt: '', draggable: false });
/** opts : icon, app, sticky, progress (0-1), actions [[label, fn]], transient (pas d'historique), onclick */
export function notify(title, message = '', o = {}) {
  const p = S.prefs, quiet = (p.dnd || p.notificationsEnabled === false || (o.app && p['notify_' + o.app] === false)) && !o.sticky && o.icon !== 'warn';
  if (!o.transient && !o.sticky && S.ready) { saveData('notification', { title: String(title).slice(0, 90), message: String(message).slice(0, 300), when: new Date().toLocaleString('fr-FR'), at: Date.now(), app: o.app || '', icon: o.icon || '' }).catch(() => {}); prune(); }
  if (quiet || !document.body) return { update() {}, close() {} };
  const bar = o.progress != null ? h('progress', { max: 1, value: o.progress }) : null, msg = h('span.toast-msg', {}, message);
  const el = h('div.toast.glass', { onclick: e => { if (!e.target.closest('button') && o.onclick) { o.onclick(); close(); } } },
    h('div.toast-ic', {}, o.app ? appIcon(o.app) : icon(o.icon || 'bell')), h('div.toast-body', {}, h('b', {}, title), msg, bar, o.actions && h('div.row', {}, o.actions.map(([l, f]) => h('button.btn.small', { onclick: () => { f(); close(); } }, l)))),
    h('button.toast-x', { 'aria-label': 'Fermer', onclick: () => close() }, icon('x')));
  let gone = false, t = 0; const close = () => { if (gone) return; gone = true; clearTimeout(t); el.classList.add('out'); setTimeout(() => el.remove(), 260); };
  const arm = () => { if (!o.sticky) t = setTimeout(close, o.actions ? 8000 : 4600); }; el.addEventListener('pointerenter', () => clearTimeout(t)); el.addEventListener('pointerleave', arm); arm();
  let sx = 0; el.addEventListener('pointerdown', e => sx = e.clientX); el.addEventListener('pointerup', e => { if (e.clientX - sx > 50) close(); });
  holder().prepend(el); while (host.children.length > 4) host.lastChild.remove(); if (!o.quietSound && !o.sticky) chime('notify');
  return { close, update(m, v) { msg.textContent = m; if (bar && v != null) bar.value = v; } };
}
export const history = () => data('notification').sort((a, b) => (b.at || Date.parse(b.createdAt) || 0) - (a.at || Date.parse(a.createdAt) || 0));
async function prune() { await wait(2000); for (const x of history().slice(60)) deleteData(x.id).catch(() => {}); }
export const clearHistory = () => Promise.all(history().map(x => deleteData(x.id).catch(() => {})));
