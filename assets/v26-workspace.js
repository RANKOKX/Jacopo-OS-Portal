/* Jacopo OS Portal V26 — critères simples et sommes de produits du Tableur. */
import {
  JACOPO_V25_FORMULA_GUIDE,
  V25_MAX_RANGE_CELLS,
  evaluateJacopoFormulaV25,
  jacopoFormulaToExcelV25
} from './v25-workspace.js?v=31.0';
import { jacopoFormulaToExcelV24 } from './v24-workspace.js?v=31.0';
import { jacopoFormulaToExcelV23 } from './v23-workspace.js?v=31.0';
import { jacopoFormulaToExcelV22 } from './v22-workspace.js?v=31.0';
import { jacopoFormulaToExcelV21 } from './v21-workspace.js?v=31.0';
import { jacopoFormulaToExcelV20 } from './v20-workspace.js?v=31.0';
import { jacopoFormulaToExcelV19 } from './v19-workspace.js?v=31.0';
import { jacopoFormulaToExcelV15 } from './v15-workspace.js?v=31.0';

export const JACOPO_V26_VERSION = '26.0.0';
export const JACOPO_V26_CACHE = 'jacopo-os-v26-shell';
export const V26_MAX_RANGE_CELLS = V25_MAX_RANGE_CELLS;
export const V26_MAX_ARGUMENTS = 255;
export const V26_MAX_OPERATIONS = 2000000;

export const JACOPO_V26_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V25_FORMULA_GUIDE,
  { name: 'NB.SI', excel: 'COUNTIF', syntax: '=NB.SI(plage;critère)', category: 'Critères simples', description: 'Compte les cellules d’une plage qui respectent un critère unique.', example: '=NB.SI(A2:A8;">=10")' },
  { name: 'SOMME.SI', excel: 'SUMIF', syntax: '=SOMME.SI(plage_critères;critère;[plage_somme])', category: 'Critères simples', description: 'Additionne les valeurs associées aux cellules qui respectent un critère unique.', example: '=SOMME.SI(A2:A8;">=10";C2:C8)' },
  { name: 'MOYENNE.SI', excel: 'AVERAGEIF', syntax: '=MOYENNE.SI(plage_critères;critère;[plage_moyenne])', category: 'Critères simples', description: 'Calcule la moyenne des valeurs associées aux cellules qui respectent un critère unique.', example: '=MOYENNE.SI(A2:A8;">=10";C2:C8)' },
  { name: 'SOMMEPROD', excel: 'SUMPRODUCT', syntax: '=SOMMEPROD(matrice1;[matrice2];…)', category: 'Calcul matriciel', description: 'Multiplie les valeurs correspondantes de plusieurs plages de mêmes dimensions, puis additionne les produits. Les cellules non numériques des plages sont traitées comme zéro.', example: '=SOMMEPROD(B2:B8;C2:C8)' }
]);

const ALIASES = Object.freeze({
  'NB.SI': 'COUNTIF', COUNTIF: 'COUNTIF',
  'SOMME.SI': 'SUMIF', SUMIF: 'SUMIF',
  'MOYENNE.SI': 'AVERAGEIF', AVERAGEIF: 'AVERAGEIF',
  SOMMEPROD: 'SUMPRODUCT', SUMPRODUCT: 'SUMPRODUCT'
});
const EXCEL_NAMES = Object.freeze({
  'NB.SI': 'COUNTIF',
  'SOMME.SI': 'SUMIF',
  'MOYENNE.SI': 'AVERAGEIF',
  SOMMEPROD: 'SUMPRODUCT'
});
const ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const ADDRESS_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;

function isError(value) {
  return typeof value === 'string' && ERROR_PATTERN.test(value);
}
function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}
function isBlank(value) {
  return value === '' || value === null || typeof value === 'undefined';
}
function splitArguments(source) {
  const args = [];
  let current = '', depth = 0, quoted = false;
  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        current += '""';
        index++;
        continue;
      }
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
      if (quoted && source[index + 1] === '"') {
        index++;
        continue;
      }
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
function readCallName(source, index) {
  const match = source.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
  if (!match) return null;
  const token = match[0];
  const canonical = ALIASES[token.toLocaleUpperCase('fr-FR')];
  let opening = index + token.length;
  while (/\s/.test(source[opening] || '')) opening++;
  return canonical && source[opening] === '(' ? { canonical, token, opening } : null;
}
function parseCellAddress(address) {
  const match = ADDRESS_PATTERN.exec(String(address || '').trim());
  if (!match) return null;
  let column = 0;
  for (const letter of match[1].toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64;
  const row = Number(match[2]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function parseRangeAddress(address) {
  const text = String(address || '').trim();
  if (!RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const start = parseCellAddress(parts[0]), end = parseCellAddress(parts[1] || parts[0]);
  if (!start || !end) return null;
  const rowStart = Math.min(start.row, end.row);
  const rowEnd = Math.max(start.row, end.row);
  const columnStart = Math.min(start.column, end.column);
  const columnEnd = Math.max(start.column, end.column);
  const rows = rowEnd - rowStart + 1;
  const columns = columnEnd - columnStart + 1;
  const cells = rows * columns;
  if (cells > V26_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells, address: text };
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
function numericScalar(value) {
  if (isFiniteNumber(value)) return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}
function errorCellToLiteral(value) {
  if (isError(value)) return { error: value };
  if (isFiniteNumber(value)) return { literal: Object.is(value, -0) ? '0' : String(value) };
  if (typeof value === 'boolean') return { literal: value ? 'TRUE' : 'FALSE' };
  if (typeof value === 'string') return { literal: `"${value.replace(/"/g, '""')}"` };
  if (isBlank(value)) return { literal: '""' };
  return { error: '#VALUE!' };
}

function evaluateSumProduct(args, context) {
  if (!args.length || args.length > V26_MAX_ARGUMENTS) return '#N/A';
  const arrays = [];
  let shape = null;
  for (const argument of args) {
    const text = argument.trim();
    const range = parseRangeAddress(text);
    if (range?.error) return range.error;
    if (range) {
      if (!shape) shape = range;
      else if (range.rows !== shape.rows || range.columns !== shape.columns) return '#VALUE!';
      if (range.cells * (arrays.length + 1) > V26_MAX_OPERATIONS) return '#NOMBRE!';
      const values = [];
      for (let row = range.rowStart; row <= range.rowEnd; row++) {
        for (let column = range.columnStart; column <= range.columnEnd; column++) {
          const value = context.readCell(row, column);
          if (isError(value)) return value;
          values.push(value);
        }
      }
      arrays.push({ kind: 'range', values });
      continue;
    }
    if (RANGE_PATTERN.test(text)) return '#REF!';
    const scalar = context.evaluateScalar(text);
    if (isError(scalar)) return scalar;
    const number = numericScalar(scalar);
    if (number === null) return '#VALUE!';
    arrays.push({ kind: 'scalar', value: number });
  }
  const count = shape ? shape.cells : 1;
  if (count * arrays.length > V26_MAX_OPERATIONS) return '#NOMBRE!';
  let total = 0;
  for (let index = 0; index < count; index++) {
    let product = 1;
    for (const array of arrays) {
      const raw = array.kind === 'scalar' ? array.value : array.values[index];
      const number = isFiniteNumber(raw) ? raw : 0;
      product *= number;
      if (!Number.isFinite(product)) return '#NOMBRE!';
    }
    total += product;
    if (!Number.isFinite(total)) return '#NOMBRE!';
  }
  return total;
}

function rewriteV26Calls(source, context) {
  let output = '', index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      output += character;
      if (quoted && source[index + 1] === '"') {
        output += '"';
        index += 2;
        continue;
      }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_]/.test(character)) {
      const found = readCallName(source, index);
      if (found) {
        const closing = findCallEnd(source, found.opening);
        if (closing < 0) return { error: '#FORMULE!' };
        const rawArgs = splitArguments(source.slice(found.opening + 1, closing));
        if (!rawArgs) return { error: '#FORMULE!' };
        const args = [];
        for (const raw of rawArgs) {
          const nested = rewriteV26Calls(raw, context);
          if (nested.error) return nested;
          args.push(nested.output);
        }
        let replacement;
        if (found.canonical === 'COUNTIF') {
          if (args.length !== 2) return { error: '#N/A' };
          replacement = `NB.SI.ENS(${args.join(';')})`;
        } else if (found.canonical === 'SUMIF') {
          if (args.length < 2 || args.length > 3) return { error: '#N/A' };
          const [criteriaRange, criterion, sumRange = criteriaRange] = args;
          replacement = `SOMME.SI.ENS(${sumRange};${criteriaRange};${criterion})`;
        } else if (found.canonical === 'AVERAGEIF') {
          if (args.length < 2 || args.length > 3) return { error: '#N/A' };
          const [criteriaRange, criterion, averageRange = criteriaRange] = args;
          replacement = `MOYENNE.SI.ENS(${averageRange};${criteriaRange};${criterion})`;
        } else {
          const result = evaluateSumProduct(args, context);
          if (isError(result)) return { error: result };
          replacement = Object.is(result, -0) ? '0' : String(result);
        }
        output += replacement;
        index = closing + 1;
        continue;
      }
    }
    output += character;
    index++;
  }
  return { output };
}

function inlineFormulaCells(source, grid, readCell) {
  let output = '', index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      output += character;
      if (quoted && source[index + 1] === '"') {
        output += '"';
        index += 2;
        continue;
      }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_$]/.test(character)) {
      const match = source.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}/i);
      if (match) {
        const token = match[0];
        const before = source[index - 1] || '';
        const after = source[index + token.length] || '';
        const cell = parseCellAddress(token);
        const raw = cell ? grid?.[cell.row]?.[cell.column] : null;
        if (cell && !/[A-Za-z0-9_.:]/.test(before) && !/[A-Za-z0-9_.:]/.test(after) && typeof raw === 'string' && raw.startsWith('=')) {
          const literal = errorCellToLiteral(readCell(cell.row, cell.column));
          if (literal.error) return { error: literal.error };
          output += literal.literal;
          index += token.length;
          continue;
        }
      }
    }
    output += character;
    index++;
  }
  return { output };
}

function materializeFormulaRanges(source, grid, readCell) {
  let workingGrid = grid, index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        index += 2;
        continue;
      }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_$]/.test(character)) {
      const match = source.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}:\$?[A-Z]{1,3}\$?\d{1,5}/i);
      if (match) {
        const token = match[0];
        const before = source[index - 1] || '';
        const after = source[index + token.length] || '';
        const range = parseRangeAddress(token);
        if (range && !/[A-Za-z0-9_.:]/.test(before) && !/[A-Za-z0-9_.:]/.test(after)) {
          let copied = false;
          for (let row = range.rowStart; row <= range.rowEnd; row++) {
            for (let column = range.columnStart; column <= range.columnEnd; column++) {
              const raw = grid?.[row]?.[column];
              if (typeof raw !== 'string' || !raw.startsWith('=')) continue;
              const value = readCell(row, column);
              if (isError(value)) return { error: value };
              if (!copied) {
                workingGrid = grid.map(line => Array.isArray(line) ? line.slice() : line);
                copied = true;
              }
              workingGrid[row][column] = value;
            }
          }
        }
        index += token.length;
        continue;
      }
    }
    index++;
  }
  return { grid: workingGrid };
}

export function evaluateJacopoFormulaV26(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const activeRefs = options.activeRefs instanceof Set ? options.activeRefs : new Set();
  const depth = Number.isInteger(options.v26Depth) ? options.v26Depth : 0;
  if (depth > 64) return '#NOMBRE!';
  const nestedOptions = { ...options, activeRefs, v26Depth: depth + 1 };

  const readCell = (row, column) => {
    if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
    const raw = grid?.[row]?.[column] ?? '';
    if (typeof raw !== 'string' || !raw.startsWith('=')) return raw;
    const key = `${row}:${column}`;
    if (activeRefs.has(key)) return '#CYCLE!';
    activeRefs.add(key);
    try {
      return evaluateJacopoFormulaV26(raw, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, nestedOptions);
    } finally {
      activeRefs.delete(key);
    }
  };

  const evaluateScalar = raw => {
    const expression = String(raw ?? '').trim();
    if (!expression) return '';
    const cell = parseCellAddress(expression);
    if (cell) return readCell(cell.row, cell.column);
    const formula = expression.startsWith('=') ? expression : `=${expression}`;
    return evaluateJacopoFormulaV26(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, nestedOptions);
  };

  const context = { readCell, evaluateScalar };
  const rewritten = rewriteV26Calls(source.slice(1), context);
  if (rewritten.error) return rewritten.error;
  let formula = `=${rewritten.output}`;
  const inlined = inlineFormulaCells(formula, grid, readCell);
  if (inlined.error) return inlined.error;
  formula = inlined.output;
  const materialized = materializeFormulaRanges(formula, grid, readCell);
  if (materialized.error) return materialized.error;
  return evaluateJacopoFormulaV25(formula, materialized.grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
}

function defaultBaseFormatterV25(formula) {
  return jacopoFormulaToExcelV25(formula, value => jacopoFormulaToExcelV24(
    value,
    source => jacopoFormulaToExcelV23(source, input => jacopoFormulaToExcelV22(
      input,
      nested => jacopoFormulaToExcelV21(nested, expression => jacopoFormulaToExcelV20(
        expression,
        inner => jacopoFormulaToExcelV19(inner, jacopoFormulaToExcelV15)
      ))
    ))
  ));
}

export function jacopoFormulaToExcelV26(formula, baseFormatterV25 = defaultBaseFormatterV25) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatterV25 === 'function' ? baseFormatterV25 : defaultBaseFormatterV25)(formula);
  let output = '', index = 0, quoted = false;
  while (index < base.length) {
    const character = base[index];
    if (character === '"') {
      output += character;
      if (quoted && base[index + 1] === '"') {
        output += '"';
        index += 2;
        continue;
      }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_]/.test(character)) {
      const match = base.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
      if (match) {
        const token = match[0];
        const key = token.toLocaleUpperCase('fr-FR');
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
