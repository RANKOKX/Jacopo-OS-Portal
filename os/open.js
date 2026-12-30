// Ouvre un élément avec la bonne app — utilisé par le bureau, le Finder, Spotlight, les widgets, le Terminal…
import { S, item, touchRecent } from './store.js';
import { appsFor } from './files.js';
import { open } from './wm.js';
import { getBlob } from './drive.js';
import { download } from './ui.js';
import { notify } from './notify.js';
export function openItem(id, app) {
  const it = item(id); if (!it) return;
  if (it.deleted) return open('trash');
  if (it.type === 'folder') return open('explorer', { folder: id });
  touchRecent(id); const a = app || appsFor(it, S.prefs.defaultApps)[0];
  if (a) return open(a, { itemId: id });
  return downloadItem(it);
}
export async function downloadItem(it) { try { download(await getBlob(it), it.type === 'note' ? `${it.name}.txt` : it.name); } catch (e) { notify('Téléchargement', e.message, { icon: 'warn' }); } }
