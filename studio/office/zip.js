// Lecture d'un fichier Office (archive ZIP) sans bibliothèque : le navigateur sait déjà décompresser.
export async function unzip(buf) {
  const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('Ce fichier n’est pas un document Office valide.');
  const map = new Map(); let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), td = new TextDecoder();
  for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) { const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true); map.set(td.decode(b.subarray(p + 46, p + 46 + nl)), { m: v.getUint16(p + 10, true), c: v.getUint32(p + 20, true), u: v.getUint32(p + 24, true), o: v.getUint32(p + 42, true) }); p += 46 + nl + xl + cl; }
  let total = 0;
  const bytes = async name => { const f = map.get(name); if (!f) return null; if ((total += f.u) > 4e8) throw new Error('Document trop volumineux.'); const s = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), d = b.subarray(s, s + f.c); if (!f.m) return d; if (f.m !== 8) throw new Error('Compression non prise en charge.'); return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); };
  return { names: [...map.keys()], bytes, xml: async name => { const d = await bytes(name); return d && new DOMParser().parseFromString(td.decode(d).replace(/^\uFEFF/, ''), 'application/xml'); } };
}
const base = f => f.replace(/[^/]*$/, ''), norm = p => { const o = []; for (const s of p.split('/')) s === '..' ? o.pop() : s && s !== '.' && o.push(s); return o.join('/'); };
/** Relations d'une partie : id → { target, type, ext } */
export async function rels(z, part) { const x = await z.xml(base(part) + '_rels/' + part.slice(base(part).length) + '.rels'), m = new Map(); for (const r of x ? x.documentElement.children : []) { const ext = r.getAttribute('TargetMode') === 'External', t = r.getAttribute('Target') || ''; m.set(r.getAttribute('Id'), { type: (r.getAttribute('Type') || '').split('/').pop(), ext, target: ext ? t : norm(t[0] === '/' ? t : base(part) + t) }); } return m; }
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', svg: 'image/svg+xml' };
export async function imageUrl(z, path) { const m = MIME[path.split('.').pop().toLowerCase()], d = m && await z.bytes(path); if (!d) return null; return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(new Blob([d], { type: m })); }); }
/** Accès XML sans se soucier des préfixes : premier enfant, enfants, attribut. */
export const k1 = (n, name) => { for (const c of n?.children || []) if (c.localName === name) return c; return null; };
export const ks = (n, name) => [...(n?.children || [])].filter(c => !name || c.localName === name);
export const at = (n, name) => { if (!n) return null; for (const a of n.attributes) if (a.localName === name) return a.value; return null; };
export const kp = (n, ...p) => p.reduce((x, k) => x && k1(x, k), n);
