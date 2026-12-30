// Lecteur audio global : survit à la fermeture de l'app Musique, piloté aussi par le Centre de contrôle et les touches média.
import { S, on, emit, alive, local } from './store.js';
import { getBlob } from './drive.js';
import { kindOf } from './files.js';
import { notify } from './notify.js';
const a = new Audio(); let url = null, seq = 0;
export const tracks = () => alive().filter(i => kindOf(i) === 'audio').sort((x, y) => x.name.localeCompare(y.name, 'fr', { numeric: true }));
const title = t => t?.name.replace(/\.[^.]+$/, '');
export const player = {
  track: null, queue: [], shuffle: false, repeat: false, loading: false, audio: a, title,
  get playing() { return !a.paused && !!a.src; }, get hue() { return hue(this.track?.id || 'x'); }, get volume() { return Math.round(a.volume * 100); }, set volume(v) { a.volume = Math.min(1, Math.max(0, v / 100)); local.set('vol', v); },
  async play(t, queue) { if (!t) return; if (queue) this.queue = queue.map(x => x.id); else if (!this.queue.includes(t.id)) this.queue = tracks().map(x => x.id); const n = ++seq; this.track = t; this.loading = true; emit('player'); try { const b = await getBlob(t); if (n !== seq) return; if (url) URL.revokeObjectURL(url); a.src = url = URL.createObjectURL(b); await a.play(); media(t); } catch (e) { if (n === seq && e.name !== 'AbortError') notify('Musique', e.name === 'NotSupportedError' ? 'Ce format audio n’est pas lu par votre navigateur.' : e.message, { app: 'music', transient: true }); } finally { if (n === seq) { this.loading = false; emit('player'); } } },
  toggle() { a.paused ? a.play().catch(() => this.play(this.track)) : a.pause(); },
  step(d) { const q = this.queue.map(id => S.items.find(i => i.id === id)).filter(i => i && !i.deleted); if (!q.length) return; const i = q.findIndex(x => x.id === this.track?.id); this.play(this.shuffle && q.length > 1 ? q[(i + 1 + Math.floor(Math.random() * (q.length - 1))) % q.length] : q[(i + d + q.length) % q.length]); },
  next() { this.step(1); }, prev() { a.currentTime > 4 ? a.currentTime = 0 : this.step(-1); }, seek(p) { if (a.duration) a.currentTime = a.duration * p; },
  stop() { seq++; a.pause(); a.removeAttribute('src'); this.track = null; if (url) URL.revokeObjectURL(url); url = null; emit('player'); }
};
export const hue = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
for (const e of ['play', 'pause']) a.addEventListener(e, () => emit('player')); a.addEventListener('timeupdate', () => emit('playtime')); a.addEventListener('ended', () => player.repeat ? (a.currentTime = 0, a.play()) : player.next());
function media(t) { const m = navigator.mediaSession; if (!m) return; m.metadata = new MediaMetadata({ title: title(t), artist: 'Jacopo OS' }); for (const [k, f] of [['play', () => a.play()], ['pause', () => a.pause()], ['nexttrack', () => player.next()], ['previoustrack', () => player.prev()]]) try { m.setActionHandler(k, f); } catch {} }
on('signout', () => player.stop());
export const restoreVolume = () => { a.volume = (local.get('vol', 80)) / 100; };
