import { h, tool, fill, menu } from '../ui.js';
import { item } from '../store.js';
import { kindOf, appsFor } from '../files.js';
import { renderPreview } from '../quicklook.js';
import { downloadItem, openItem } from '../open.js';
import { APPS, installed } from '../registry.js';
export default function preview(w, args) {
  const box = h('div.ql-body.pw'); let id = null, clean = null, z = 1, rot = 0; w.body.replaceChildren(h('div.main', {}, box)); const ap = () => { const i = box.querySelector('img'); if (i) i.style.transform = `scale(${z}) rotate(${rot}deg)`; };
  const show = async x => { id = x; z = 1; rot = 0; const it = item(x); if (!it) return w.close(); clean?.(); clean = null; w.setTitle(it.name); const im = kindOf(it) === 'image'; w.setTools(h('span.gap'), im && tool('minus', 'Réduire', () => { z = Math.max(.2, z / 1.25); ap(); }), im && tool('plus', 'Agrandir', () => { z = Math.min(8, z * 1.25); ap(); }), im && tool('refresh', 'Faire pivoter', () => { rot += 90; ap(); }), more, tool('download', 'Télécharger', () => downloadItem(item(id)))); clean = await renderPreview(box, it); };
  const more = tool('external', 'Ouvrir avec', () => menu(appsFor(item(id)).filter(a => a !== 'preview' && installed(a)).map(a => ({ label: APPS[a].name, action: () => openItem(id, a) })), { anchor: more })); box.addEventListener('wheel', e => { if (!box.querySelector('img')) return; e.preventDefault(); z = Math.min(8, Math.max(.2, z * (e.deltaY < 0 ? 1.1 : .91))); ap(); }, { passive: false });
  w.on('items', () => { const i = item(id); if (!i || i.deleted) w.close(); else w.setTitle(i.name); }); w.later(() => clean?.()); if (args.itemId) show(args.itemId); return { onArgs: a => a.itemId && show(a.itemId) };
}
