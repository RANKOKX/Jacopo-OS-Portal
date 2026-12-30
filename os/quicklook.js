// Coup d'œil : aperçu immédiat d'un ou plusieurs éléments (barre d'espace).
import { h, fill, bytes, ago, tool } from './ui.js';
import { item } from './store.js';
import { kindOf, KIND_LABEL, docIcon } from './files.js';
import { getBlob } from './drive.js';
import { openItem } from './open.js';
/** Rend un aperçu dans un conteneur et renvoie une fonction de nettoyage. */
export async function renderPreview(box, it) {
  const k = kindOf(it); let url = null; const text = t => fill(box, h('pre.ql-text', {}, t.slice(0, 2e5) || '(vide)'));
  const card = msg => fill(box, h('div.ql-card', {}, docIcon(it), h('b', {}, it.name), h('small', {}, `${KIND_LABEL[k]}${it.size ? ' · ' + bytes(it.size) : ''} · ${ago(it.updatedAt)}`), msg && h('p', {}, msg)));
  if (k === 'note' || (it.content !== undefined && k === 'text')) { text(it.content || ''); return () => {}; }
  if (!['image', 'audio', 'video', 'pdf', 'text'].includes(k)) { card(); return () => {}; }
  fill(box, h('div.spin', { 'aria-label': 'Chargement' }));
  try { const b = await getBlob(it); if (k === 'text') text(await b.text()); else { url = URL.createObjectURL(b); fill(box, k === 'image' ? h('img', { src: url, alt: it.name, draggable: false }) : k === 'video' ? h('video', { src: url, controls: true, autoplay: true, playsInline: true }) : k === 'audio' ? h('div.ql-card', {}, docIcon(it), h('b', {}, it.name), h('audio', { src: url, controls: true, autoplay: true })) : h('iframe', { src: url, title: it.name })); } } catch (e) { card(e.message); }
  return () => url && URL.revokeObjectURL(url);
}
let cur = null;
export async function quickLook(ids) {
  if (cur) return cur(); let i = 0, clean = null; const last = document.activeElement, box = h('div.ql-body'), title = h('b'), its = ids.map(item).filter(Boolean); if (!its.length) return;
  const close = () => { cur = null; clean?.(); v.classList.add('out'); setTimeout(() => v.remove(), 180); last?.focus?.({ preventScroll: true }); };
  const show = async n => { i = (n + its.length) % its.length; clean?.(); clean = null; title.textContent = its[i].name; const my = i, c = await renderPreview(box, its[i]); if (my === i && cur) clean = c; else c(); };
  const v = h('div.veil.ql-veil', { onpointerdown: e => { if (e.target === v) close(); } }, h('div.ql.glass', { role: 'dialog', 'aria-label': 'Coup d’œil', tabindex: -1 }, h('header', {}, tool('x', 'Fermer', close), its.length > 1 && [tool('chev-l', 'Précédent', () => show(i - 1)), tool('chev-r', 'Suivant', () => show(i + 1))], title, h('button.btn.small', { onclick: () => { close(); openItem(its[i].id); } }, 'Ouvrir')), box));
  v.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === ' ' || e.key === 'Escape') { e.preventDefault(); close(); } if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  document.body.append(v); v.firstChild.focus(); cur = close; show(0);
}
