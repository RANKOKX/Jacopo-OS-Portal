// Minuteur, chronomètre et alarmes : continuent quand l'app Horloge est fermée.
import { S } from './store.js';
import { ring } from './sound.js';
import { alertUser } from './session.js';
let to = 0;
export const timers = {
  end: 0, rest: 0, total: 0, sw: { acc: 0, run: 0, laps: [], now() { return this.acc + (this.run ? Date.now() - this.run : 0); } },
  get left() { return this.end ? Math.max(0, this.end - Date.now()) : this.rest; },
  start(ms, total = ms) { clearTimeout(to); this.total = total; this.rest = 0; this.end = Date.now() + ms; to = setTimeout(() => { this.clear(); ring(); alertUser('Minuteur', 'Le temps est écoulé.', 'clock'); }, ms); },
  toggle() { if (this.end) { this.rest = this.left; this.end = 0; clearTimeout(to); } else if (this.rest) this.start(this.rest, this.total); }, clear() { clearTimeout(to); this.end = this.rest = this.total = 0; }
};
let last = ''; setInterval(() => { const n = new Date(), t = n.toTimeString().slice(0, 5); if (t === last) return; last = t; for (const a of S.prefs.alarms41 || []) if (a.on && a.t === t) { ring(10); alertUser(a.n || 'Alarme', `Il est ${t}.`, 'clock'); if (!a.daily) import('./store.js').then(m => m.setPrefs({ alarms41: S.prefs.alarms41.map(x => x === a ? { ...x, on: false } : x) })); } }, 1000);
