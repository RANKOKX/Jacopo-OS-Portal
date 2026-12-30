// Pont entre le bureau et une app Studio isolée : même session, mêmes données, un seul accès Firebase et Drive.
import { S, on, setPrefs, addItem, updateItem, touchRecent } from './store.js';
import { D, driveReady, needDrive, dropBlob, getBlob, saveFromStudio } from './drive.js';
import { notify } from './notify.js';
import { open } from './wm.js';
import { openItem } from './open.js';
import { dark, fillAccent } from './theme.js';
/** Recopie un objet venu du cadre avec les prototypes du bureau (Firestore refuse les objets d'un autre « royaume »). */
export function adopt(v) { if (v === null || typeof v !== 'object') return v; const t = Object.prototype.toString.call(v); if (t === '[object Date]') return new Date(+v); if (Array.isArray(v)) return v.map(adopt); const n = v.constructor?.name; if (t === '[object Object]' && (!v.constructor || n === 'Object')) return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, adopt(x)])); return v; }
export function bridge(w, onReady) {
  const offs = [], b = {
    get user() { return S.user; }, get items() { return S.items; }, get prefs() { return S.prefs; }, get installed() { return S.installed; }, get bookmarks() { return S.bookmarks; }, get data() { return S.data; }, get token() { return driveReady() ? D.token : null; }, get folder() { return D.folder; }, dark, fill: () => fillAccent(S.prefs.accent),
    needDrive, save: (n, b, m, id) => saveFromStudio(String(n), b, m, id), blob: id => getBlob(S.items.find(x => x.id === id)), addItem: d => addItem(adopt(d)), updateItem: (id, p) => { const i = S.items.find(x => x.id === id); if (i?.driveFileId) dropBlob(i.driveFileId); return updateItem(id, adopt(p)); }, setPrefs: p => setPrefs(adopt(p)), now: () => S.fb.serverTimestamp(),
    notify: (t, m, k) => notify(t, m, { app: w.app, transient: true, icon: k === 'error' ? 'warn' : undefined }), open: (a, x) => open(a, adopt(x) || {}), openItem, recent: touchRecent, title: t => w.setTitle(t), ready: onReady, on: (e, f) => { const o = on(e, f); offs.push(o); return o; }, dispose: () => offs.splice(0).forEach(f => f())
  }; return b;
}
