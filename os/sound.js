import { S } from './store.js';
let ctx; const T = { open: [660, 880], close: [520, 390], notify: [880, 1175], success: [784, 1047], error: [220, 196], trash: [300, 180], snap: [500], lock: [440, 330], unlock: [523, 784] };
export function chime(name) {
  const p = S.prefs; if (!p.sounds || !p.soundVolume || !T[name] || !navigator.userActivation?.hasBeenActive) return;
  try { ctx ||= new AudioContext(); ctx.resume(); const v = .05 * p.soundVolume / 100; T[name].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .07; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .24); }); } catch {}
}
/** Sonnerie (minuteur, alarme) : répétée, indépendante des sons d'interface. */
export function ring(times = 6) { try { ctx ||= new AudioContext(); ctx.resume(); for (let i = 0; i < times; i++) [988, 1319].forEach((f, k) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .55 + k * .13; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .32); }); } catch {} }
