// Mot de passe local de l'écran de verrouillage (PBKDF2-SHA-256). Lit aussi les enregistrements V8 à V40.
const b64 = { dec: v => { const s = String(v ?? '').trim().replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(s + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0)); }, enc: b => btoa(String.fromCharCode(...b)) };
const ITER = 600000;
export function readRecord(r) {
  if (!r || typeof r !== 'object') return { status: 'none' };
  try {
    const salt = b64.dec(r.salt ?? r.saltBase64 ?? r.salt_b64), hash = b64.dec(r.hash ?? r.hashBase64 ?? r.hash_b64 ?? r.digest), iterations = Number(r.iterations ?? r.rounds ?? r.iterationCount ?? ITER), a = String(r.algorithm ?? r.hashAlgorithm ?? 'PBKDF2-SHA-256').toUpperCase();
    if (!a.startsWith('PBKDF2') || salt.length < 8 || hash.length < 16 || hash.length > 64 || !Number.isInteger(iterations) || iterations < 1e5 || iterations > 1e6) return { status: 'corrupt' };
    return { status: 'valid', salt, hash, iterations, algo: /512/.test(a) ? 'SHA-512' : /SHA-?1$/.test(a) ? 'SHA-1' : 'SHA-256' };
  } catch { return { status: 'corrupt' }; }
}
const derive = async (pw, salt, iterations, hash, bits) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']), bits));
export async function verify(pw, rec) { const r = readRecord(rec); if (r.status !== 'valid') throw new Error('Mot de passe enregistré illisible. Utilisez la récupération Google.'); const h = await derive(pw, r.salt, r.iterations, r.algo, r.hash.length * 8); let d = 0; for (let i = 0; i < h.length; i++) d |= h[i] ^ r.hash[i]; return d === 0; }
export async function makeRecord(pw) { const salt = crypto.getRandomValues(new Uint8Array(16)); return { algorithm: 'PBKDF2-SHA-256', iterations: ITER, salt: b64.enc(salt), hash: b64.enc(await derive(pw, salt, ITER, 'SHA-256', 256)), updatedAt: Date.now(), version: 2 }; }
