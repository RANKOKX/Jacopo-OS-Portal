import { h, $, fill, tool, copy } from '../ui.js';
import { icon } from '../icons.js';
import { compute } from '../smart.js';
import { local } from '../store.js';
export default function calculator(w) {
  let ex = '', done = false, sci = local.get('sci', false); const hist = local.get('calc', []), out = h('div.cl-out', { 'aria-live': 'polite' }), pre = h('div.cl-pre'), pad = h('div.cl-pad'), main = h('div.main.cl', {}, h('div.cl-disp', { ondblclick: () => copy(out.textContent) }, pre, out), pad);
  const show = () => { const r = compute(ex); pre.textContent = done ? pre.textContent : r && /[-+×÷^%!√a-z(]/i.test(ex.slice(1)) ? '= ' + r : ''; out.textContent = ex || '0'; out.style.fontSize = Math.max(20, Math.min(46, 46 - (out.textContent.length - 8) * 2.4)) + 'px'; };
  const press = k => {
    if (k === '=') { const r = compute(ex); if (r == null) { if (ex) pre.textContent = 'Expression incomplète'; return; } hist.unshift([ex, r]); local.set('calc', hist.slice(0, 30)); pre.textContent = ex + ' ='; ex = r.replace(/\s|\u202f|\u00a0/g, ''); done = true; return show(); }
    if (k === 'AC') { ex = ''; pre.textContent = ''; } else if (k === '⌫') ex = done ? '' : ex.replace(/(sin|cos|tan|ln|log)?\(?$|.$/, m => m ? '' : '') || ex.slice(0, 0); else if (k === '±') ex = /^-/.test(ex) ? ex.slice(1) : '-' + ex; else { const op = /^[-+×÷^%!]$/.test(k); if (done && !op) ex = ''; if (op && k !== '-' && !ex) return; if (/^[+×÷^]$/.test(k)) ex = ex.replace(/[-+×÷^]+$/, ''); if (k === ',' && /,\d*$/.test(ex)) return; ex += k === '()' ? ((ex.match(/\(/g) || []).length > (ex.match(/\)/g) || []).length && /[\d)π%!]$/.test(ex) ? ')' : '(') : /^(sin|cos|tan|ln|log|√)$/.test(k) ? k + '(' : k; } done = false; show();
  };
  const K = ['AC', '()', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', ',', '⌫', '='], X = ['sin', 'cos', 'tan', 'π', 'ln', 'log', '√', '^', '!', '±'];
  const draw = () => { pad.classList.toggle('sci', sci); fill(pad, sci && h('div.cl-sci', {}, X.map(k => h('button', { onclick: () => press(k) }, k))), h('div.cl-keys', {}, K.map(k => h('button', { class: '÷×-+='.includes(k) ? 'op' : /[\d,]/.test(k) ? '' : 'fn', 'aria-label': { '⌫': 'Effacer', '÷': 'Diviser', '×': 'Multiplier' }[k] || k, onclick: () => press(k) }, k === '-' ? '−' : k)))); };
  w.el.addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const m = { '*': '×', '/': '÷', '.': ',', Enter: '=', Backspace: '⌫', Escape: 'AC', '(': '()', ')': '()' }[e.key] || e.key; if (![...K, ...X].includes(m)) return; e.preventDefault(); e.stopPropagation(); press(m); });
  w.body.replaceChildren(main); w.setTools(h('span.gap'), tool('clock', 'Historique', async () => { const { menu } = await import('../ui.js'); menu(hist.length ? hist.slice(0, 12).map(([a, b]) => ({ label: `${a} = ${b}`, action: () => { ex = b.replace(/\s|\u202f|\u00a0/g, ''); done = true; show(); } })) : [{ label: 'Aucun calcul', disabled: true }], { anchor: w.tools.lastChild, align: 'right' }); }), tool('more', 'Scientifique', () => { sci = !sci; local.set('sci', sci); draw(); }));
  w.tools.append(w.tools.children[1]); draw(); show(); return {};
}
