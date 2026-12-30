// Apparence : thème, accent, verre, texte, luminosité, fond d'écran.
import { S, on, local, setPrefs } from './store.js';
import { h, $ } from './ui.js';
import { refreshLenses } from './glass.js';
import { getBlob, driveReady } from './drive.js';

const mq = matchMedia('(prefers-color-scheme: dark)'), rm = matchMedia('(prefers-reduced-motion: reduce)');
export const dark = () => S.prefs.theme === 'dark' || (S.prefs.theme !== 'light' && mq.matches);
export const night = () => !!S.prefs.nightShift41;
const rgb = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); const n = parseInt(m ? m[1] : '0a7aff', 16); return [n >> 16, n >> 8 & 255, n & 255]; };
/** Blanc ou noir selon la luminance de l'accent (contraste lisible sur les boutons). */
export const onAccent = hex => { const l = rgb(hex).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2] > .42 ? '#10131a' : '#fff'; };
const lum = c => { const l = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
/** Accent pour les fonds de boutons : assombri juste assez pour un texte blanc lisible (≥ 4,5:1). */
export function fillAccent(hex) { let c = rgb(hex); if (onAccent(hex) !== '#fff') return hex; for (let i = 0; i < 30 && 1.05 / (lum(c) + .05) < 4.6; i++) c = c.map(v => v * .97); return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); }
export function applyTheme() {
  const p = S.prefs, r = document.documentElement, c = r.classList, st = r.style;
  c.toggle('dark', dark()); c.toggle('calm', !!p.reducedMotion || rm.matches); c.toggle('solid', !!p.reduceTransparency); c.toggle('contrast', !!p.highContrast); c.toggle('night', night());
  st.setProperty('--accent', rgb(p.accent) && p.accent || '#0a7aff'); st.setProperty('--accent-b', fillAccent(p.accent)); st.setProperty('--on-accent', onAccent(p.accent)); st.setProperty('--g', (p.glassIntensity ?? 60) / 100); st.setProperty('--zoom', (p.textScale || 100) / 100); st.colorScheme = dark() ? 'dark' : 'light';
  $('meta[name=theme-color]')?.setAttribute('content', dark() ? '#0b0e16' : '#cfd9ea'); refreshLenses(); paintWallpaper();
}
mq.addEventListener('change', applyTheme); rm.addEventListener('change', applyTheme); on('prefs', applyTheme); on('drive', () => { shown = ''; paintWallpaper(); });

let dimV = 100, veil; export const dim = () => dimV;
export function setDim(v) { dimV = v; veil ||= document.body.appendChild(h('div.dimmer')); veil.style.opacity = (1 - v / 100) * .85; }

export const PHOTOS = [['golden-gate-sunset', 'Golden Gate, coucher de soleil', 'Kellen Riggin'], ['golden-gate-bay', 'Golden Gate, la baie', 'Chloe Leis'], ['yosemite-valley', 'Vallée de Yosemite', 'Jeremy Bishop'], ['big-sur-mcway-falls', 'Chutes McWay, Big Sur', 'Chor Tsang'], ['big-sur-fog', 'Big Sur dans la brume', 'Robson Hatsukami Morgan']];
// Fonds « vivants » : dégradés à grandes nappes, rendus par le GPU, déclinés clair / sombre.
export const GRADS = { aurora: ['Aurore', ['#0b1e4b', '#1fa2a6', '#7b5cff', '#ff8a5c'], ['#070c22', '#0f6d78', '#4a2fb0', '#a34a3a']], tahoe: ['Lac', ['#bfe3ff', '#4aa3ff', '#1c5fe0', '#8ee0e8'], ['#06142e', '#0f4fa8', '#0a2c78', '#1c7f95']], lilac: ['Lilas', ['#ffd9ec', '#b79bff', '#7aa8ff', '#ffc7a6'], ['#170f2d', '#5a3fb5', '#2f4f9e', '#8a4a63']], canyon: ['Canyon', ['#ffe0b5', '#ff9a62', '#e0567a', '#7f5bd6'], ['#1f0d18', '#9c4326', '#7d2347', '#3a2a7a']], moss: ['Mousse', ['#e4f5d6', '#7fcf9a', '#2f9e8f', '#cfe88f'], ['#081712', '#1f6b4c', '#0f4f55', '#4f6b22']], ink: ['Encre', ['#e9ecf2', '#b7c0d0', '#8793ab', '#dfe4ee'], ['#0a0b0f', '#23283a', '#161926', '#2f3549']] };
export const gradCss = (id, d = dark()) => { const g = GRADS[id] || GRADS.aurora, [a, b, c, e] = g[d ? 2 : 1]; return `radial-gradient(60% 70% at 78% 12%, ${e} 0%, transparent 65%), radial-gradient(70% 80% at 12% 85%, ${b} 0%, transparent 62%), radial-gradient(80% 90% at 88% 95%, ${c} 0%, transparent 65%), ${a}`; };
const OLD = { 'golden-gate': 'golden-gate-sunset', 'golden-bay': 'golden-gate-bay', yosemite: 'yosemite-valley', 'big-sur': 'big-sur-mcway-falls', fog: 'big-sur-fog' }; // valeurs des versions ≤ 40
export function wallpaperOf(p = S.prefs) {
  if (p.wallpaper === 'photo' && p.wallpaperDriveFileId) return { type: 'drive', id: p.wallpaperDriveFileId };
  const a = p.wallpaperAsset; if (a && a.type !== 'default' && a.type !== 'upload' && (a.css || a.value) && /gradient|^#|^oklch|^rgb/.test(a.css || a.value)) return { type: 'css', css: a.css || a.value };
  const n = a?.type === 'photo' && PHOTOS.some(x => x[0] === (a.id || a.value)) ? (a.id || a.value) : OLD[p.wallpaper] || p.wallpaper; return GRADS[n] ? { type: 'grad', id: n } : { type: 'photo', id: PHOTOS.some(x => x[0] === n) ? n : 'golden-gate-sunset' };
}
let shown = '', custom = null;
export async function paintWallpaper() {
  const w = wallpaperOf(), k = JSON.stringify(w) + (w.type === 'grad' ? dark() : '') + (w.type === 'drive' ? driveReady() : ''), el = $('#wall'); if (!el || k === shown) return; shown = k; let bg;
  if (w.type === 'grad') bg = gradCss(w.id); else if (w.type === 'css') bg = w.css; else if (w.type === 'photo') bg = `url("assets/wallpapers/${w.id}.jpg") center/cover`;
  else { const c = local.get('wall'); bg = c?.id === w.id ? `url("${c.data}") center/cover` : gradCss('aurora'); if (driveReady() && c?.id !== w.id) cacheWall(w.id).catch(e => console.warn('Fond Drive', e)); }
  if (w.type === 'photo') await new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = `assets/wallpapers/${w.id}.jpg`; });
  if (k !== shown) return; const n = h('div', { style: { background: bg } }), first = !el.children.length; el.append(n); if (!first) await n.animate([{ opacity: 0 }, { opacity: 1 }], 500).finished.catch(() => {}); while (el.children.length > 1) el.firstChild.remove();
}
/** Garde une copie réduite du fond personnel sur l'appareil : visible dès l'ouverture, même sans Drive. */
async function cacheWall(id, blob) { blob ||= await getBlob({ driveFileId: id, mime: 'image/jpeg' }); const b = await createImageBitmap(blob), z = Math.min(1, 1920 / Math.max(b.width, b.height)), c = h('canvas'); c.width = b.width * z; c.height = b.height * z; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); local.set('wall', { id, data: c.toDataURL('image/jpeg', .78) }); shown = ''; paintWallpaper(); }
export const setWallpaper = id => setPrefs({ wallpaper: id, wallpaperAsset: { type: 'default' }, wallpaperDriveFileId: null, wallpaperImage: null });
export async function setDriveWallpaper(it) { const b = await getBlob(it); await cacheWall(it.driveFileId, b); setPrefs({ wallpaper: 'photo', wallpaperDriveFileId: it.driveFileId, wallpaperImage: null, wallpaperAsset: { type: 'default' } }); }
