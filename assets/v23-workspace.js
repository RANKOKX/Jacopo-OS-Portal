/* Jacopo OS Portal V23 — corrélation, covariance et régression linéaire du Tableur. */
import { JACOPO_V22_FORMULA_GUIDE, V22_MAX_RANGE_CELLS, evaluateJacopoFormulaV22, jacopoFormulaToExcelV22 } from './v22-workspace.js?v=31.0';

export const JACOPO_V23_VERSION = '23.0.0';
export const JACOPO_V23_CACHE = 'jacopo-os-v23-shell';
export const V23_MAX_RANGE_CELLS = V22_MAX_RANGE_CELLS;
export const V23_MAX_ARGUMENTS = 255;
export const JACOPO_V23_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V22_FORMULA_GUIDE,
  { name: 'CORREL', excel: 'CORREL', syntax: '=CORREL(y_connus;x_connus)', category: 'Régression', description: 'Calcule le coefficient de corrélation linéaire de Pearson pour deux séries appariées.', example: '=CORREL(A1:A5;B1:B5)' },
  { name: 'PEARSON', excel: 'PEARSON', syntax: '=PEARSON(y_connus;x_connus)', category: 'Régression', description: 'Alias de CORREL : mesure la corrélation linéaire entre deux séries.', example: '=PEARSON(A1:A5;B1:B5)' },
  { name: 'PENTE', excel: 'SLOPE', syntax: '=PENTE(y_connus;x_connus)', category: 'Régression', description: 'Calcule la pente de la droite de régression linéaire.', example: '=PENTE(B1:B5;A1:A5)' },
  { name: 'ORDONNEE.ORIGINE', excel: 'INTERCEPT', syntax: '=ORDONNEE.ORIGINE(y_connus;x_connus)', category: 'Régression', description: 'Calcule l’ordonnée à l’origine de la droite de régression.', example: '=ORDONNEE.ORIGINE(B1:B5;A1:A5)' },
  { name: 'RSQ', excel: 'RSQ', syntax: '=RSQ(y_connus;x_connus)', category: 'Régression', description: 'Renvoie le coefficient de détermination r² de la régression linéaire.', example: '=RSQ(B1:B5;A1:A5)' },
  { name: 'COVARIANCE.P', excel: 'COVARIANCE.P', syntax: '=COVARIANCE.P(y_connus;x_connus)', category: 'Régression', description: 'Calcule la covariance de population de deux séries appariées.', example: '=COVARIANCE.P(A1:A5;B1:B5)' },
  { name: 'COVARIANCE.S', excel: 'COVARIANCE.S', syntax: '=COVARIANCE.S(y_connus;x_connus)', category: 'Régression', description: 'Calcule la covariance d’échantillon de deux séries appariées.', example: '=COVARIANCE.S(A1:A5;B1:B5)' },
  { name: 'PREVISION.LINEAIRE', excel: 'FORECAST.LINEAR', syntax: '=PREVISION.LINEAIRE(x;y_connus;x_connus)', category: 'Régression', description: 'Prévoit une valeur y à partir de x avec la droite de régression linéaire.', example: '=PREVISION.LINEAIRE(6;B1:B5;A1:A5)' }
]);

const ALIASES = Object.freeze({
  CORREL: 'CORREL', PEARSON: 'CORREL',
  PENTE: 'SLOPE', SLOPE: 'SLOPE',
  'ORDONNEE.ORIGINE': 'INTERCEPT', INTERCEPT: 'INTERCEPT',
  RSQ: 'RSQ',
  'COVARIANCE.P': 'COVARIANCE.P', 'COVARIANCE.S': 'COVARIANCE.S',
  'PREVISION.LINEAIRE': 'FORECAST.LINEAR', 'FORECAST.LINEAR': 'FORECAST.LINEAR'
});
const EXCEL_NAMES = Object.freeze({
  PENTE: 'SLOPE', 'ORDONNEE.ORIGINE': 'INTERCEPT', 'PREVISION.LINEAIRE': 'FORECAST.LINEAR'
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
  return cells <= V23_MAX_RANGE_CELLS ? { rowStart, rowEnd, columnStart, columnEnd, cells } : null;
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

function containsRegressionCall(formula) {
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

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function pairedSeries(firstValues, secondValues) {
  if (isError(firstValues)) return firstValues;
  if (isError(secondValues)) return secondValues;
  const first = Array.isArray(firstValues) ? firstValues : [firstValues];
  const second = Array.isArray(secondValues) ? secondValues : [secondValues];
  if (first.length !== second.length) return '#N/A';
  const pairs = [];
  for (let index = 0; index < first.length; index++) {
    const a = first[index], b = second[index];
    if (isError(a)) return a;
    if (isError(b)) return b;
    if (finiteNumber(a) && finiteNumber(b)) pairs.push([a, b]);
  }
  if (!pairs.length) return '#DIV/0!';
  return pairs;
}

function regression(pairs) {
  if (isError(pairs)) return pairs;
  if (pairs.length < 2) return '#DIV/0!';
  const count = pairs.length;
  const meanX = pairs.reduce((sum, pair) => sum + pair[1], 0) / count;
  const meanY = pairs.reduce((sum, pair) => sum + pair[0], 0) / count;
  let xx = 0, yy = 0, xy = 0;
  for (const [y, x] of pairs) {
    const dx = x - meanX, dy = y - meanY;
    xx += dx * dx;
    yy += dy * dy;
    xy += dx * dy;
  }
  if (!Number.isFinite(xx) || !Number.isFinite(yy) || !Number.isFinite(xy)) return '#NOMBRE!';
  if (xx === 0) return '#DIV/0!';
  const slope = xy / xx;
  const intercept = meanY - slope * meanX;
  const correlation = yy === 0 ? NaN : xy / Math.sqrt(xx * yy);
  const result = { count, meanX, meanY, xx, yy, xy, slope, intercept, correlation };
  return Object.values(result).some(value => typeof value === 'number' && !Number.isFinite(value) && !Number.isNaN(value)) ? '#NOMBRE!' : result;
}

function evaluateRegression(name, args, resolveValues) {
  const forecast = name === 'FORECAST.LINEAR';
  if (args.length !== (forecast ? 3 : 2) || args.length > V23_MAX_ARGUMENTS) return '#N/A';
  const xValue = forecast ? resolveValues(args[0]) : null;
  if (isError(xValue)) return xValue;
  if (forecast && !finiteNumber(xValue)) return '#VALUE!';
  const firstIndex = forecast ? 1 : 0;
  const first = resolveValues(args[firstIndex]);
  const second = resolveValues(args[firstIndex + 1]);
  const pairs = pairedSeries(first, second);
  if (isError(pairs)) return pairs;
  if (name === 'COVARIANCE.P' || name === 'COVARIANCE.S') {
    if (name === 'COVARIANCE.S' && pairs.length < 2) return '#DIV/0!';
    if (name === 'COVARIANCE.P' && pairs.length === 1) return 0;
    const stats = regression(pairs);
    if (isError(stats)) return stats;
    return stats.xy / (name === 'COVARIANCE.P' ? stats.count : stats.count - 1);
  }
  const stats = regression(pairs);
  if (isError(stats)) return stats;
  let result;
  switch (name) {
    case 'CORREL':
      if (stats.count < 2 || stats.xx === 0 || stats.yy === 0) return '#DIV/0!';
      result = stats.correlation;
      break;
    case 'SLOPE': result = stats.slope; break;
    case 'INTERCEPT': result = stats.intercept; break;
    case 'RSQ':
      if (stats.count < 2 || stats.xx === 0 || stats.yy === 0) return '#DIV/0!';
      result = stats.correlation * stats.correlation;
      result = Math.max(0, Math.min(1, result));
      break;
    case 'FORECAST.LINEAR': result = stats.intercept + stats.slope * xValue; break;
    default: return '#NOM?';
  }
  return Number.isFinite(result) ? (Object.is(result, -0) ? 0 : result) : '#NOMBRE!';
}

function replaceRegressionCalls(source, evaluateCall) {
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
        if (!finiteNumber(result)) return { error: '#NOMBRE!' };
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

function inlineRegressionFormulaCells(source, grid, evaluateCell, options) {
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
    if (!quoted && /[A-Za-z_$]/.test(character)) {
      const match = source.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}/i);
      if (match) {
        const token = match[0], before = source[index - 1] || '', after = source[index + token.length] || '';
        const cell = parseCellAddress(token), raw = cell ? grid?.[cell.row]?.[cell.column] : null;
        const validBoundary = !/[A-Za-z0-9_.]/.test(before) && !/[A-Za-z0-9_]/.test(after) && after !== ':';
        if (cell && validBoundary && typeof raw === 'string' && raw.startsWith('=')) {
          const value = evaluateCell(token, options);
          if (isError(value)) return { error: value };
          if (finiteNumber(value)) output += Object.is(value, -0) ? '0' : String(value);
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

export function evaluateJacopoFormulaV23(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const adapter = (formula, innerGrid, evaluatorV19, evaluatorV15, innerOptions = {}) => {
    if (containsRegressionCall(formula)) return evaluateJacopoFormulaV23(formula, innerGrid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, innerOptions);
    return evaluateJacopoFormulaV22(formula, innerGrid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, innerOptions);
  };
  const evaluateScalar = raw => {
    const expression = String(raw ?? '').trim();
    if (!expression) return '';
    const formula = expression.startsWith('=') ? expression : `=${expression}`;
    return containsRegressionCall(formula)
      ? evaluateJacopoFormulaV23(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options)
      : evaluateJacopoFormulaV22(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
  };
  const evaluateCell = (address, innerOptions = options) => {
    const cell = parseCellAddress(address);
    if (!cell) return '#REF!';
    const activeRefs = innerOptions.activeRefs instanceof Set ? innerOptions.activeRefs : new Set();
    const key = `${cell.row}:${cell.column}`;
    if (activeRefs.has(key)) return '#CYCLE!';
    const raw = grid?.[cell.row]?.[cell.column] ?? '';
    if (typeof raw === 'string' && raw.startsWith('=')) {
      activeRefs.add(key);
      try {
        const nestedOptions = { ...innerOptions, activeRefs };
        if (containsRegressionCall(raw)) return evaluateJacopoFormulaV23(raw, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, nestedOptions);
        const inlined = inlineRegressionFormulaCells(raw, grid, evaluateCell, nestedOptions);
        if (inlined.error) return inlined.error;
        if (inlined.changed) return evaluateJacopoFormulaV22(inlined.output, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, nestedOptions);
      } finally {
        activeRefs.delete(key);
      }
    }
    return evaluateJacopoFormulaV22(`=${address}`, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, { ...innerOptions, activeRefs });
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
  const replaced = replaceRegressionCalls(source.slice(1), (name, args) => evaluateRegression(name, args, resolveValues));
  if (replaced.error) return replaced.error;
  let formula = `=${replaced.output}`;
  const inlined = inlineRegressionFormulaCells(formula, grid, evaluateCell, options);
  if (inlined.error) return inlined.error;
  if (inlined.changed) formula = inlined.output;
  return evaluateJacopoFormulaV22(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
}

export function jacopoFormulaToExcelV23(formula, baseFormatterV22) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = jacopoFormulaToExcelV22(formula, typeof baseFormatterV22 === 'function' ? baseFormatterV22 : undefined);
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
