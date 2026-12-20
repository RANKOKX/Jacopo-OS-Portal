/* Jacopo OS Portal V24 — classement, sélection et moyenne réduite du Tableur. */
import { JACOPO_V23_FORMULA_GUIDE, V23_MAX_RANGE_CELLS, evaluateJacopoFormulaV23, jacopoFormulaToExcelV23 } from './v23-workspace.js?v=27.0';

export const JACOPO_V24_VERSION = '24.0.0';
export const JACOPO_V24_CACHE = 'jacopo-os-v24-shell';
export const V24_MAX_RANGE_CELLS = V23_MAX_RANGE_CELLS;
export const V24_MAX_ARGUMENTS = 255;
export const JACOPO_V24_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V23_FORMULA_GUIDE,
  { name: 'GRANDE.VALEUR', excel: 'LARGE', syntax: '=GRANDE.VALEUR(matrice;k)', category: 'Classement', description: 'Renvoie la k-ième plus grande valeur numérique d’une plage.', example: '=GRANDE.VALEUR(A1:A6;2)' },
  { name: 'PETITE.VALEUR', excel: 'SMALL', syntax: '=PETITE.VALEUR(matrice;k)', category: 'Classement', description: 'Renvoie la k-ième plus petite valeur numérique d’une plage.', example: '=PETITE.VALEUR(A1:A6;2)' },
  { name: 'RANG.EQ', excel: 'RANK.EQ', syntax: '=RANG.EQ(nombre;référence;[ordre])', category: 'Classement', description: 'Renvoie le rang d’un nombre ; les ex æquo reçoivent le même rang. Par défaut, le classement est décroissant.', example: '=RANG.EQ(A1;A1:A6;0)' },
  { name: 'RANG.MOYEN', excel: 'RANK.AVG', syntax: '=RANG.MOYEN(nombre;référence;[ordre])', category: 'Classement', description: 'Renvoie le rang moyen des valeurs ex æquo dans une plage.', example: '=RANG.MOYEN(A1;A1:A6;0)' },
  { name: 'MOYENNE.REDUITE', excel: 'TRIMMEAN', syntax: '=MOYENNE.REDUITE(matrice;pourcentage)', category: 'Classement', description: 'Calcule une moyenne en écartant symétriquement les valeurs extrêmes selon un pourcentage.', example: '=MOYENNE.REDUITE(A1:A6;0.2)' }
]);

const ALIASES = Object.freeze({
  'GRANDE.VALEUR': 'LARGE', LARGE: 'LARGE',
  'PETITE.VALEUR': 'SMALL', SMALL: 'SMALL',
  'RANG.EQ': 'RANK.EQ', 'RANK.EQ': 'RANK.EQ', RANK: 'RANK.EQ',
  'RANG.MOYEN': 'RANK.AVG', 'RANK.AVG': 'RANK.AVG',
  'MOYENNE.REDUITE': 'TRIMMEAN', TRIMMEAN: 'TRIMMEAN'
});
const EXCEL_NAMES = Object.freeze({
  'GRANDE.VALEUR': 'LARGE', 'PETITE.VALEUR': 'SMALL',
  'RANG.EQ': 'RANK.EQ', RANK: 'RANK.EQ', 'RANG.MOYEN': 'RANK.AVG', 'MOYENNE.REDUITE': 'TRIMMEAN'
});
const ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;

function isError(value) {
  return typeof value === 'string' && ERROR_PATTERN.test(value);
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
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
  return cells <= V24_MAX_RANGE_CELLS ? { rowStart, rowEnd, columnStart, columnEnd, cells } : null;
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

function containsV24Call(formula) {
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

function numericValues(values) {
  const result = [];
  for (const value of values) {
    if (isError(value)) return value;
    if (finiteNumber(value)) result.push(value);
  }
  return result;
}

function scalarValue(value) {
  if (isError(value)) return value;
  if (Array.isArray(value)) {
    if (value.length !== 1) return '#VALUE!';
    return value[0];
  }
  return value;
}

function evaluateRanking(name, args, resolveValues, resolveScalar) {
  if (args.length > V24_MAX_ARGUMENTS) return '#N/A';
  if (name === 'LARGE' || name === 'SMALL') {
    if (args.length !== 2) return '#N/A';
    const source = resolveValues(args[0]);
    if (isError(source)) return source;
    const numbers = numericValues(Array.isArray(source) ? source : [source]);
    if (isError(numbers)) return numbers;
    if (!numbers.length) return '#NOMBRE!';
    const rawK = scalarValue(resolveScalar(args[1]));
    if (isError(rawK)) return rawK;
    if (!finiteNumber(rawK)) return '#VALUE!';
    if (!Number.isInteger(rawK) || rawK < 1 || rawK > numbers.length) return '#NOMBRE!';
    numbers.sort((a, b) => name === 'LARGE' ? b - a : a - b);
    const result = numbers[rawK - 1];
    return Object.is(result, -0) ? 0 : result;
  }
  if (name === 'RANK.EQ' || name === 'RANK.AVG') {
    if (args.length < 2 || args.length > 3) return '#N/A';
    const rawNumber = scalarValue(resolveScalar(args[0]));
    if (isError(rawNumber)) return rawNumber;
    if (!finiteNumber(rawNumber)) return '#VALUE!';
    const source = resolveValues(args[1]);
    if (isError(source)) return source;
    const numbers = numericValues(Array.isArray(source) ? source : [source]);
    if (isError(numbers)) return numbers;
    if (!numbers.length) return '#N/A';
    let order = 0;
    if (args.length === 3) {
      const rawOrder = scalarValue(resolveScalar(args[2]));
      if (isError(rawOrder)) return rawOrder;
      if (!finiteNumber(rawOrder)) return '#VALUE!';
      order = rawOrder;
    }
    const ascending = order !== 0;
    const matches = numbers.filter(value => value === rawNumber).length;
    if (!matches) return '#N/A';
    const ahead = numbers.filter(value => ascending ? value < rawNumber : value > rawNumber).length;
    const firstRank = ahead + 1;
    const result = name === 'RANK.AVG' ? firstRank + (matches - 1) / 2 : firstRank;
    return Object.is(result, -0) ? 0 : result;
  }
  if (name === 'TRIMMEAN') {
    if (args.length !== 2) return '#N/A';
    const source = resolveValues(args[0]);
    if (isError(source)) return source;
    const numbers = numericValues(Array.isArray(source) ? source : [source]);
    if (isError(numbers)) return numbers;
    if (!numbers.length) return '#NOMBRE!';
    const rawPercent = scalarValue(resolveScalar(args[1]));
    if (isError(rawPercent)) return rawPercent;
    if (!finiteNumber(rawPercent)) return '#VALUE!';
    if (rawPercent < 0 || rawPercent > 1) return '#NOMBRE!';
    const trimCount = Math.floor(numbers.length * rawPercent / 2) * 2;
    const trimEachSide = trimCount / 2;
    numbers.sort((a, b) => a - b);
    const retained = numbers.slice(trimEachSide, numbers.length - trimEachSide);
    if (!retained.length) return '#NOMBRE!';
    const result = retained.reduce((sum, value) => sum + value, 0) / retained.length;
    return Number.isFinite(result) ? result : '#NOMBRE!';
  }
  return '#NOM?';
}

function replaceV24Calls(source, evaluateCall) {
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

function inlineFormulaCells(source, grid, evaluateCell, options) {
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
        const validBoundary = !/[A-Za-z0-9_.:]/.test(before) && !/[A-Za-z0-9_.:]/.test(after);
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

export function evaluateJacopoFormulaV24(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;

  const evaluateScalar = raw => {
    const expression = String(raw ?? '').trim();
    if (!expression) return '';
    const formula = expression.startsWith('=') ? expression : `=${expression}`;
    return evaluateJacopoFormulaV24(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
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
        return evaluateJacopoFormulaV24(raw, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, { ...innerOptions, activeRefs });
      } finally {
        activeRefs.delete(key);
      }
    }
    return raw;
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
  const resolveScalar = argument => {
    const result = resolveValues(argument);
    if (isError(result)) return result;
    return scalarValue(result);
  };

  const replaced = replaceV24Calls(source.slice(1), (name, args) => evaluateRanking(name, args, resolveValues, resolveScalar));
  if (replaced.error) return replaced.error;
  let formula = `=${replaced.output}`;
  const inlined = inlineFormulaCells(formula, grid, evaluateCell, options);
  if (inlined.error) return inlined.error;
  if (inlined.changed) formula = inlined.output;
  return evaluateJacopoFormulaV23(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
}

export function jacopoFormulaToExcelV24(formula, baseFormatterV23) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = jacopoFormulaToExcelV23(formula, typeof baseFormatterV23 === 'function' ? baseFormatterV23 : undefined);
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
