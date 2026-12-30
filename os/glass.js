// Liquid Glass : vraie réfraction des bords (carte de déplacement calculée à la taille exacte de chaque élément).
// Chromium sait appliquer un filtre SVG à backdrop-filter ; Safari et Firefox gardent le verre dépoli + reflets CSS.
import { S } from './store.js';
import { calm } from './ui.js';

export const canLens = (() => { const u = navigator.userAgentData, c = u ? u.brands.some(b => /Chromium/.test(b.brand)) : /Chrome\//.test(navigator.userAgent) && !/Mobile/.test(navigator.userAgent); return c && CSS.supports('backdrop-filter', 'url(#a) blur(2px)'); })();

/** Champ de déplacement d'une lentille convexe à coins arrondis. Renvoie des octets RGBA (pur, testé). */
export function lensMap(w, h, r, bezel) {
  const px = new Uint8ClampedArray(w * h * 4), hw = w / 2, hh = h / 2; r = Math.min(r, hw, hh);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x + .5 - hw, Y = y + .5 - hh, qx = Math.abs(X) - (hw - r), qy = Math.abs(Y) - (hh - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), out = Math.hypot(ox, oy), d = r - out - Math.min(Math.max(qx, qy), 0); // distance au bord, vers l'intérieur
    let nx = 0, ny = 0; if (out > 0) { nx = ox / out * Math.sign(X); ny = oy / out * Math.sign(Y); } else if (qx > qy) nx = Math.sign(X); else ny = Math.sign(Y);
    let m = 0; if (d >= 0 && d < bezel) { const t = 1 - d / bezel; m = 1 - Math.sqrt(1 - t * t * t); } // profil squircle : fort au bord, nul au centre
    const i = (y * w + x) * 4; px[i] = 128 - nx * m * 127; px[i + 1] = 128 - ny * m * 127; px[i + 2] = 128; px[i + 3] = 255;
  }
  return px;
}
const NS = 'http://www.w3.org/2000/svg', live = new Map(); let defs, seq = 0;
const svg = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const cache = new Map();
function mapUrl(w, h, r, b) {
  const k = [w, h, r, b].join(); if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(lensMap(w, h, r, b), w, h), 0, 0);
  const u = c.toDataURL(); cache.set(k, u); if (cache.size > 40) cache.delete(cache.keys().next().value); return u;
}
function build(el) {
  const o = live.get(el); if (!o) return;
  const w = el.offsetWidth, h = el.offsetHeight, p = S.prefs; if (!w || !h) return;
  if (p.reduceTransparency || p.glassIntensity < 8 || w * h > 9e5) { el.style.backdropFilter = ''; return; }
  const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, k = [w, h, r, p.glassIntensity].join(); if (o.key === k) return; o.key = k;
  const g = p.glassIntensity / 100, small = w * h < 1.6e5, z = small ? 1 : .5, bz = Math.min(o.bezel, Math.min(w, h) / 2.2), scale = o.power * (.5 + g);
  const url = mapUrl(Math.round(w * z), Math.round(h * z), Math.round(r * z), Math.round(bz * z)), f = o.f; f.replaceChildren();
  for (const [a, v] of Object.entries({ x: 0, y: 0, width: w, height: h })) f.setAttribute(a, v);
  f.append(svg('feImage', { href: url, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'm' }), svg('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: (o.blur * (1.5 - g)).toFixed(1), result: 'b' }));
  if (small) { // dispersion : rouge, vert, bleu réfractés légèrement différemment
    [[1, 'R', '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0'], [.94, 'G', '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0'], [.88, 'B', '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0']].forEach(([q, n, m]) => f.append(svg('feDisplacementMap', { in: 'b', in2: 'm', scale: scale * q, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + n }), svg('feColorMatrix', { in: 'd' + n, values: m + ' 0 0 0 1 0', result: n })));
    f.append(svg('feBlend', { in: 'R', in2: 'G', mode: 'screen', result: 'RG' }), svg('feBlend', { in: 'RG', in2: 'B', mode: 'screen', result: 'o' }));
  } else f.append(svg('feDisplacementMap', { in: 'b', in2: 'm', scale, xChannelSelector: 'R', yChannelSelector: 'G', result: 'o' }));
  f.append(svg('feColorMatrix', { in: 'o', type: 'saturate', values: 1.55 }));
  el.style.backdropFilter = `url(#${f.id})`;
}
const ro = canLens && new ResizeObserver(l => { for (const e of l) { const o = live.get(e.target); if (!o) continue; clearTimeout(o.t); o.t = setTimeout(() => build(e.target), 60); } });
/** Donne une épaisseur optique à un élément .glass. bezel = largeur du bord courbé, power = force de la déviation. */
export function lens(el, { bezel = 22, power = 70, blur = 3 } = {}) {
  if (!canLens || live.has(el)) return () => {};
  if (!defs) { const s = svg('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }); defs = s.appendChild(svg('defs', {})); document.body.append(s); }
  const f = defs.appendChild(svg('filter', { id: 'lens' + (++seq), filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }));
  live.set(el, { f, bezel, power, blur, key: '' }); ro.observe(el); build(el);
  return () => { ro.unobserve(el); f.remove(); live.delete(el); };
}
export const refreshLenses = () => { for (const el of live.keys()) if (!el.isConnected) { live.get(el).f.remove(); live.delete(el); } else build(el); };

/** Reflet spéculaire qui suit le pointeur sur les surfaces marquées [data-shine]. */
let raf = 0, ev = null;
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm()) return; ev = e; raf ||= requestAnimationFrame(() => { raf = 0; const t = ev.target.closest?.('[data-shine]'); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty('--mx', ev.clientX - r.left + 'px'); t.style.setProperty('--my', ev.clientY - r.top + 'px'); }); }, { passive: true });
