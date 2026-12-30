// Google Drive personnel (scope drive.file). Un seul compte à la fois, vérifié contre le compte du bureau.
import { GOOGLE_DRIVE_CLIENT_ID } from '../google-drive-config.js';
import { S, on, emit, item, addItem, updateItem, removeItem, descendants, alive } from './store.js';
import { notify } from './notify.js';
import { uid } from './ui.js';
import { kindOf, extOf } from './files.js';

const SCOPE = 'https://www.googleapis.com/auth/drive.file', API = 'https://www.googleapis.com/drive/v3/', UP = 'https://www.googleapis.com/upload/drive/v3/';
export const D = { token: null, exp: 0, email: null, quota: null, folder: null, busy: 0 };
export const driveReady = () => !!D.token && Date.now() < D.exp;
let client = null, waiting = null;

/** Demande un jeton. Doit partir d'un geste utilisateur (sinon le navigateur bloque la fenêtre Google). */
export function connectDrive() {
  if (driveReady()) return Promise.resolve(true);
  if (waiting) return waiting.promise;
  const g = window.google?.accounts?.oauth2;
  if (!g) { loadGis(); notify('Google Drive', 'Le service Google se charge. Réessayez dans un instant.', { icon: 'cloud' }); return Promise.resolve(false); }
  waiting = {}; waiting.promise = new Promise(r => waiting.done = v => { waiting = null; emit('drive'); r(v); });
  const { promise, done } = waiting;
  client ||= g.initTokenClient({ client_id: GOOGLE_DRIVE_CLIENT_ID, scope: SCOPE, include_granted_scopes: true, login_hint: S.user.email, callback: r => accept(r), error_callback: e => { waiting?.done(false); if (e?.type !== 'popup_closed') notify('Google Drive', 'La fenêtre Google n’a pas pu s’ouvrir. Autorisez les pop-up.', { icon: 'cloud-off' }); } });
  accept = async r => {
    if (r.error || !r.access_token) { notify('Google Drive', r.error_description || 'Autorisation refusée.', { icon: 'cloud-off' }); return done(false); }
    D.token = r.access_token; D.exp = Date.now() + (Number(r.expires_in || 3600) - 60) * 1000;
    try {
      const a = await api('about?fields=user(emailAddress),storageQuota(limit,usage)');
      D.email = a.user?.emailAddress || null; D.quota = a.storageQuota || null;
      if (!sameAccount(D.email, S.user?.email)) { const other = D.email; drop(); notify('Compte différent', `Ce Drive appartient à ${other}, le bureau à ${S.user?.email}. Rien n’a été mélangé.`, { icon: 'shield' }); return done(false); }
      await home(); done(true); reconcile().catch(e => console.warn('Synchronisation Drive', e));
    } catch (e) { drop(); notify('Google Drive', e.message, { icon: 'cloud-off' }); done(false); }
  };
  client.requestAccessToken({ prompt: D.email ? '' : 'select_account', login_hint: S.user.email });
  return promise;
}
let accept = () => {};
export const sameAccount = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
function drop() { D.token = null; D.exp = 0; D.folder = null; emit('drive'); }
export function disconnectDrive() { const t = D.token; drop(); D.email = null; D.quota = null; clearBlobs(); if (t) try { google.accounts.oauth2.revoke(t); } catch {} emit('drive'); }
on('signout', () => { const t = D.token; drop(); clearBlobs(); });
export function loadGis() { if (!document.getElementById('gis')) { const s = document.createElement('script'); s.id = 'gis'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true; document.head.append(s); } }

/** À appeler avant toute action Drive : connecte si besoin, renvoie true si prêt. */
export async function needDrive() { return driveReady() || connectDrive(); }

async function req(url, o = {}) {
  if (!driveReady()) throw new Error('Google Drive n’est pas connecté.');
  let r;
  for (let n = 0; ; n++) {
    r = await fetch(url, { ...o, headers: { Authorization: `Bearer ${D.token}`, ...(o.headers || {}) } });
    if (![429, 500, 502, 503].includes(r.status) || n >= 3 || (o.method && o.method !== 'GET')) break;
    await new Promise(z => setTimeout(z, 400 * 2 ** n + Math.random() * 200));
  }
  if (r.ok) return r;
  if (r.status === 401) { drop(); throw new Error('La session Drive a expiré. Reconnectez Google Drive.'); }
  let m = ''; try { m = (await r.json()).error?.message || ''; } catch {}
  throw Object.assign(new Error(r.status === 404 ? 'Fichier introuvable dans Drive.' : m || `Google Drive a répondu ${r.status}.`), { status: r.status });
}
export async function api(p, o = {}) { const r = await req(API + p, o); return r.status === 204 ? null : r.json(); }
const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

const FOLDER = 'application/vnd.google-apps.folder';
/** Dossier racine « Jacopo OS Portal » dans le Drive du compte. */
async function home() {
  if (D.folder) return D.folder;
  const q = encodeURIComponent(`name='Jacopo OS Portal' and mimeType='${FOLDER}' and trashed=false`);
  const f = await api(`files?q=${q}&fields=files(id,name,mimeType)&pageSize=10`);
  return D.folder = f.files?.[0]?.id || (await api('files?fields=id', json('POST', { name: 'Jacopo OS Portal', mimeType: FOLDER }))).id;
}
/** Reproduit l'arborescence du Finder dans Drive (créée à la demande, une seule fois par dossier). */
const making = new Map();
async function folderFor(id) {
  if (!id) return home(); const it = item(id); if (!it) return home();
  if (it.driveFolderId) return it.driveFolderId;
  if (!making.has(id)) making.set(id, (async () => { const parent = await folderFor(it.parentId ?? null); const r = await api('files?fields=id', json('POST', { name: it.name, mimeType: FOLDER, parents: [parent] })); await updateItem(id, { driveFolderId: r.id }); return r.id; })().finally(() => making.delete(id)));
  return making.get(id);
}

/* ── Envoi ── */
function xhr(method, url, headers, body, onp, signal) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest(); x.open(method, url); for (const [k, v] of Object.entries(headers)) x.setRequestHeader(k, v);
    x.upload.onprogress = e => e.lengthComputable && onp?.(e.loaded / e.total);
    x.onload = () => { if (x.status < 300) { try { res(JSON.parse(x.responseText || 'null')); } catch { res(null); } } else rej(new Error(x.status === 401 ? 'La session Drive a expiré.' : x.status === 403 ? 'Drive a refusé l’envoi (espace plein ou droits).' : `Échec de l’envoi (${x.status}).`)); };
    x.onerror = () => rej(new Error('Réseau interrompu pendant l’envoi.')); x.onabort = () => rej(new DOMException('Envoi annulé.', 'AbortError'));
    signal?.addEventListener('abort', () => x.abort()); x.send(body);
  });
}
export async function uploadBlob(blob, name, { parent = null, mime = blob.type || 'application/octet-stream', existing = null, onp, signal } = {}) {
  const auth = { Authorization: `Bearer ${D.token}` }, fields = 'fields=id,name,mimeType,size,modifiedTime';
  if (existing) return xhr('PATCH', `${UP}files/${encodeURIComponent(existing)}?uploadType=media&${fields}`, { ...auth, 'Content-Type': mime }, blob, onp, signal);
  const meta = { name, parents: [parent || await home()], description: 'Jacopo OS Portal' };
  if (blob.size <= 5e6) { const b = 'jos' + uid().replace(/-/g, ''), n = '\r\n'; return xhr('POST', `${UP}files?uploadType=multipart&${fields}`, { ...auth, 'Content-Type': `multipart/related; boundary=${b}` }, new Blob([`--${b}${n}Content-Type: application/json; charset=UTF-8${n}${n}${JSON.stringify(meta)}${n}--${b}${n}Content-Type: ${mime}${n}${n}`, blob, `${n}--${b}--`]), onp, signal); }
  const init = await req(`${UP}files?uploadType=resumable&${fields}`, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(blob.size) }, body: JSON.stringify(meta) });
  const to = init.headers.get('Location'); if (!to) throw new Error('Drive n’a pas ouvert la session d’envoi.');
  return xhr('PUT', to, { 'Content-Type': mime }, blob, onp, signal);
}
/** Importe des fichiers dans un dossier du Finder : connexion Drive à la volée, progression, annulation, nettoyage si échec. */
export async function importFiles(files, parentId = null) {
  files = [...files]; if (!files.length) return [];
  if (!await needDrive()) return [];
  const ctl = new AbortController(), made = [], bad = []; let i = 0;
  const n = notify(files.length > 1 ? `Envoi de ${files.length} fichiers` : 'Envoi vers Drive', files[0].name, { icon: 'upload', sticky: true, progress: 0, app: 'explorer', transient: true, actions: [['Annuler', () => ctl.abort()]] });
  for (const f of files) {
    if (ctl.signal.aborted) break; let gid = null;
    try {
      n.update(f.name, i / files.length);
      const r = await uploadBlob(f, f.name, { parent: await folderFor(parentId), onp: p => n.update(f.name, (i + p) / files.length), signal: ctl.signal }); gid = r.id;
      const it = { type: 'file', name: f.name, mime: f.type || '', size: f.size, driveFileId: r.id, driveModifiedTime: r.modifiedTime || null, parentId };
      if (kindOf(it) === 'text' && f.size <= 5e5) it.content = await f.text();
      made.push(await addItem(it));
    } catch (e) { if (gid) api(`files/${gid}`, { method: 'DELETE' }).catch(() => {}); if (e.name === 'AbortError') break; bad.push(`${f.name} : ${e.message}`); }
    i++;
  }
  n.close();
  if (bad.length) notify('Import incomplet', bad.slice(0, 3).join('\n'), { icon: 'warn', app: 'explorer' });
  else if (made.length) notify('Import terminé', files.length > 1 ? `${made.length} fichiers ajoutés à votre Drive.` : `${files[0].name} est dans votre Drive.`, { icon: 'check', app: 'explorer' });
  refreshQuota(); return made;
}
const refreshQuota = async () => { try { D.quota = (await api('about?fields=storageQuota(limit,usage)')).storageQuota; emit('drive'); } catch {} };
/** Enregistre un document (nouveau ou existant) et tient l'élément du Finder à jour. */
export async function saveFile(blob, name, { mime = blob.type, itemId = null, driveId = null, parentId = null } = {}) {
  if (!await needDrive()) throw new Error('Connectez Google Drive pour enregistrer.');
  const cur = itemId ? item(itemId) : driveId ? alive().find(i => i.driveFileId === driveId) : null, gid = cur?.driveFileId || driveId;
  const r = await uploadBlob(blob, name, { mime, existing: gid, parent: gid ? null : await folderFor(parentId) });
  const d = { name, mime: mime || '', size: blob.size, driveModifiedTime: r.modifiedTime || null };
  dropBlob(r.id);
  if (cur) { await updateItem(cur.id, d); return cur.id; }
  return addItem({ type: 'file', ...d, driveFileId: r.id, parentId });
}

/** Enregistrement venant d'une app Studio. Changer de format (CSV → XLSX) crée un nouveau fichier : l'original n'est jamais écrasé. */
export async function saveFromStudio(name, blob, mime, driveId) {
  if (!await needDrive()) throw new Error('Connectez Google Drive pour enregistrer.');
  const cur = driveId && alive().find(i => i.driveFileId === driveId), same = cur && extOf(cur.name) === extOf(name);
  if (same && cur.name !== name) await rename(cur.id, name);
  const id = await saveFile(blob, name, { mime, itemId: same ? cur.id : null, parentId: cur?.parentId ?? null });
  return item(id).driveFileId;
}

/* ── Lecture (cache mémoire borné) ── */
const blobs = new Map(); let blobSize = 0;
export function dropBlob(id) { const b = blobs.get(id); if (b) { blobSize -= b.size; blobs.delete(id); } }
const clearBlobs = () => { blobs.clear(); blobSize = 0; };
export async function getBlob(it) {
  if (it.content !== undefined && !it.driveFileId) return new Blob([it.content], { type: it.mime || 'text/plain' });
  if (!it.driveFileId) throw new Error('Ce fichier n’a pas de contenu dans Drive.');
  if (blobs.has(it.driveFileId)) { const b = blobs.get(it.driveFileId); blobs.delete(it.driveFileId); blobs.set(it.driveFileId, b); return b; }
  if (!await needDrive()) throw new Error('Connectez Google Drive pour ouvrir ce fichier.');
  const raw = await (await req(`${API}files/${encodeURIComponent(it.driveFileId)}?alt=media`)).blob(), b = it.mime && raw.type !== it.mime ? raw.slice(0, raw.size, it.mime) : raw;
  if (b.size < 8e7) { blobs.set(it.driveFileId, b); blobSize += b.size; while (blobSize > 2e8 && blobs.size > 1) dropBlob(blobs.keys().next().value); }
  return b;
}

/* ── Opérations miroir Finder ↔ Drive ── */
export async function rename(id, name) {
  const it = item(id); if (!it || it.name === name) return; const gid = it.driveFileId || it.driveFolderId;
  if (gid && it.driveFileId && !await needDrive()) return;
  if (gid && driveReady()) await api(`files/${encodeURIComponent(gid)}?fields=id`, json('PATCH', { name }));
  await updateItem(id, { name });
}
export async function moveTo(ids, parentId) {
  for (const id of ids) {
    const it = item(id); if (!it || (it.parentId ?? null) === parentId || id === parentId) continue;
    await updateItem(id, { parentId, desktopPosition: null });
    const gid = it.driveFileId || it.driveFolderId;
    if (gid && driveReady()) mirror(gid, parentId).catch(e => console.warn('Déplacement Drive différé', e));
  }
}
async function mirror(gid, parentId) { const to = await folderFor(parentId), cur = await api(`files/${encodeURIComponent(gid)}?fields=parents`); const rm = (cur.parents || []).filter(p => p !== to).join(','); await api(`files/${encodeURIComponent(gid)}?addParents=${to}${rm ? `&removeParents=${rm}` : ''}&fields=id`, json('PATCH', {})); }
/** Corbeille optimiste : l'icône disparaît tout de suite, et revient si Drive ou Firestore refuse. */
export async function trash(ids) {
  ids = [ids].flat().filter(id => item(id) && !item(id).deleted); if (!ids.length) return;
  if (ids.some(id => item(id).driveFileId) && !await needDrive()) return;
  const ok = [];
  for (const id of ids) {
    const it = item(id), gid = it.driveFileId;
    try { await updateItem(id, { deleted: true, deletedAt: S.fb.serverTimestamp() }); if (gid) try { await api(`files/${encodeURIComponent(gid)}?fields=id`, json('PATCH', { trashed: true })); } catch (e) { if (e.status !== 404) { await updateItem(id, { deleted: false, deletedAt: null }); throw e; } } ok.push(it); }
    catch (e) { notify('Corbeille', `« ${it.name} » est resté en place : ${e.message}`, { icon: 'warn', app: 'explorer' }); }
  }
  if (ok.length) notify('Corbeille', ok.length > 1 ? `${ok.length} éléments placés dans la corbeille.` : `« ${ok[0].name} » est dans la corbeille.`, { icon: 'trash', app: 'explorer', transient: true, actions: [['Annuler', () => restore(ok.map(i => i.id))]] });
}
export async function restore(ids) {
  for (const id of [ids].flat()) {
    const it = item(id); if (!it) continue;
    try { if (it.driveFileId) { if (!await needDrive()) return; await api(`files/${encodeURIComponent(it.driveFileId)}?fields=id`, json('PATCH', { trashed: false })); } const p = it.parentId && item(it.parentId); await updateItem(id, { deleted: false, deletedAt: null, ...(it.parentId && (!p || p.deleted) ? { parentId: null } : {}) }); }
    catch (e) { notify('Restauration', `« ${it.name} » : ${e.message}`, { icon: 'warn', app: 'explorer' }); }
  }
}
export async function destroy(ids) {
  const all = [...new Set([ids].flat().flatMap(id => [item(id), ...descendants(id)]).filter(Boolean))];
  if (all.some(i => i.driveFileId) && !await needDrive()) return false;
  for (const it of all) try { const gid = it.driveFileId || it.driveFolderId; if (gid && driveReady()) await api(`files/${encodeURIComponent(gid)}`, { method: 'DELETE' }).catch(e => { if (e.status !== 404) throw e; }); await removeItem(it.id); } catch (e) { notify('Suppression', `« ${it.name} » : ${e.message}`, { icon: 'warn' }); }
  refreshQuota(); return true;
}
/** Ajoute au Finder les fichiers présents dans le dossier Drive mais absents de Firestore (créés ailleurs, import interrompu…). */
export async function reconcile() {
  const known = new Set(S.items.map(i => i.driveFileId).filter(Boolean)), byFolder = new Map([[await home(), null], ...alive().filter(i => i.driveFolderId).map(i => [i.driveFolderId, i.id])]); let n = 0;
  for (const [gid, pid] of byFolder) {
    let page = ''; do {
      const r = await api(`files?q=${encodeURIComponent(`'${gid}' in parents and trashed=false`)}&fields=nextPageToken,files(id,name,mimeType,size,modifiedTime)&pageSize=200${page && `&pageToken=${page}`}`); page = r.nextPageToken || '';
      for (const f of r.files || []) if (f.mimeType !== FOLDER && !known.has(f.id)) { known.add(f.id); await addItem({ type: 'file', name: f.name, mime: f.mimeType, size: Number(f.size) || 0, driveFileId: f.id, driveModifiedTime: f.modifiedTime || null, parentId: pid }); n++; }
    } while (page);
  }
  if (n) notify('Google Drive', `${n} fichier${n > 1 ? 's' : ''} retrouvé${n > 1 ? 's' : ''} dans votre Drive.`, { icon: 'cloud', app: 'explorer' });
  return n;
}

/* ── Vignettes : générées une fois, gardées dans IndexedDB (base propre à chaque compte) ── */
let tdb = null; const running = []; let active = 0;
const db = () => tdb ||= new Promise((r, j) => { const q = indexedDB.open('jos-thumbs-' + S.user.uid, 1); q.onupgradeneeded = () => q.result.createObjectStore('t'); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); });
const idb = async (mode, fn) => { const d = await db(); return new Promise((r, j) => { const q = fn(d.transaction('t', mode).objectStore('t')); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); }); };
const thumbs = new Map(); on('signout', async () => { try { (await tdb)?.close(); } catch {} });
export function thumb(it) { const k = `${it.driveFileId}:${it.driveModifiedTime || ''}`; if (!thumbs.has(k)) thumbs.set(k, new Promise((r, j) => { running.push(() => makeThumb(it, k).then(r, e => { thumbs.delete(k); j(e); })); pump(); })); return thumbs.get(k); }
function pump() { while (active < 4 && running.length) { active++; running.shift()().finally(() => { active--; pump(); }); } }
async function makeThumb(it, k) {
  let b = null; try { b = await idb('readonly', s => s.get(k)); } catch {}
  if (!b) {
    if (!driveReady()) throw new Error('hors connexion Drive');
    const src = await getBlob(it); if (it.mime === 'image/svg+xml') b = src;
    else { const bmp = await createImageBitmap(src), z = Math.min(1, 420 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.max(1, bmp.width * z); c.height = Math.max(1, bmp.height * z); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close(); b = await new Promise(r => c.toBlob(r, 'image/webp', .82)); }
    idb('readwrite', s => s.put(b, k)).catch(() => {});
  }
  return URL.createObjectURL(b);
}
