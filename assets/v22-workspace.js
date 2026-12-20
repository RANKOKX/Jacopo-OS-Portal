/* Jacopo OS Portal V22 — statistiques avancées du Tableur. */
import { evaluateJacopoFormulaV21, jacopoFormulaToExcelV21, JACOPO_V21_FORMULA_GUIDE, V21_MAX_RANGE_CELLS } from './v21-workspace.js?v=22.0';

export const JACOPO_V22_VERSION = '22.0.0';
export const JACOPO_V22_CACHE = 'jacopo-os-v22-shell';
export const V22_MAX_RANGE_CELLS = V21_MAX_RANGE_CELLS;
export const V22_MAX_ARGUMENTS = 255;
export const JACOPO_V22_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V21_FORMULA_GUIDE,
  { name: 'ECARTYPE.P', excel: 'STDEV.P', syntax: '=ECARTYPE.P(nombre1;[nombre2];...)', category: 'Statistiques', description: 'Calcule l’écart-type de population à partir des valeurs numériques.', example: '=ECARTYPE.P(A1:A5)' },
  { name: 'ECARTYPE.STANDARD', excel: 'STDEV.S', syntax: '=ECARTYPE.STANDARD(nombre1;[nombre2];...)', category: 'Statistiques', description: 'Calcule l’écart-type d’un échantillon avec le dénominateur n−1.', example: '=ECARTYPE.STANDARD(A1:A5)' },
  { name: 'VAR.P', excel: 'VAR.P', syntax: '=VAR.P(nombre1;[nombre2];...)', category: 'Statistiques', description: 'Calcule la variance d’une population.', example: '=VAR.P(A1:A5)' },
  { name: 'VAR.S', excel: 'VAR.S', syntax: '=VAR.S(nombre1;[nombre2];...)', category: 'Statistiques', description: 'Calcule la variance d’un échantillon.', example: '=VAR.S(A1:A5)' },
  { name: 'QUARTILE.INCLURE', excel: 'QUARTILE.INC', syntax: '=QUARTILE.INCLURE(plage;quart)', category: 'Statistiques', description: 'Renvoie le quartile inclusif 0, 1, 2, 3 ou 4 d’une série.', example: '=QUARTILE.INCLURE(A1:A5;3)' },
  { name: 'CENTILE.INCLURE', excel: 'PERCENTILE.INC', syntax: '=CENTILE.INCLURE(plage;k)', category: 'Statistiques', description: 'Renvoie le centile inclusif pour k compris entre 0 et 1.', example: '=CENTILE.INCLURE(A1:A5;0.4)' },
  { name: 'MODE.SIMPLE', excel: 'MODE.SNGL', syntax: '=MODE.SIMPLE(nombre1;[nombre2];...)', category: 'Statistiques', description: 'Renvoie la valeur numérique la plus fréquente ; en cas d’égalité, la première rencontrée.', example: '=MODE.SIMPLE(A1:A5)' },
  { name: 'MOYENNE.GEOMETRIQUE', excel: 'GEOMEAN', syntax: '=MOYENNE.GEOMETRIQUE(nombre1;[nombre2];...)', category: 'Statistiques', description: 'Calcule la moyenne géométrique de valeurs strictement positives.', example: '=MOYENNE.GEOMETRIQUE(A1:A5)' },
  { name: 'MOYENNE.HARMONIQUE', excel: 'HARMEAN', syntax: '=MOYENNE.HARMONIQUE(nombre1;[nombre2];...)', category: 'Statistiques', description: 'Calcule la moyenne harmonique de valeurs strictement positives.', example: '=MOYENNE.HARMONIQUE(A1:A5)' }
]);

const ALIASES = Object.freeze({
  'ECARTYPE.P': 'STDEV.P', STDEVP: 'STDEV.P', 'STDEV.P': 'STDEV.P',
  'ECARTYPE.STANDARD': 'STDEV.S', 'ECARTYPE.S': 'STDEV.S', STDEV: 'STDEV.S', 'STDEV.S': 'STDEV.S',
  'VAR.P': 'VAR.P', VARP: 'VAR.P', 'VAR.S': 'VAR.S', VAR: 'VAR.S',
  'QUARTILE.INCLURE': 'QUARTILE.INC', 'QUARTILE.INC': 'QUARTILE.INC', QUARTILE: 'QUARTILE.INC',
  'CENTILE.INCLURE': 'PERCENTILE.INC', 'PERCENTILE.INC': 'PERCENTILE.INC', PERCENTILE: 'PERCENTILE.INC',
  'MODE.SIMPLE': 'MODE.SNGL', 'MODE.SNGL': 'MODE.SNGL', MODE: 'MODE.SNGL',
  'MOYENNE.GEOMETRIQUE': 'GEOMEAN', GEOMEAN: 'GEOMEAN',
  'MOYENNE.HARMONIQUE': 'HARMEAN', HARMEAN: 'HARMEAN'
});
const EXCEL_NAMES = Object.freeze({
  'ECARTYPE.P': 'STDEV.P', 'ECARTYPE.STANDARD': 'STDEV.S', 'ECARTYPE.S': 'STDEV.S',
  'VAR.P': 'VAR.P', 'VAR.S': 'VAR.S', 'QUARTILE.INCLURE': 'QUARTILE.INC',
  'CENTILE.INCLURE': 'PERCENTILE.INC', 'MODE.SIMPLE': 'MODE.SNGL',
  'MOYENNE.GEOMETRIQUE': 'GEOMEAN', 'MOYENNE.HARMONIQUE': 'HARMEAN'
});
const ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;

function isError(value) {
  return typeof value === 'string' && ERROR_PATTERN.test(value);
}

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

function callNameAt(source, index) {
  const match = source.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
  if (!match) return null;
  const token = match[0], name = token.toLocaleUpperCase('fr-FR');
  let opening = index + token.length;
  while (/\s/.test(source[opening] || '')) opening++;
  return ALIASES[name] && source[opening] === '(' ? { name: ALIASES[name], token, opening } : null;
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
  const parts = String(address || '').trim().split(':');
  if (parts.length === 1) {
    const cell = parseCellAddress(parts[0]);
    return cell ? { rowStart: cell.row, rowEnd: cell.row, columnStart: cell.column, columnEnd: cell.column, cells: 1 } : null;
  }
  if (parts.length !== 2) return null;
  const start = parseCellAddress(parts[0]), end = parseCellAddress(parts[1]);
  if (!start || !end) return null;
  const rowStart = Math.min(start.row, end.row), rowEnd = Math.max(start.row, end.row);
  const columnStart = Math.min(start.column, end.column), columnEnd = Math.max(start.column, end.column);
  const cells = (rowEnd - rowStart + 1) * (columnEnd - columnStart + 1);
  return cells <= V22_MAX_RANGE_CELLS ? { rowStart, rowEnd, columnStart, columnEnd, cells } : null;
}

function columnLabel(index) {
  let value = index + 1, label = '';
  while (value > 0) {
    const remainder = (value - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    value = Math.floor((value - 1) / 26);
  }
  return label;
}

function numericValues(values) {
  const result = [];
  for (const value of values) {
    if (isError(value)) return value;
    if (typeof value === 'number' && Number.isFinite(value)) result.push(value);
  }
  return result;
}

function percentileInclusive(sorted, k) {
  if (!sorted.length || !Number.isFinite(k) || k < 0 || k > 1) return '#NOMBRE!';
  if (sorted.length === 1) return sorted[0];
  const position = (sorted.length - 1) * k;
  const lower = Math.floor(position), upper = Math.ceil(position);
  if (lower === upper) return sorted[lower];
  const fraction = position - lower;
  return sorted[lower] + (sorted[upper] - sorted[lower]) * fraction;
}

function evaluateStatistics(name, args, resolveValues) {
  if (!args.length || args.length > V22_MAX_ARGUMENTS) return '#N/A';
  if (name === 'QUARTILE.INC' || name === 'PERCENTILE.INC') {
    if (args.length !== 2) return '#N/A';
    const sourceValues = resolveValues(args[0]);
    if (isError(sourceValues)) return sourceValues;
    const numbersForPercentile = numericValues(Array.isArray(sourceValues) ? sourceValues : [sourceValues]);
    if (isError(numbersForPercentile)) return numbersForPercentile;
    if (!numbersForPercentile.length) return '#NUM!';
    const rawK = resolveValues(args[1]);
    if (isError(rawK)) return rawK;
    const k = Number(rawK);
    if (!Number.isFinite(k)) return '#VALUE!';
    if (name === 'QUARTILE.INC' && (!Number.isInteger(k) || k < 0 || k > 4)) return '#NOMBRE!';
    return percentileInclusive(numbersForPercentile.slice().sort((a, b) => a - b), name === 'QUARTILE.INC' ? k / 4 : k);
  }
  const values = [];
  for (const argument of args) {
    const result = resolveValues(argument);
    if (isError(result)) return result;
    values.push(...(Array.isArray(result) ? result : [result]));
  }
  const numbers = numericValues(values);
  if (isError(numbers)) return numbers;
  if (!numbers.length) return '#DIV/0!';
  const mean = numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
  const squared = numbers.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  switch (name) {
    case 'STDEV.P': return Math.sqrt(squared / numbers.length);
    case 'VAR.P': return squared / numbers.length;
    case 'STDEV.S':
    case 'VAR.S': {
      if (numbers.length < 2) return '#DIV/0!';
      const variance = squared / (numbers.length - 1);
      return name === 'VAR.S' ? variance : Math.sqrt(variance);
    }
    case 'MODE.SNGL': {
      const counts = new Map();
      let best = null, bestCount = 1;
      for (const value of numbers) {
        const count = (counts.get(value) || 0) + 1;
        counts.set(value, count);
        if (count > bestCount) { best = value; bestCount = count; }
      }
      return bestCount > 1 ? best : '#N/A';
    }
    case 'GEOMEAN': {
      if (numbers.some(value => value <= 0)) return '#NOMBRE!';
      const result = Math.exp(numbers.reduce((sum, value) => sum + Math.log(value), 0) / numbers.length);
      return Number.isFinite(result) ? result : '#NOMBRE!';
    }
    case 'HARMEAN': {
      if (numbers.some(value => value <= 0)) return '#NOMBRE!';
      const reciprocalSum = numbers.reduce((sum, value) => sum + 1 / value, 0);
      const result = numbers.length / reciprocalSum;
      return Number.isFinite(result) ? result : '#NOMBRE!';
    }
    default: return '#NOM?';
  }
}

function containsStatisticsCall(formula) {
  const source = String(formula || '').replace(/^=/, '');
  let index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') { index += 2; continue; }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_]/.test(character) && callNameAt(source, index)) return true;
    index++;
  }
  return false;
}

function replaceStatisticsCalls(source, evaluateCall) {
  let output = '', index = 0, quoted = false, changed = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      output += character;
      if (quoted && source[index + 1] === '"') { output += '"'; index += 2; continue; }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_]/.test(character)) {
      const found = callNameAt(source, index);
      if (found) {
        const closing = findCallEnd(source, found.opening);
        if (closing < 0) return { error: '#FORMULE!' };
        const args = splitArguments(source.slice(found.opening + 1, closing));
        if (!args) return { error: '#FORMULE!' };
        const result = evaluateCall(found.name, args);
        if (isError(result)) return { error: result };
        if (typeof result !== 'number' || !Number.isFinite(result)) return { error: '#NOMBRE!' };
        output += Object.is(result, -0) ? '0' : String(result);
        index = closing + 1;
        changed = true;
        continue;
      }
    }
    output += character;
    index++;
  }
  return { output, changed };
}

function inlineStatisticsFormulaCells(source, grid, evaluateCell, options) {
  let output = '', index = 0, quoted = false, changed = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      output += character;
      if (quoted && source[index + 1] === '"') { output += '"'; index += 2; continue; }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && (/[A-Za-z_$]/.test(character))) {
      const match = source.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}/i);
      if (match) {
        const token = match[0], before = source[index - 1] || '', after = source[index + token.length] || '';
        const cell = parseCellAddress(token), raw = cell ? grid?.[cell.row]?.[cell.column] : null;
        const validBoundary = !/[A-Za-z0-9_.]/.test(before) && !/[A-Za-z0-9_]/.test(after) && after !== ':';
        if (cell && validBoundary && typeof raw === 'string' && raw.startsWith('=') && containsStatisticsCall(raw)) {
          const value = evaluateCell(token, options);
          if (isError(value)) return { error: value };
          if (typeof value === 'number' && Number.isFinite(value)) output += Object.is(value, -0) ? '0' : String(value);
          else if (typeof value === 'boolean') output += value ? 'TRUE' : 'FALSE';
          else if (typeof value === 'string') output += `"${value.replace(/"/g, '""')}"`;
          else return { error: '#VALUE!' };
          index += token.length;
          changed = true;
          continue;
        }
      }
    }
    output += character;
    index++;
  }
  return { output, changed };
}

export function evaluateJacopoFormulaV22(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const adapter = (formula, innerGrid, evaluatorV19, evaluatorV15, innerOptions = {}) => {
    if (containsStatisticsCall(formula)) return evaluateJacopoFormulaV22(formula, innerGrid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, innerOptions);
    return baseEvaluatorV20(formula, innerGrid, evaluatorV19 || baseEvaluatorV19, evaluatorV15 || baseEvaluatorV15, innerOptions);
  };
  const evaluateScalar = raw => {
    const expression = String(raw ?? '').trim();
    if (!expression) return '';
    return evaluateJacopoFormulaV21(expression.startsWith('=') ? expression : `=${expression}`, grid, adapter, baseEvaluatorV19, baseEvaluatorV15, options);
  };
  const evaluateCell = (address, innerOptions = options) => {
    const cell = parseCellAddress(address);
    if (!cell) return '#REF!';
    const activeRefs = innerOptions.activeRefs instanceof Set ? innerOptions.activeRefs : new Set();
    const key = `${cell.row}:${cell.column}`;
    if (activeRefs.has(key)) return '#CYCLE!';
    const raw = grid?.[cell.row]?.[cell.column] ?? '';
    if (typeof raw === 'string' && raw.startsWith('=') && containsStatisticsCall(raw)) {
      activeRefs.add(key);
      const value = evaluateJacopoFormulaV22(raw, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, { ...innerOptions, activeRefs });
      activeRefs.delete(key);
      return value;
    }
    return evaluateJacopoFormulaV21(`=${address}`, grid, adapter, baseEvaluatorV19, baseEvaluatorV15, { ...innerOptions, activeRefs });
  };
  const resolveValues = argument => {
    const range = parseRangeAddress(argument);
    if (!range && /^\$?[A-Z]{1,3}\$?\d{1,5}:\$?[A-Z]{1,3}\$?\d{1,5}$/i.test(String(argument || '').trim())) return '#REF!';
    if (!range) return evaluateScalar(argument);
    const values = [];
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      for (let column = range.columnStart; column <= range.columnEnd; column++) values.push(evaluateCell(`${columnLabel(column)}${row + 1}`, options));
    }
    return values.find(isError) || values;
  };
  const replaced = replaceStatisticsCalls(source.slice(1), (name, args) => evaluateStatistics(name, args, resolveValues));
  if (replaced.error) return replaced.error;
  let formula = `=${replaced.output}`;
  if (replaced.changed) return evaluateJacopoFormulaV21(formula, grid, adapter, baseEvaluatorV19, baseEvaluatorV15, options);
  const inlined = inlineStatisticsFormulaCells(formula, grid, evaluateCell, options);
  if (inlined.error) return inlined.error;
  if (inlined.changed) formula = inlined.output;
  return evaluateJacopoFormulaV21(formula, grid, adapter, baseEvaluatorV19, baseEvaluatorV15, options);
}

export function jacopoFormulaToExcelV22(formula, baseFormatterV21) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = jacopoFormulaToExcelV21(formula, typeof baseFormatterV21 === 'function' ? baseFormatterV21 : undefined);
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
        const token = match[0], key = token.toLocaleUpperCase('fr-FR');
        let look = index + token.length;
        while (/\s/.test(base[look] || '')) look++;
        output += EXCEL_NAMES[key] && base[look] === '(' ? EXCEL_NAMES[key] : token;
        index += token.length;
        continue;
      }
    }
    output += character;
    index++;
  }
  return output;
}
