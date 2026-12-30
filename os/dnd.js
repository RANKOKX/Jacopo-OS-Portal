// Glisser-déposer interne d'éléments (Finder ↔ bureau ↔ dossiers ↔ Dock), au pointeur : fonctionne aussi au doigt.
import { h, $$, drag, eatClick } from './ui.js';
import { item, isInside } from './store.js';
import { moveTo } from './drive.js';
import { docIcon } from './files.js';
import { dockTarget, dropOnApp } from './shell.js';
export function dragItems(el, ids, { onDesktop, from } = {}) {
  drag(el, { threshold: 6, hold: 320, start: e => e.target.closest('input') ? null : { ids: ids() },
    move: (c, dx, dy, e) => {
      if (!c.g) { if (!c.ids.length) return; c.g = h('div.drag-ghost', {}, c.ids.slice(0, 3).map(i => h('span', {}, docIcon(item(i)))), c.ids.length > 1 && h('b', {}, c.ids.length)); document.body.append(c.g); el.classList.add('moving'); }
      c.g.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; const under = document.elementsFromPoint(e.clientX, e.clientY), d = dockTarget(e.clientX, e.clientY);
      const f = d ? null : under.map(x => x.closest?.('[data-folder]')).find(Boolean), id = f?.dataset.folder, ok = !!f && !c.ids.some(i => i === id || (id && isInside(id, i))), t = d || (ok ? f : null);
      if (t !== c.t) { $$('.drop').forEach(x => x.classList.remove('drop')); t?.classList.add('drop'); c.t = t; } c.dock = d; c.folder = ok ? id : undefined; c.desk = !d && !f && !under.some(x => x.id === 'dock') && !under.some(x => x.closest?.('.win')) && under.some(x => x.id === 'desktop');
    },
    end: (c, moved, e) => { c.g?.remove(); el.classList.remove('moving'); $$('.drop').forEach(x => x.classList.remove('drop')); if (!moved || !c.g) return; eatClick(); if (c.dock) dropOnApp(c.dock.dataset.app, c.ids); else if (c.folder !== undefined) moveTo(c.ids, c.folder || null); else if (c.desk) onDesktop ? onDesktop(c.ids, e) : moveTo(c.ids, null); }
  });
}
