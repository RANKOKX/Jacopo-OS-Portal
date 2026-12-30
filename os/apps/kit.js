// Gabarit commun des apps : barre latérale + contenu.
import { h, fill } from '../ui.js';
import { icon } from '../icons.js';
import { docIcon } from '../files.js';
export function frame(w, { side = true } = {}) {
  const s = side ? h('aside.side') : null, m = h('div.main'); w.body.replaceChildren(...(s ? [s, m] : [m]));
  s?.addEventListener('click', e => { if (e.target.closest('.si')) w.el.classList.remove('side-open'); }); m.addEventListener('pointerdown', () => w.el.classList.remove('side-open'), true); return [s, m];
}
export const si = (ic, label, o = {}) => h('button.si', { class: o.on ? 'on' : '', onclick: o.onclick, title: o.title, data: o.folder !== undefined ? { folder: o.folder } : {} }, typeof ic === 'string' ? icon(ic) : ic, h('span', {}, label), o.count != null && h('small', {}, o.count));
export const sh = t => h('div.sh', {}, t);
