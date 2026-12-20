/* Jacopo OS Portal V21 — fonctions financières du Tableur et plages de flux. */
import { JACOPO_V20_FORMULA_GUIDE } from './v20-workspace.js?v=26.0';

export const JACOPO_V21_VERSION = '21.0.0';
export const JACOPO_V21_CACHE = 'jacopo-os-v21-shell';
export const V21_MAX_RANGE_CELLS = 250000;
export const V21_MAX_CASHFLOWS = 10000;
export const JACOPO_V21_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V20_FORMULA_GUIDE,
  { name: 'VPM', excel: 'PMT', syntax: '=VPM(taux;npm;va;[vc];[type])', category: 'Finance', description: 'Calcule le paiement périodique constant d’un emprunt ou d’un placement.', example: '=VPM(0.05/12;36;10000)' },
  { name: 'VA', excel: 'PV', syntax: '=VA(taux;npm;vpm;[vc];[type])', category: 'Finance', description: 'Calcule la valeur actuelle de paiements périodiques et d’une valeur future.', example: '=VA(0.05/12;36;-300)' },
  { name: 'VC', excel: 'FV', syntax: '=VC(taux;npm;vpm;[va];[type])', category: 'Finance', description: 'Calcule la valeur future d’un capital et de paiements périodiques.', example: '=VC(0.05/12;36;-300;10000)' },
  { name: 'NPM', excel: 'NPER', syntax: '=NPM(taux;vpm;va;[vc];[type])', category: 'Finance', description: 'Calcule le nombre de périodes nécessaires pour atteindre une valeur cible.', example: '=NPM(0.08/12;-100;5000)' },
  { name: 'TAUX', excel: 'RATE', syntax: '=TAUX(npm;vpm;va;[vc];[type];[estimation])', category: 'Finance', description: 'Estime le taux par période à partir des flux financiers.', example: '=TAUX(36;-300;10000)' },
  { name: 'VAN', excel: 'NPV', syntax: '=VAN(taux;flux1;[flux2];...)', category: 'Finance', description: 'Actualise une série de flux ; le premier flux fourni est situé à la fin de la première période.', example: '=VAN(0.1;100;200;300)' },
  { name: 'TRI', excel: 'IRR', syntax: '=TRI(plage_flux;[estimation])', category: 'Finance', description: 'Calcule le taux de rendement interne d’une plage contenant des flux positifs et négatifs.', example: '=TRI(A1:A4;0.1)' }
]);

const ALIASES = Object.freeze({ VPM: 'PMT', PMT: 'PMT', VA: 'PV', PV: 'PV', VC: 'FV', FV: 'FV', NPM: 'NPER', NPER: 'NPER', TAUX: 'RATE', RATE: 'RATE', VAN: 'NPV', NPV: 'NPV', TRI: 'IRR', IRR: 'IRR' });
const EXCEL_ALIASES = Object.freeze({ VPM: 'PMT', VA: 'PV', VC: 'FV', NPM: 'NPER', TAUX: 'RATE', VAN: 'NPV', TRI: 'IRR' });
const ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const EPSILON = 1e-12;

function splitArguments(source) {
  const args = [];
  let current = '', depth = 0, quoted = false;
  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') { current += '""'; index++; continue; }
      quoted = !quoted;
      current += character;
      continue;
    }
    if (!quoted) {
      if (character === '(') depth++;
      else if (character === ')') depth--;
      else if ((character === ';' || character === ',') && depth === 0) {
        args.push(current.trim());
        current = '';
        continue;
      }
      if (depth < 0) return null;
    }
    current += character;
  }
  if (quoted || depth !== 0) return null;
  if (current.trim() || source.trim()) args.push(current.trim());
  return args;
}

function parseCall(source) {
  const match = /^([A-Z0-9_.]+)\s*\(([\s\S]*)\)$/i.exec(String(source || '').trim());
  if (!match) return null;
  const args = splitArguments(match[2]);
  return args ? { name: match[1].toLocaleUpperCase('fr-FR'), args } : null;
}

function parseCellAddress(address) {
  const match = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i.exec(String(address || '').trim());
  if (!match) return null;
  let column = 0;
  for (const letter of match[1].toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64;
  const row = Number(match[2]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}

function parseRangeAddress(address) {
  const parts = String(address || '').split(':');
  if (parts.length !== 2) return null;
  const start = parseCellAddress(parts[0]), end = parseCellAddress(parts[1]);
  if (!start || !end) return null;
  const rowStart = Math.min(start.row, end.row), rowEnd = Math.max(start.row, end.row);
  const columnStart = Math.min(start.column, end.column), columnEnd = Math.max(start.column, end.column);
  const cells = (rowEnd - rowStart + 1) * (columnEnd - columnStart + 1);
  if (cells > V21_MAX_RANGE_CELLS) return null;
  return { rowStart, rowEnd, columnStart, columnEnd, cells };
}

function asNumber(value, blankAsZero = false) {
  if (value === '' || value === null || value === undefined) return blankAsZero ? 0 : NaN;
  if (typeof value === 'boolean') return NaN;
  const number = typeof value === 'number' ? value : Number(String(value).trim());
  return Number.isFinite(number) ? number : NaN;
}

function isError(value) {
  return typeof value === 'string' && ERROR_PATTERN.test(value);
}

function validType(value) {
  const type = asNumber(value, true);
  return type === 0 || type === 1 ? type : NaN;
}

function financialPayment(rate, periods, present, future, type) {
  if (![rate, periods, present, future].every(Number.isFinite) || !(rate > -1) || !(periods > 0) || ![0, 1].includes(type)) return '#NOMBRE!';
  if (Math.abs(rate) < EPSILON) return -(present + future) / periods;
  const growth = (1 + rate) ** periods;
  const denominator = (1 + rate * type) * (growth - 1);
  if (!Number.isFinite(growth) || !Number.isFinite(denominator)) return '#NOMBRE!';
  if (Math.abs(denominator) < EPSILON) return '#DIV/0!';
  const result = -(rate * (present * growth + future)) / denominator;
  return Number.isFinite(result) ? result : '#NOMBRE!';
}

function financialPresentValue(rate, periods, payment, future, type) {
  if (![rate, periods, payment, future].every(Number.isFinite) || !(rate > -1) || !(periods > 0) || ![0, 1].includes(type)) return '#NOMBRE!';
  if (Math.abs(rate) < EPSILON) return -(future + payment * periods);
  const growth = (1 + rate) ** periods;
  const annuity = (growth - 1) / rate;
  if (!Number.isFinite(growth) || !Number.isFinite(annuity) || growth === 0) return '#NOMBRE!';
  const result = -(future + payment * (1 + rate * type) * annuity) / growth;
  return Number.isFinite(result) ? result : '#NOMBRE!';
}

function financialFutureValue(rate, periods, payment, present, type) {
  if (![rate, periods, payment, present].every(Number.isFinite) || !(rate > -1) || !(periods > 0) || ![0, 1].includes(type)) return '#NOMBRE!';
  if (Math.abs(rate) < EPSILON) return -(present + payment * periods);
  const growth = (1 + rate) ** periods;
  const annuity = (growth - 1) / rate;
  if (!Number.isFinite(growth) || !Number.isFinite(annuity)) return '#NOMBRE!';
  const result = -(present * growth + payment * (1 + rate * type) * annuity);
  return Number.isFinite(result) ? result : '#NOMBRE!';
}

function financialPeriods(rate, payment, present, future, type) {
  if (![rate, payment, present, future].every(Number.isFinite) || !(rate > -1) || ![0, 1].includes(type) || payment === 0) return '#NOMBRE!';
  if (Math.abs(rate) < EPSILON) {
    const result = -(present + future) / payment;
    return Number.isFinite(result) && result > 0 ? result : '#NOMBRE!';
  }
  const numerator = payment * (1 + rate * type) - future * rate;
  const denominator = present * rate + payment * (1 + rate * type);
  const ratio = numerator / denominator;
  if (!(ratio > 0) || !Number.isFinite(ratio)) return '#NOMBRE!';
  const result = Math.log(ratio) / Math.log1p(rate);
  return Number.isFinite(result) && result > 0 ? result : '#NOMBRE!';
}

function rateEquation(rate, periods, payment, present, future, type) {
  if (!(rate > -1) || !Number.isFinite(rate)) return NaN;
  if (Math.abs(rate) < 1e-9) return present + payment * periods + future;
  const growth = (1 + rate) ** periods;
  const annuity = (growth - 1) / rate;
  if (!Number.isFinite(growth) || !Number.isFinite(annuity)) return NaN;
  const result = present * growth + payment * (1 + rate * type) * annuity + future;
  return Number.isFinite(result) ? result : NaN;
}

function solveRate(equation, guess, scale) {
  if (!Number.isFinite(guess) || guess < -0.999 || guess > 1000) return '#NOMBRE!';
  let rate = guess;
  const tolerance = 1e-10 * Math.max(1, scale);
  for (let iteration = 0; iteration < 100; iteration++) {
    const value = equation(rate);
    if (!Number.isFinite(value)) break;
    if (Math.abs(value) <= tolerance) return rate;
    const step = Math.max(1e-7, Math.abs(rate) * 1e-5);
    const low = Math.max(-0.999, rate - step), high = rate + step;
    const lowValue = equation(low), highValue = equation(high);
    if (!Number.isFinite(lowValue) || !Number.isFinite(highValue) || high === low) break;
    const derivative = (highValue - lowValue) / (high - low);
    if (!Number.isFinite(derivative) || Math.abs(derivative) < 1e-18) break;
    const next = rate - value / derivative;
    if (!Number.isFinite(next) || next < -0.999 || next > 1000) break;
    if (Math.abs(next - rate) < 1e-13) {
      const finalValue = equation(next);
      if (Number.isFinite(finalValue) && Math.abs(finalValue) <= tolerance * 10) return next;
      break;
    }
    rate = next;
  }

  const candidates = [-0.999, -0.99, -0.95, -0.9, -0.75, -0.5, -0.25, -0.1, -0.05, -0.01, 0, 0.001, 0.0025, 0.005, 0.01, 0.02, 0.025, 0.05, 0.075, 0.1, 0.15, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000, guess].sort((a, b) => a - b);
  const brackets = [];
  for (let index = 1; index < candidates.length; index++) {
    const left = candidates[index - 1], right = candidates[index];
    const leftValue = equation(left), rightValue = equation(right);
    if (Number.isFinite(leftValue) && Number.isFinite(rightValue) && (leftValue === 0 || rightValue === 0 || Math.sign(leftValue) !== Math.sign(rightValue))) brackets.push({ left, right, distance: Math.abs((left + right) / 2 - guess) });
  }
  brackets.sort((a, b) => a.distance - b.distance);
  const bracket = brackets[0];
  if (!bracket) return '#NOMBRE!';
  let left = bracket.left, right = bracket.right;
  let leftValue = equation(left);
  for (let iteration = 0; iteration < 180; iteration++) {
    const middle = (left + right) / 2, middleValue = equation(middle);
    if (!Number.isFinite(middleValue)) return '#NOMBRE!';
    if (Math.abs(middleValue) <= tolerance || Math.abs(right - left) < 1e-13) return middle;
    if (middleValue === 0) return middle;
    if (Math.sign(middleValue) === Math.sign(leftValue)) { left = middle; leftValue = middleValue; }
    else right = middle;
  }
  const result = (left + right) / 2;
  return Number.isFinite(result) ? result : '#NOMBRE!';
}

function evaluateFinance(name, args) {
  const error = args.flat(Infinity).find(isError);
  if (error) return error;
  const number = (index, fallback) => index >= args.length ? fallback : asNumber(args[index], true);
  switch (name) {
    case 'PMT': {
      if (args.length < 3 || args.length > 5) return '#N/A';
      const rate = number(0, NaN), periods = number(1, NaN), present = number(2, NaN), future = number(3, 0), type = validType(number(4, 0));
      return financialPayment(rate, periods, present, future, type);
    }
    case 'PV': {
      if (args.length < 3 || args.length > 5) return '#N/A';
      return financialPresentValue(number(0, NaN), number(1, NaN), number(2, NaN), number(3, 0), validType(number(4, 0)));
    }
    case 'FV': {
      if (args.length < 3 || args.length > 5) return '#N/A';
      return financialFutureValue(number(0, NaN), number(1, NaN), number(2, NaN), number(3, 0), validType(number(4, 0)));
    }
    case 'NPER': {
      if (args.length < 3 || args.length > 5) return '#N/A';
      return financialPeriods(number(0, NaN), number(1, NaN), number(2, NaN), number(3, 0), validType(number(4, 0)));
    }
    case 'RATE': {
      if (args.length < 3 || args.length > 6) return '#N/A';
      const periods = number(0, NaN), payment = number(1, NaN), present = number(2, NaN), future = number(3, 0), type = validType(number(4, 0)), guess = number(5, 0.1);
      if (![periods, payment, present, future, type, guess].every(Number.isFinite) || !(periods > 0) || ![0, 1].includes(type)) return '#NOMBRE!';
      if (payment === 0) {
        if (present === 0) return '#NOMBRE!';
        const ratio = -future / present;
        if (!(ratio > 0)) return '#NOMBRE!';
        const direct = ratio ** (1 / periods) - 1;
        return Number.isFinite(direct) && direct >= -0.999 && direct <= 1000 ? direct : '#NOMBRE!';
      }
      return solveRate(rate => rateEquation(rate, periods, payment, present, future, type), guess, Math.abs(present) + Math.abs(future) + Math.abs(payment * periods));
    }
    case 'NPV': {
      if (args.length < 2) return '#N/A';
      const rate = number(0, NaN), values = args.slice(1).flat(Infinity);
      if (!(rate > -1) || !Number.isFinite(rate) || !values.length || values.length > V21_MAX_CASHFLOWS) return '#NOMBRE!';
      let total = 0;
      for (let index = 0; index < values.length; index++) {
        const value = asNumber(values[index], true);
        if (!Number.isFinite(value)) return '#VALUE!';
        const discounted = value / ((1 + rate) ** (index + 1));
        if (!Number.isFinite(discounted)) return '#NOMBRE!';
        total += discounted;
      }
      return Number.isFinite(total) ? total : '#NOMBRE!';
    }
    case 'IRR': {
      if (args.length < 1 || args.length > 2 || !Array.isArray(args[0])) return '#VALUE!';
      const values = args[0].flat(Infinity);
      if (values.length < 2 || values.length > V21_MAX_CASHFLOWS) return '#NOMBRE!';
      const cashflows = values.map(value => asNumber(value, true));
      if (cashflows.some(value => !Number.isFinite(value))) return '#VALUE!';
      if (!cashflows.some(value => value < 0) || !cashflows.some(value => value > 0)) return '#NOMBRE!';
      const guess = number(1, 0.1);
      if (!Number.isFinite(guess)) return '#NOMBRE!';
      const equation = rate => cashflows.reduce((sum, value, index) => sum + value / ((1 + rate) ** index), 0);
      return solveRate(equation, guess, cashflows.reduce((sum, value) => sum + Math.abs(value), 0));
    }
    default: return null;
  }
}

/**
 * Évalue le sous-ensemble financier V21. Les plages sont bornées et les anciennes fonctions
 * sont déléguées au moteur V20 ; les formules ne sont jamais exécutées comme du JavaScript.
 */
function findCallEnd(source, openingIndex) {
  let depth = 0, quoted = false;
  for (let index = openingIndex; index < source.length; index++) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') { index++; continue; }
      quoted = !quoted;
      continue;
    }
    if (!quoted) {
      if (character === '(') depth++;
      else if (character === ')') {
        depth--;
        if (depth === 0) return index;
        if (depth < 0) return -1;
      }
    }
  }
  return -1;
}

/**
 * Évalue le sous-ensemble financier V21. Les plages sont bornées et les anciennes fonctions
 * sont déléguées au moteur V20 ; les formules ne sont jamais exécutées comme du JavaScript.
 */
export function evaluateJacopoFormulaV21(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const activeRefs = options.activeRefs instanceof Set ? options.activeRefs : new Set();

  const evaluateFormula = (formula, depth = 0) => {
    if (depth > 32) return '#CYCLE!';
    const body = String(formula ?? '').trim().replace(/^=/, '');
    if (ERROR_PATTERN.test(body)) return body;

    const evaluateCell = (row, column) => {
      if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
      const key = `${row}:${column}`;
      if (activeRefs.has(key)) return '#CYCLE!';
      const raw = grid?.[row]?.[column] ?? '';
      if (typeof raw !== 'string' || !raw.startsWith('=')) return raw;
      activeRefs.add(key);
      const result = evaluateFormula(raw, depth + 1);
      activeRefs.delete(key);
      return result;
    };

    const evaluateRange = range => {
      if (!range) return null;
      const values = [];
      for (let row = range.rowStart; row <= range.rowEnd; row++) {
        for (let column = range.columnStart; column <= range.columnEnd; column++) values.push(evaluateCell(row, column));
      }
      return values;
    };

    const evaluateAtom = argument => {
      const value = String(argument ?? '').trim();
      if (!value) return '';
      if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) return value.slice(1, -1).replace(/""/g, '"');
      if (ERROR_PATTERN.test(value)) return value;
      if (/^(VRAI|TRUE)$/i.test(value)) return true;
      if (/^(FAUX|FALSE)$/i.test(value)) return false;
      const range = parseRangeAddress(value);
      if (range) return evaluateRange(range);
      if (/^\$?[A-Z]{1,3}\$?\d{1,5}:\$?[A-Z]{1,3}\$?\d{1,5}$/i.test(value)) return '#REF!';
      const cell = parseCellAddress(value);
      if (cell) return evaluateCell(cell.row, cell.column);
      if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:E[+-]?\d+)?$/i.test(value)) return Number(value);
      if (/^[A-Z0-9_.]+\s*\(/i.test(value) || Object.keys(ALIASES).some(name => new RegExp(`(?:^|[^A-Z0-9_.])${name}\\s*\\(`, 'i').test(value))) return evaluateFormula(`=${value}`, depth + 1);
      return baseEvaluatorV20(`=${value}`, grid, baseEvaluatorV19, baseEvaluatorV15, { activeRefs });
    };

    const evaluateFinancialCall = call => {
      const name = ALIASES[call.name];
      if (!name) return null;
      return evaluateFinance(name, call.args.map(evaluateAtom));
    };

    const topLevelCall = parseCall(body);
    if (topLevelCall && ALIASES[topLevelCall.name]) return evaluateFinancialCall(topLevelCall);

    let output = '', index = 0, quoted = false, changed = false;
    while (index < body.length) {
      const character = body[index];
      if (character === '"') {
        output += character;
        if (quoted && body[index + 1] === '"') { output += '"'; index += 2; continue; }
        quoted = !quoted;
        index++;
        continue;
      }
      if (!quoted && (/[A-Za-z_]/.test(character) || character === '$')) {
        const cellMatch = body.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}/i);
        if (cellMatch) {
          const cellToken = cellMatch[0], afterCell = body[index + cellToken.length] || '', beforeCell = body[index - 1] || '';
          const cell = parseCellAddress(cellToken);
          if (cell && afterCell !== ':' && beforeCell !== ':') {
            const raw = grid?.[cell.row]?.[cell.column];
            const aliasesPattern = new RegExp(`(?:^|[^A-Z0-9_.])(?:${Object.keys(ALIASES).join('|')})\\s*\\(`, 'i');
            const plainFormula = typeof raw === 'string' && raw.startsWith('=') ? raw.replace(/"(?:[^"]|"")*"/g, '""') : '';
            if (plainFormula && aliasesPattern.test(plainFormula)) {
              const result = evaluateCell(cell.row, cell.column);
              if (isError(result)) return result;
              if (typeof result === 'number' && Number.isFinite(result)) output += Object.is(result, -0) ? '0' : String(result);
              else if (typeof result === 'boolean') output += result ? 'TRUE' : 'FALSE';
              else if (typeof result === 'string') output += `"${result.replace(/"/g, '""')}"`;
              else return '#VALUE!';
              changed = true;
              index += cellToken.length;
              continue;
            }
          }
        }
        const tokenMatch = body.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
        if (tokenMatch) {
          const token = tokenMatch[0];
          let opening = index + token.length;
          while (/\s/.test(body[opening] || '')) opening++;
          const alias = ALIASES[token.toLocaleUpperCase('fr-FR')];
          if (alias && body[opening] === '(') {
            const closing = findCallEnd(body, opening);
            if (closing < 0) return '#FORMULE!';
            const parsed = parseCall(body.slice(index, closing + 1));
            if (!parsed) return '#FORMULE!';
            const result = evaluateFinancialCall(parsed);
            if (isError(result)) return result;
            if (typeof result !== 'number' || !Number.isFinite(result)) return '#NOMBRE!';
            output += Object.is(result, -0) ? '0' : String(result);
            changed = true;
            index = closing + 1;
            continue;
          }
          output += token;
          index += token.length;
          continue;
        }
      }
      output += character;
      index++;
    }
    if (changed) return baseEvaluatorV20(`=${output}`, grid, baseEvaluatorV19, baseEvaluatorV15, { activeRefs });
    return baseEvaluatorV20(`=${body}`, grid, baseEvaluatorV19, baseEvaluatorV15, { activeRefs });
  };

  return evaluateFormula(source);
}

export function jacopoFormulaToExcelV21(formula, baseFormatterV20) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = typeof baseFormatterV20 === 'function' ? baseFormatterV20(formula) : formula;
  let output = '', index = 0, quoted = false;
  while (index < base.length) {
    const character = base[index];
    if (character === '"') {
      output += character;
      if (quoted && base[index + 1] === '"') { output += '"'; index += 2; continue; }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_]/.test(character)) {
      const match = base.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
      if (match) {
        const token = match[0], key = token.toLocaleUpperCase('en-US');
        let look = index + token.length;
        while (/\s/.test(base[look] || '')) look++;
        output += EXCEL_ALIASES[key] && base[look] === '(' ? EXCEL_ALIASES[key] : token;
        index += token.length;
        continue;
      }
    }
    output += character;
    index++;
  }
  return output;
}
