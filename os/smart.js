// Petites intelligences de Spotlight : calcul, conversions, rappels en langage naturel. Modules purs, sans eval, testés.
/** Évalue une expression arithmétique. Renvoie une chaîne (virgule française) ou null. */
export function compute(q) {
  let s = String(q).trim().replace(/\s+/g, '').replace(/×|x(?=[\d(])/gi, '*').replace(/÷|:/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/=$/, '');
  if (!/\d/.test(s) || !/[-+*/^%!(]|sqrt|racine|sin|cos|tan|ln|log/i.test(s.slice(1)) && !/^(sqrt|racine|sin|cos|tan|ln|log|√)/i.test(s)) return null;
  if (/^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(s) || /^0\d(-?\d\d)+$/.test(s)) return null; // date ou numéro de téléphone
  const t = s.match(/\d+\.?\d*(?:e[-+]?\d+)?|\.\d+|[-+*/^%()!√]|pi|π|sqrt|racine|sin|cos|tan|ln|log|e/gi); if (!t || t.join('').length !== s.length) return null; let i = 0;
  const F = { sqrt: Math.sqrt, racine: Math.sqrt, '√': Math.sqrt, sin: x => Math.sin(x * Math.PI / 180), cos: x => Math.cos(x * Math.PI / 180), tan: x => Math.tan(x * Math.PI / 180), ln: Math.log, log: Math.log10 };
  const expr = () => { let a = term(); while (t[i] === '+' || t[i] === '-') { const o = t[i++]; const start = i, b = term(), pct = t[i - 1] === '%' && start === i - 2; const v = pct ? a * b : b; a = o === '+' ? a + v : a - v; } return a; };
  const term = () => { let a = unary(); while (t[i] === '*' || t[i] === '/') { const o = t[i++], b = unary(); a = o === '*' ? a * b : a / b; } return a; };
  const unary = () => t[i] === '-' ? (i++, -unary()) : t[i] === '+' ? (i++, unary()) : pow();
  const pow = () => { const a = post(); return t[i] === '^' ? (i++, a ** unary()) : a; };
  const post = () => { let a = atom(); while (t[i] === '%' || t[i] === '!') { if (t[i++] === '%') a /= 100; else { if (a < 0 || a > 170 || a % 1) throw 0; let r = 1; for (let k = 2; k <= a; k++) r *= k; a = r; } } return a; };
  const atom = () => { const x = t[i++]; if (x === undefined) throw 0; if (x === '(') { const v = expr(); if (t[i] === ')') i++; else if (i < t.length) throw 0; return v; } const k = x.toLowerCase(); if (F[k]) return F[k](atom()); if (k === 'pi' || k === 'π') return Math.PI; if (k === 'e') return Math.E; const n = Number(x); if (Number.isNaN(n)) throw 0; return n; };
  try { const v = expr(); if (i !== t.length || !Number.isFinite(v)) return null; return format(v); } catch { return null; }
}
export const format = v => { const r = Number(v.toPrecision(12)); return Math.abs(r) >= 1e15 || (r && Math.abs(r) < 1e-6) ? r.toExponential(6).replace('.', ',') : r.toLocaleString('fr-FR', { maximumFractionDigits: 10 }); };

const U = { mm: ['l', .001], cm: ['l', .01], m: ['l', 1], km: ['l', 1000], po: ['l', .0254], pouces: ['l', .0254], pouce: ['l', .0254], pieds: ['l', .3048], pied: ['l', .3048], miles: ['l', 1609.344], mile: ['l', 1609.344], mg: ['p', 1e-6], g: ['p', .001], kg: ['p', 1], t: ['p', 1000], lb: ['p', .45359237], livres: ['p', .45359237], oz: ['p', .0283495], ml: ['v', .001], cl: ['v', .01], l: ['v', 1], litres: ['v', 1], gallons: ['v', 3.785411784], 'km/h': ['s', 1 / 3.6], 'm/s': ['s', 1], mph: ['s', .44704], ko: ['o', 1e3], mo: ['o', 1e6], go: ['o', 1e9], to: ['o', 1e12], min: ['h', 60], h: ['h', 3600], s: ['h', 1], j: ['h', 86400], jours: ['h', 86400] };
/** « 10 km en miles », « 20 c en f » → chaîne ou null. */
export function convert(q) {
  const m = /^(-?[\d.,\s]+)\s*°?\s*([a-zé/]+)\s+(?:en|vers|=|to)\s+°?\s*([a-zé/]+)$/i.exec(String(q).trim()); if (!m) return null;
  const v = Number(m[1].replace(/\s/g, '').replace(',', '.')), a = m[2].toLowerCase(), b = m[3].toLowerCase(); if (Number.isNaN(v)) return null; const f = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 4 });
  const T = { c: 'c', celsius: 'c', f: 'f', fahrenheit: 'f', k: 'k', kelvin: 'k' }; if (T[a] && T[b]) { const c = T[a] === 'c' ? v : T[a] === 'f' ? (v - 32) / 1.8 : v - 273.15, r = T[b] === 'c' ? c : T[b] === 'f' ? c * 1.8 + 32 : c + 273.15; return `${f(r)} °${T[b].toUpperCase()}`; }
  return U[a] && U[b] && U[a][0] === U[b][0] ? `${f(v * U[a][1] / U[b][1])} ${m[3]}` : null;
}
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
/** « rappel acheter du pain demain à 18h » → {title, due, time, label} ou null. */
export function parseReminder(q, now = new Date()) {
  const m = /^(?:rappel(?:le)?(?:[ -]moi)?|me rappeler|todo|tâche)\s+(?:de |d['’])?(.+)$/i.exec(String(q).trim()); if (!m) return null;
  let t = ` ${m[1]} `, d = null, time = ''; const at = n => { d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n); };
  t = t.replace(/\s(?:à|a|vers)\s*(\d{1,2})\s*(?:h|:)\s*(\d{2})?(?=\s)/i, (_, h, mm) => { if (h < 24) time = `${String(h).padStart(2, '0')}:${mm || '00'}`; return ' '; });
  t = t.replace(/\saujourd['’]hui(?=\s)/i, () => (at(0), ' ')).replace(/\saprès[ -]demain(?=\s)/i, () => (at(2), ' ')).replace(/\sdemain(?=\s)/i, () => (at(1), ' ')).replace(/\sdans (\d+) jours?(?=\s)/i, (_, n) => (at(+n), ' ')).replace(new RegExp(`\\s(${DAYS.join('|')})(?=\\s)`, 'i'), (_, j) => (at((DAYS.indexOf(j.toLowerCase()) - now.getDay() + 7) % 7 || 7), ' '));
  if (time && !d) at(0); const title = t.replace(/\s+/g, ' ').trim(); if (!title) return null; const due = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
  return { title, due, time, label: d ? `${d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}${time ? ` à ${time.replace(':', ' h ')}` : ''}` : 'sans échéance' };
}
