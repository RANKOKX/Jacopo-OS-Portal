export const JACOPO_V40_VERSION = '40.0';
export const JACOPO_V40_CACHE = 'jacopo-os-v40-shell';

export const V40_APP_ICON_FILES = Object.freeze({
  browser:'browser.svg', calculator:'calculator.svg', calendar:'calendar.svg', clock:'clock.svg',
  explorer:'explorer.svg', 'jacopo-draw':'jacopo-draw.svg', 'jacopo-pack':'jacopo-pack.svg',
  'jacopo-pdf':'jacopo-pdf.svg', 'jacopo-sheet':'jacopo-sheet.svg', 'jacopo-slides':'jacopo-slides.svg',
  'jacopo-text':'jacopo-text.svg', 'jacopo-video':'jacopo-video.svg', music:'music.svg', notes:'notes.svg',
  notifications:'notifications.svg', photos:'photos.svg', reminders:'reminders.svg', settings:'settings.svg',
  shop:'shop.svg', 'studio-photo':'studio-photo.svg', terminal:'terminal.svg', translator:'translator.svg',
  trash:'trash.svg', wallet:'wallet.svg', weather:'weather.svg'
});

export function appIconPathV40(appId) {
  const file = V40_APP_ICON_FILES[String(appId || '')];
  return file ? `assets/icons/apps/${file}` : null;
}

function decodeBase64(value) {
  if (value instanceof Uint8Array) return value;
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (Array.isArray(value)) return Uint8Array.from(value);
  const raw = String(value ?? '').trim();
  if (!raw) throw new Error('Donnée cryptographique absente.');
  if (/^(?:0x)?[0-9a-f]+$/i.test(raw) && raw.replace(/^0x/i, '').length % 2 === 0) {
    const hex = raw.replace(/^0x/i, '');
    return Uint8Array.from(hex.match(/.{2}/g) || [], pair => parseInt(pair, 16));
  }
  const normalized = raw.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

export function normalizePasswordRecordV40(record) {
  if (!record || typeof record !== 'object') return { status:'none' };
  const saltValue = record.salt ?? record.saltBase64 ?? record.salt_b64;
  const hashValue = record.hash ?? record.hashBase64 ?? record.hash_b64 ?? record.digest;
  try {
    const salt = decodeBase64(saltValue);
    const expected = decodeBase64(hashValue);
    const iterations = Number(record.iterations ?? record.rounds ?? record.iterationCount ?? 600000);
    const label = String(record.algorithm ?? record.hashAlgorithm ?? 'PBKDF2-SHA-256').toUpperCase().replaceAll('_', '-');
    const hash = label.includes('SHA-512') ? 'SHA-512' : label.includes('SHA-1') ? 'SHA-1' : 'SHA-256';
    const accepted = ['PBKDF2', 'PBKDF2-SHA-256', 'PBKDF2-SHA256', 'PBKDF2-HMAC-SHA256', 'PBKDF2-HMAC-SHA-256', 'PBKDF2-SHA-512', 'PBKDF2-HMAC-SHA-512', 'PBKDF2-SHA-1', 'PBKDF2-HMAC-SHA-1'];
    if (!accepted.includes(label) && !accepted.includes(label.replace('PBKDF2-HMAC-', 'PBKDF2-'))) return { status:'corrupt' };
    if (salt.length < 8 || salt.length > 64 || expected.length < 16 || expected.length > 64) return { status:'corrupt' };
    if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000) return { status:'corrupt' };
    return { status:'valid', salt, expected, iterations, hash };
  } catch {
    return { status:'corrupt' };
  }
}

export async function verifyPasswordRecordV40(password, record, cryptoImpl = globalThis.crypto) {
  const normalized = normalizePasswordRecordV40(record);
  if (normalized.status !== 'valid') throw new Error('Le vérificateur de mot de passe est incomplet ou corrompu. Utilisez la récupération Google.');
  if (!cryptoImpl?.subtle) throw new Error('Web Crypto indisponible : utilisez Jacopo OS en HTTPS.');
  const key = await cryptoImpl.subtle.importKey('raw', new TextEncoder().encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const actual = new Uint8Array(await cryptoImpl.subtle.deriveBits({ name:'PBKDF2', salt:normalized.salt, iterations:normalized.iterations, hash:normalized.hash }, key, normalized.expected.length * 8));
  if (actual.length !== normalized.expected.length) return false;
  let diff = 0;
  for (let index = 0; index < actual.length; index += 1) diff |= actual[index] ^ normalized.expected[index];
  return diff === 0;
}

const BLOCKED_HOSTS = Object.freeze(['googleapis.com', 'gstatic.com', 'googleusercontent.com', 'googlevideo.com', 'youtube.com', 'youtube-nocookie.com', 'youtu.be', 'ytimg.com']);
export function classifyEmbeddedUrlV40(rawUrl) {
  let url;
  try { url = new URL(String(rawUrl)); } catch { return { allowed:false, reason:'Adresse invalide', host:'' }; }
  if (!['http:', 'https:'].includes(url.protocol)) return { allowed:false, reason:'Protocole non pris en charge', host:url.hostname };
  const host = url.hostname.toLowerCase();
  const googleDomain = /(^|\.)google\.(?:[a-z]{2,}|co\.[a-z]{2,})$/i.test(host);
  const blocked = googleDomain || BLOCKED_HOSTS.some(domain => host === domain || host.endsWith(`.${domain}`));
  return blocked
    ? { allowed:false, reason:host.includes('google') ? 'Google protège ses pages et ses connexions contre l’affichage dans une iframe intégrée.' : 'Ce service refuse généralement l’affichage dans une fenêtre intégrée.', host }
    : { allowed:true, reason:'', host };
}

export function resolveBrowserInputV40(raw) {
  const value = String(raw ?? '').trim();
  if (!value) return { kind:'home', value:'' };
  if (/^https?:\/\//i.test(value)) return { kind:'url', url:value };
  if (/^[\w.-]+\.[a-z]{2,}(?::\d+)?(?:\/.*)?$/i.test(value) && !/\s/.test(value)) return { kind:'url', url:`https://${value}` };
  return { kind:'search', query:value };
}

export function wikipediaSearchUrlV40(query) {
  const params = new URLSearchParams({ action:'query', generator:'search', gsrsearch:String(query), gsrnamespace:'0', gsrlimit:'8', prop:'extracts', exintro:'1', explaintext:'1', exsentences:'2', format:'json', origin:'*' });
  return `https://fr.wikipedia.org/w/api.php?${params.toString()}`;
}

export function browserSearchExternalUrlsV40(query) {
  const q = encodeURIComponent(String(query ?? ''));
  return Object.freeze({ google:`https://www.google.com/search?q=${q}`, duckduckgo:`https://duckduckgo.com/?q=${q}` });
}


/**
 * Optimistic, reversible move-to-trash transaction shared by the UI and its tests.
 * The in-memory item disappears before network requests begin; failures restore it.
 */
export async function trashItemOptimisticV40({ session, itemId, hasDriveToken, driveApi, updateFirestore, render, notify, sound } = {}) {
  const items = Array.isArray(session?.items) ? session.items : [];
  const previous = items.find(item => item.id === itemId && !item.deleted);
  if (!previous) return { ok:false, reason:'not-found' };
  const snapshot = { ...previous };
  session.items = items.map(item => item.id === itemId ? { ...item, deleted:true, deletedAt:new Date() } : item);
  try { render?.(); } catch (error) { console.warn('Rendu optimiste de la corbeille impossible', error); }
  let driveMoved = false;
  try {
    if (snapshot.driveFileId) {
      if (!hasDriveToken?.()) throw new Error('Reconnectez Google Drive avant de déplacer ce fichier dans la corbeille.');
      await driveApi(`files/${encodeURIComponent(snapshot.driveFileId)}`, {
        method:'PATCH', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ trashed:true })
      });
      driveMoved = true;
    }
    if (typeof updateFirestore !== 'function') throw new Error('La synchronisation Firestore n’est pas disponible.');
    await updateFirestore(itemId, snapshot);
    sound?.();
    notify?.('Corbeille', `« ${snapshot.name || 'Élément'} » a été déplacé dans la corbeille.`, 'success');
    return { ok:true, item:snapshot };
  } catch (error) {
    if (driveMoved) {
      try {
        await driveApi(`files/${encodeURIComponent(snapshot.driveFileId)}`, {
          method:'PATCH', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ trashed:false })
        });
      } catch (rollbackError) {
        console.error('Restauration Drive après échec Firestore impossible', rollbackError);
      }
    }
    session.items = (Array.isArray(session.items) ? session.items : []).map(item => item.id === itemId ? snapshot : item);
    try { render?.(); } catch (renderError) { console.warn('Restauration visuelle de la corbeille impossible', renderError); }
    notify?.('Déplacement annulé', error?.message || 'La corbeille n’a pas pu être synchronisée. Le fichier a été remis sur le bureau.', 'error');
    return { ok:false, reason:'sync-failed', error };
  }
}
