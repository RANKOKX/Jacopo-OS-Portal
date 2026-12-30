// Glisser-déposer interne d'éléments, au pointeur (souris, trackpad, doigt) : bureau, Finder, Photos, Musique → bureau, dossiers, Dock, fenêtres d'apps.
import { h, $$, drag, eatClick } from './ui.js';
import { item, isInside } from './store.js';
import { moveTo } from './drive.js';
import { docIcon, accepts } from './files.js';
import { dockTarget, dropOnApp } from './shell.js';
import { APPS } from './registry.js';
import { wins, focus } from './wm.js';

let placeOnDesktop = null; export const setDesktopDrop = f => placeOnDesktop = f;
const CLIP = new Set(['jacopo-text', 'jacopo-slides', 'jacopo-pdf']); // ces apps reçoivent aussi une image, insérée dans le document ouvert
const isImg = i => /^image\//.test(i?.mime || '') || /\.(png|jpe?g|gif|webp|avif)$/i.test(i?.name || '');

/** Ce qui se trouve sous le pointeur, en s'arrêtant à la première surface : une fenêtre cache ce qu'elle recouvre. */
function target(x, y, ids) {
  const dock = dockTarget(x, y); if (dock) return { el: dock, drop: () => dropOnApp(dock.dataset.app, ids) };
  const under = document.elementsFromPoint(x, y), win = under.map(e => e.closest?.('.win')).find(Boolean);
  const free = e => { const f = e?.dataset.folder; return f !== undefined && !ids.some(i => i === f || (f && isInside(f, i))); };
  if (win) {
    const f = under.filter(e => win.contains(e)).map(e => e.closest('[data-folder]')).find(e => e && win.contains(e));
    if (f) return free(f) ? { el: f, drop: () => moveTo(ids, f.dataset.folder || null) } : null;
    const app = win.dataset.app, w = wins.find(v => v.el === win), its = ids.map(item).filter(Boolean), im = CLIP.has(app) && w?.api?.insert ? its.filter(isImg) : [];
    if (im.length) return { el: win, drop: () => w.api.insert(im.map(i => i.id)) };
    const ok = APPS[app] ? its.filter(i => accepts(app, i)) : [];
    return ok.length ? { el: win, drop: () => { if (w) focus(w); if (w?.api?.onArgs) w.api.onArgs({ itemId: ok[0].id }); else dropOnApp(app, [ok[0].id]); ok.slice(1).forEach(i => dropOnApp(app, [i.id])); } } : null;
  }
  const f = under.map(e => e.closest?.('.ico[data-folder]')).find(e => e && !ids.includes(e.dataset.id)); if (f && free(f)) return { el: f, drop: () => moveTo(ids, f.dataset.folder) };
  return under.some(e => e.id === 'desktop') ? { desk: true } : null;
}
/** `nodes(ids)` : éléments réels à suivre au pixel près (bureau). Sans lui, une pile d'icônes suit le pointeur. */
export function dragItems(el, ids, { nodes } = {}) {
  drag(el, { threshold: 5, hold: 320, start: e => e.target.closest('input') ? null : { ids: ids(), sx: e.clientX, sy: e.clientY },
    move: (c, dx, dy, e) => {
      if (!c.ids.length) return;
      if (!c.g) {
        const els = nodes?.(c.ids) || []; c.real = els.length > 0;
        c.g = c.real ? h('div.drag-real', {}, els.map(n => { const r = n.getBoundingClientRect(), k = n.cloneNode(true); k.removeAttribute('data-folder'); k.classList.remove('drop'); k.style.transform = `translate(${r.left}px,${r.top}px)`; return k; }))
          : h('div.drag-ghost', {}, c.ids.slice(0, 3).map(i => h('span', {}, docIcon(item(i)))), c.ids.length > 1 && h('b', {}, c.ids.length));
        c.els = els.length ? els : [el]; document.body.append(c.g); c.els.forEach(n => n.classList.add('moving'));
      }
      c.g.style.transform = c.real ? `translate3d(${dx}px,${dy}px,0)` : `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      const t = target(e.clientX, e.clientY, c.ids); if (t?.el !== c.t?.el) { $$('.drop').forEach(x => x.classList.remove('drop')); t?.el?.classList.add('drop'); } c.t = t; c.g.classList.toggle('no', !t);
    },
    end: (c, moved, e) => {
      c.g?.remove(); c.els?.forEach(n => n.classList.remove('moving')); $$('.drop').forEach(x => x.classList.remove('drop')); if (!moved || !c.g) return; eatClick();
      if (c.t?.drop) c.t.drop(); else if (c.t?.desk) placeOnDesktop(c.ids, { x: e.clientX, y: e.clientY, dx: e.clientX - c.sx, dy: e.clientY - c.sy, real: c.real });
    }
  });
}
