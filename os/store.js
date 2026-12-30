// État de la session + synchronisation Firestore. Toutes les données vivent sous users/{uid}/… (règles inchangées).
import { firebaseConfig, firebaseConfigured } from '../firebase-config.js';
import { ms } from './ui.js';

const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
export const DEFAULT_PREFS = {
  theme: 'auto', accent: '#0a7aff', wallpaper: 'golden-gate', glassIntensity: 60, dockSize: 100, dockMagnification: 45, dockAutoHide: false,
  dockApps: ['explorer', 'browser', 'notes', 'photos', 'music', 'calendar', 'reminders', 'jacopo-text', 'jacopo-sheet', 'shop', 'settings'],
  sounds: true, soundVolume: 45, notificationsEnabled: true, dnd: false, reducedMotion: false, reduceTransparency: false, highContrast: false, textScale: 100,
  timeFormat: '24', browserSearchEngine: 'google', screensaverEnabled: false, screensaverDelay: 5, v7RestoreWindows: true, v7LockOnStart: false, widgetsEnabled: true, spaces41: 1, iconSize41: 60
};
const fresh = () => ({ user: null, db: null, auth: null, fb: null, items: [], prefs: { ...DEFAULT_PREFS }, bookmarks: [], data: [], installed: [], ready: false, online: navigator.onLine, sync: 'idle', loaded: { items: false, prefs: false, apps: false } });
export const S = fresh();

/* ── Bus d'événements ── */
const subs = new Map();
export function on(ev, fn) { for (const e of ev.split(' ')) { if (!subs.has(e)) subs.set(e, new Set()); subs.get(e).add(fn); } return () => { for (const e of ev.split(' ')) subs.get(e)?.delete(fn); }; }
export function emit(ev, x) { for (const fn of [...(subs.get(ev) || [])]) try { fn(x); } catch (e) { console.error(`[${ev}]`, e); } }

export function errorText(e) {
  return ({
    'auth/unauthorized-domain': 'Ce domaine n’est pas autorisé dans Firebase Authentication (Paramètres › Domaines autorisés).', 'auth/popup-closed-by-user': 'La fenêtre de connexion a été fermée.', 'auth/cancelled-popup-request': 'Connexion annulée.',
    'auth/popup-blocked': 'Le navigateur a bloqué la fenêtre Google. Autorisez les pop-up pour ce site.', 'auth/network-request-failed': 'Pas de réseau. Vérifiez votre connexion.', 'permission-denied': 'Accès refusé par les règles de sécurité Firebase.', unavailable: 'Firebase est momentanément injoignable.', 'failed-precondition': 'Une configuration Firebase manque.', 'resource-exhausted': 'Quota Firebase gratuit atteint pour aujourd’hui.'
  })[e?.code] || e?.message || 'Une erreur inattendue est survenue.';
}

/* ── Démarrage ── */
export async function connect(onUser) {
  if (!firebaseConfigured) throw new Error('Complétez firebase-config.js puis rechargez la page.');
  const [app, auth, fs] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => import(FB + f)));
  const a = app.getApps().length ? app.getApp() : app.initializeApp(firebaseConfig);
  S.auth = auth.getAuth(a); S.fb = { ...auth, ...fs };
  // Cache hors ligne : le bureau s'ouvre avec les dernières données même sans réseau.
  try { S.db = fs.initializeFirestore(a, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) }); } catch { S.db = fs.getFirestore(a); }
  auth.onAuthStateChanged(S.auth, onUser);
}
export async function signIn(hint) {
  const p = new S.fb.GoogleAuthProvider();
  p.setCustomParameters(hint ? { login_hint: hint } : { prompt: 'select_account' });
  return S.fb.signInWithPopup(S.auth, p);
}
/** Déconnexion : caches locaux du compte effacés, puis rechargement complet → rien ne survit en mémoire pour le compte suivant. */
export async function signOut() {
  const id = S.user?.uid; emit('signout'); stop();
  try { await S.fb.signOut(S.auth); } catch (e) { console.warn(e); }
  try { await S.fb.terminate?.(S.db); await S.fb.clearIndexedDbPersistence?.(S.db); } catch (e) { console.warn('Cache Firestore', e); }
  if (id) { for (const k of Object.keys(localStorage)) if (k.startsWith(`jos:${id}:`)) localStorage.removeItem(k); try { indexedDB.deleteDatabase('jos-thumbs-' + id); } catch {} }
  location.reload();
}

/* ── Stockage local, toujours cloisonné par uid ── */
export const local = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem(`jos:${S.user?.uid}:${k}`)) ?? d; } catch { return d; } },
  set(k, v) { if (S.user) try { localStorage.setItem(`jos:${S.user.uid}:${k}`, JSON.stringify(v)); } catch {} }
};

/* ── Références ── */
const F = () => S.fb;
const root = (...p) => ['users', S.user.uid, ...p];
const col = (...p) => F().collection(S.db, ...root(...p));
const ref = (...p) => F().doc(S.db, ...root(...p));
const now = () => F().serverTimestamp();
let unsubs = [];
function stop() { unsubs.forEach(f => { try { f(); } catch {} }); unsubs = []; }

export async function openSession(user) {
  stop(); const keep = { fb: S.fb, db: S.db, auth: S.auth }; Object.assign(S, fresh(), keep, { user });
  S.prefs = { ...DEFAULT_PREFS, ...local.get('prefs', {}) };
  if (S.prefs.glassIntensity == null && S.prefs.glass != null) S.prefs.glassIntensity = Math.round(S.prefs.glass * 100);
  S.sync = 'sync'; emit('sync');
  const fail = what => e => { console.error(what, e); S.sync = 'error'; S.syncError = errorText(e); emit('sync'); };
  await new Promise(resolve => {
    let left = 3; const step = k => { if (!S.loaded[k]) { S.loaded[k] = true; if (!--left) resolve(); } };
    unsubs = [
      F().onSnapshot(col('items'), s => { S.items = s.docs.map(d => ({ id: d.id, ...d.data() })); S.cache = !!s.metadata?.fromCache; S.sync = 'ok'; if (s.empty && !S.cache) seed(); step('items'); emit('items'); emit('sync'); }, e => { fail('items')(e); step('items'); }),
      F().onSnapshot(ref('settings', 'preferences'), s => { if (s.exists()) { S.prefs = { ...S.prefs, ...s.data(), ...flying, ...pending }; local.set('prefs', strip(S.prefs)); } step('prefs'); emit('prefs'); }, e => { fail('prefs')(e); step('prefs'); }),
      F().onSnapshot(ref(), s => { const d = s.exists() ? s.data() : null; S.installed = Array.isArray(d?.installedApps) ? d.installedApps : []; if (!d && !s.metadata?.fromCache) { S.installed = ['jacopo-text', 'jacopo-sheet', 'jacopo-slides', 'jacopo-pdf']; saveInstalled().catch(console.warn); } step('apps'); emit('apps'); }, e => { fail('apps')(e); step('apps'); }),
      F().onSnapshot(col('appData'), s => { S.data = s.docs.map(d => ({ id: d.id, ...d.data() })); emit('data'); }, fail('appData')),
      F().onSnapshot(col('bookmarks'), s => { S.bookmarks = s.docs.map(d => ({ id: d.id, ...d.data() })); emit('bookmarks'); }, fail('bookmarks'))
    ];
    setTimeout(resolve, 6000); // réseau très lent : on ouvre avec le cache
  });
  S.ready = true;
}
const strip = p => { const { v8LockPassword, ...r } = p; return r; };

async function seed() {
  if (S.seeded) return; S.seeded = true;
  const b = F().writeBatch(S.db), t = now();
  for (const it of [
    { id: 'folder-documents', type: 'folder', name: 'Documents', parentId: null }, { id: 'folder-images', type: 'folder', name: 'Images', parentId: null }, { id: 'folder-musique', type: 'folder', name: 'Musique', parentId: null },
    { id: 'welcome-note', type: 'note', name: 'Bienvenue sur Jacopo OS', parentId: 'folder-documents', content: 'Bienvenue dans votre espace.\n\n• Spotlight : Ctrl/⌘ + K ou Alt + Espace\n• Launchpad : pincez, ou cliquez sur la grille du Dock\n• Glissez une fenêtre contre un bord pour la caler\n• Connectez Google Drive pour vos photos, musiques et documents\n\nChaque compte Google a son propre bureau.' }
  ]) b.set(F().doc(col('items'), it.id), { ...it, createdAt: t, updatedAt: t, deleted: false });
  await b.commit().catch(e => console.warn('Contenu de bienvenue', e));
}

/* ── Éléments (fichiers, dossiers, notes) ── */
export const item = id => S.items.find(i => i.id === id);
export const children = (parentId = null) => S.items.filter(i => !i.deleted && (i.parentId ?? null) === parentId);
export const alive = () => S.items.filter(i => !i.deleted);
const patchLocal = (id, p) => { S.items = S.items.map(i => i.id === id ? { ...i, ...p } : i); emit('items'); };
export async function addItem(d) {
  const r = F().doc(col('items')), clean = Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined));
  S.items = [...S.items, { id: r.id, deleted: false, createdAt: new Date(), updatedAt: new Date(), ...clean }]; emit('items');
  await guard(F().setDoc(r, { deleted: false, ...clean, createdAt: now(), updatedAt: now() })); return r.id;
}
export async function updateItem(id, p, silent) {
  const old = item(id); if (!old) return;
  const undo = Object.fromEntries(Object.keys(p).map(k => [k, old[k]]));
  silent ? (S.items = S.items.map(i => i.id === id ? { ...i, ...p, updatedAt: new Date() } : i)) : patchLocal(id, { ...p, updatedAt: new Date() });
  try { await guard(F().updateDoc(F().doc(col('items'), id), { ...p, updatedAt: now() })); } catch (e) { patchLocal(id, undo); throw e; }
}
export async function removeItem(id) { const old = item(id); S.items = S.items.filter(i => i.id !== id); emit('items'); try { await guard(F().deleteDoc(F().doc(col('items'), id))); } catch (e) { if (old) { S.items = [...S.items, old]; emit('items'); } throw e; } }
export const isInside = (id, folder) => { for (let n = item(id); n; n = item(n.parentId)) { if (n.id === folder) return true; if (!n.parentId) break; } return false; };
export const path = id => { const p = []; for (let n = item(id); n && p.length < 40; n = item(n.parentId)) p.unshift(n); return p; };
export function descendants(id) { const out = []; const go = x => S.items.filter(i => i.parentId === x).forEach(i => { out.push(i); if (i.type === 'folder') go(i.id); }); go(id); return out; }
// Hors ligne, Firestore met l'écriture en file : on n'attend pas l'accusé de réception du serveur.
const guard = p => navigator.onLine ? p : (p.catch(e => console.warn(e)), Promise.resolve());

/* ── Préférences : seules les clés modifiées sont écrites, regroupées ── */
let pending = {}, pt = 0;
export function setPrefs(p) {
  Object.assign(pending, p); S.prefs = { ...S.prefs, ...p }; local.set('prefs', strip(S.prefs)); emit('prefs');
  clearTimeout(pt); return new Promise(r => { pt = setTimeout(() => flushPrefs().then(r), 500); });
}
let flying = {};
export async function flushPrefs() {
  clearTimeout(pt); const p = pending; if (!Object.keys(p).length || !S.user) return true; pending = {}; flying = { ...flying, ...p }; // un réglage changé pendant l'écriture repart dans le lot suivant
  try { try { await guard(F().updateDoc(ref('settings', 'preferences'), p)); } catch (e) { if (e.code !== 'not-found') throw e; await F().setDoc(ref('settings', 'preferences'), { ...strip(S.prefs), ...p }, { merge: true }); } return true; }
  catch (e) { pending = { ...p, ...pending }; console.error(e); S.sync = 'error'; S.syncError = errorText(e); emit('sync'); return false; }
  finally { for (const k of Object.keys(p)) if (flying[k] === p[k]) delete flying[k]; }
}
addEventListener('pagehide', () => flushPrefs());

/* ── Données d'apps (événements, rappels, cartes, notifications…) ── */
export const data = kind => S.data.filter(x => x.kind === kind && !x.deleted);
export async function saveData(kind, d, id) {
  const r = id ? F().doc(col('appData'), id) : F().doc(col('appData')), t = new Date().toISOString();
  S.data = id ? S.data.map(x => x.id === id ? { ...x, ...d } : x) : [...S.data, { id: r.id, kind, ...d, createdAt: t }]; emit('data');
  await guard(F().setDoc(r, { ...d, kind, updatedAt: now(), ...(id ? {} : { createdAt: now() }) }, { merge: true })); return r.id;
}
export async function deleteData(id) { S.data = S.data.filter(x => x.id !== id); emit('data'); await guard(F().deleteDoc(F().doc(col('appData'), id))); }
export async function addBookmark(url, title) { const id = btoa(unescape(encodeURIComponent(url))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '').slice(0, 100); await guard(F().setDoc(ref('bookmarks', id), { url, title, createdAt: now() })); }
export const removeBookmark = id => guard(F().deleteDoc(ref('bookmarks', id)));
export const saveInstalled = () => guard(F().setDoc(ref(), { installedApps: S.installed, installedAppsUpdatedAt: now() }, { merge: true }));

/* ── Récents ── */
export function touchRecent(id) { const l = [id, ...local.get('recents', []).filter(x => x !== id)].slice(0, 24); local.set('recents', l); emit('recents'); }
export const recents = () => { const r = local.get('recents', []).map(item).filter(i => i && !i.deleted); const more = alive().filter(i => i.type !== 'folder' && !r.includes(i)).sort((a, b) => ms(b.updatedAt || b.createdAt) - ms(a.updatedAt || a.createdAt)); return [...r, ...more].slice(0, 24); };

for (const ev of ['online', 'offline']) addEventListener(ev, () => { S.online = navigator.onLine; emit('sync'); });
