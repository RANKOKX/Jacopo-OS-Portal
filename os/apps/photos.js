import { h, $, fill, tool, slider, empty, pick, ms, menu, onContext, isMobile, calm } from '../ui.js';
import { icon } from '../icons.js';
import { S, item, alive, updateItem, local } from '../store.js';
import { kindOf } from '../files.js';
import { thumb, getBlob, importFiles, trash, driveReady, connectDrive } from '../drive.js';
import { dragItems } from '../dnd.js';
import { itemMenu } from '../itemmenu.js';
import { setDriveWallpaper } from '../theme.js';
import { open } from '../wm.js';
import { notify } from '../notify.js';
import { downloadItem } from '../open.js';
import { frame, si, sh } from './kit.js';
export default function photos(w, args) {
  const [side, main] = frame(w); let scope = 'all', size = local.get('photoSize', 150), view = null;
  const all = () => alive().filter(i => ['image', 'video'].includes(kindOf(i))).sort((a, b) => ms(b.createdAt) - ms(a.createdAt)), list = () => all().filter(i => scope === 'all' ? true : scope === 'fav' ? i.favorite : scope === 'video' ? kindOf(i) === 'video' : i.parentId === scope);
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const it = item(e.target.dataset.id); if (it && kindOf(it) === 'image') thumb(it).then(u => { const m = h('img', { src: u, alt: it.name, draggable: false }); m.onload = () => m.classList.add('in'); e.target.prepend(m); }).catch(() => e.target.classList.add('off')); }), { rootMargin: '300px' }); w.later(() => io.disconnect());
  function draw() {
    const l = list(), A = all(), albums = [...new Set(A.map(i => i.parentId).filter(Boolean))].map(item).filter(Boolean); w.setTitle('Photos');
    fill(side, h('div.side-in', {}, sh('Photothèque'), si('image', 'Tout', { on: scope === 'all', count: A.length, onclick: () => { scope = 'all'; draw(); } }), si('star', 'Favoris', { on: scope === 'fav', onclick: () => { scope = 'fav'; draw(); } }), si('video', 'Vidéos', { on: scope === 'video', onclick: () => { scope = 'video'; draw(); } }), albums.length ? sh('Albums (dossiers)') : null, albums.map(a => si('folder', a.name, { on: scope === a.id, count: A.filter(i => i.parentId === a.id).length, folder: a.id, onclick: () => { scope = a.id; draw(); } }))));
    if (!l.length) return fill(main, empty('image', 'Aucune photo ici', 'Importez des images : elles vont dans votre Google Drive personnel.', h('button.btn.primary', { onclick: imp }, 'Importer des photos')));
    const by = new Map(); for (const i of l) { const k = new Date(ms(i.createdAt) || Date.now()).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); by.has(k) ? by.get(k).push(i) : by.set(k, [i]); }
    fill(main, !driveReady() && h('div.banner', {}, icon('cloud-off'), h('span', {}, 'Drive est déconnecté : seules les vignettes déjà vues s’affichent.'), h('button.btn.small', { onclick: connectDrive }, 'Connecter')), h('div.ph', { style: { '--z': size + 'px' } }, [...by].map(([k, v]) => [h('h2', {}, k), h('div.ph-grid', {}, v.map(i => { const b = h('button.ph-it', { data: { id: i.id }, 'aria-label': i.name, onclick: () => { if (!b.dataset.held) show(i.id); } }, kindOf(i) === 'video' && h('span.ph-v', {}, icon('play')), i.favorite && h('span.ph-f', {}, icon('star-f'))); onContext(b, e => menu(itemMenu([i.id]), { x: e.clientX, y: e.clientY })); dragItems(b, () => [i.id]); io.observe(b); return b; }))])));
  }
  const imp = async () => importFiles(await pick({ multiple: true, accept: 'image/*,video/*' }), S.items.some(i => i.id === 'folder-images' && !i.deleted) ? 'folder-images' : null);
  function show(id) {
    view?.close(); const l = list(); let i = Math.max(0, l.findIndex(x => x.id === id)), url = null, n = 0, z = 1, px = 0, py = 0; if (!l.length) return; const st = h('div.pv-stage'), nm = h('b'), pos = h('small');
    const apply = m => m && (m.style.transform = `translate(${px}px,${py}px) scale(${z})`);
    const load = async d => { i = (i + d + l.length) % l.length; const it = l[i], my = ++n; z = 1; px = py = 0; nm.textContent = it.name; pos.textContent = `${i + 1} / ${l.length}`; fv.classList.toggle('on', !!item(it.id)?.favorite); const im = kindOf(it) === 'image'; if (im) thumb(it).then(u => my === n && !st.querySelector('.full') && fill(st, h('img.lo', { src: u, alt: '' }))).catch(() => {}); else fill(st, h('div.spin')); try { const b = await getBlob(it); if (my !== n) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); const m = im ? h('img.full', { src: url, alt: it.name, draggable: false }) : h('video.full', { src: url, controls: true, autoplay: true, playsInline: true }); if (im) await m.decode().catch(() => {}); if (my === n) fill(st, m); } catch (e) { if (my === n) fill(st, empty('cloud-off', 'Photo indisponible', e.message)); } };
    const cur = () => l[i], fv = tool('star', 'Favori', () => { const c = item(cur().id); updateItem(c.id, { favorite: !c.favorite }); fv.classList.toggle('on', !c.favorite); });
    const el = h('div.pv', { tabindex: 0 }, h('header', {}, tool('chev-l', 'Retour à la photothèque', () => view.close()), h('div', {}, nm, pos), fv, tool('edit', 'Retoucher dans Studio Photo', () => open('studio-photo', { itemId: cur().id })), tool('screen', 'Définir comme fond d’écran', () => setDriveWallpaper(cur()).then(() => notify('Fond d’écran', 'Nouveau fond en place.', { transient: true, icon: 'check' })).catch(e => notify('Fond d’écran', e.message))), tool('download', 'Télécharger', () => downloadItem(cur())), tool('trash', 'Supprimer', async () => { await trash(cur().id); view.close(); })), st, h('button.pv-n.l', { 'aria-label': 'Précédente', onclick: () => load(-1) }, icon('chev-l')), h('button.pv-n.r', { 'aria-label': 'Suivante', onclick: () => load(1) }, icon('chev-r')));
    st.addEventListener('wheel', e => { e.preventDefault(); z = Math.min(8, Math.max(1, z * (e.deltaY < 0 ? 1.12 : .89))); if (z === 1) px = py = 0; apply(st.querySelector('.full')); }, { passive: false }); st.addEventListener('dblclick', () => { z = z > 1 ? 1 : 2.5; px = py = 0; apply(st.querySelector('.full')); });
    let d = null; st.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, px, py }; }); st.addEventListener('pointermove', e => { if (d && z > 1) { px = d.px + e.clientX - d.x; py = d.py + e.clientY - d.y; apply(st.querySelector('.full')); } }); st.addEventListener('pointerup', e => { if (d && z === 1 && Math.abs(e.clientX - d.x) > 60) load(e.clientX > d.x ? -1 : 1); d = null; });
    el.addEventListener('keydown', e => { if (e.key === 'ArrowRight') load(1); else if (e.key === 'ArrowLeft') load(-1); else if (e.key === 'Escape') view.close(); else return; e.stopPropagation(); e.preventDefault(); });
    view = { close() { n++; if (url) URL.revokeObjectURL(url); el.remove(); view = null; draw(); } }; main.append(el); el.focus(); load(0);
  }
  w.setTools(h('span.gap'), h('div.ph-size', {}, slider(size, (v, e) => { size = v; $('.ph', main)?.style.setProperty('--z', v + 'px'); if (e) local.set('photoSize', v); }, { min: 90, max: 280, label: 'Taille des vignettes' })), tool('plus', 'Importer', imp)); w.on('items drive', () => { if (!view) draw(); }); draw(); if (args.itemId) show(args.itemId);
  return { onArgs: a => a.itemId && show(a.itemId), onClose: () => view?.close(), menus: () => ({ Fichier: [{ label: 'Importer…', action: imp }] }) };
}
