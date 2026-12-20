/* Jacopo OS Portal V27 — agrégats conditionnels et comptage du Tableur. */
import {
  JACOPO_V26_FORMULA_GUIDE,
  V26_MAX_RANGE_CELLS,
  evaluateJacopoFormulaV26,
  jacopoFormulaToExcelV26
} from './v26-workspace.js?v=27.0';

export const JACOPO_V27_VERSION = '27.0.0';
export const JACOPO_V27_CACHE = 'jacopo-os-v27-shell';
export const V27_MAX_RANGE_CELLS = V26_MAX_RANGE_CELLS;
export const V27_MAX_ARGUMENTS = 255;
export const V27_MAX_COMPARISONS = 2000000;

export const JACOPO_V27_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V26_FORMULA_GUIDE,
  { name: 'MAX.SI.ENS', excel: 'MAXIFS', syntax: '=MAX.SI.ENS(plage_max;plage_critères1;critère1;…)', category: 'Agrégats conditionnels', description: 'Renvoie la plus grande valeur numérique de la plage lorsque toutes les conditions sont satisfaites. Renvoie 0 si aucune valeur numérique ne correspond.', example: '=MAX.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")' },
  { name: 'MIN.SI.ENS', excel: 'MINIFS', syntax: '=MIN.SI.ENS(plage_min;plage_critères1;critère1;…)', category: 'Agrégats conditionnels', description: 'Renvoie la plus petite valeur numérique de la plage lorsque toutes les conditions sont satisfaites. Renvoie 0 si aucune valeur numérique ne correspond.', example: '=MIN.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")' },
  { name: 'NBVAL', excel: 'COUNTA', syntax: '=NBVAL(valeur1;[valeur2]…)', category: 'Comptage', description: 'Compte les cellules non vides et les valeurs fournies. Une cellule contenant une formule est comptée même si elle affiche un texte vide.', example: '=NBVAL(A2:C8)' },
  { name: 'NB.VIDE', excel: 'COUNTBLANK', syntax: '=NB.VIDE(plage)', category: 'Comptage', description: 'Compte les cellules vides, y compris les formules qui renvoient un texte vide.', example: '=NB.VIDE(A2:A20)' }
]);

const ALIASES = Object.freeze({
  'MAX.SI.ENS': 'MAXIFS', MAXIFS: 'MAXIFS',
  'MIN.SI.ENS': 'MINIFS', MINIFS: 'MINIFS',
  NBVAL: 'COUNTA', COUNTA: 'COUNTA',
  'NB.VIDE': 'COUNTBLANK', COUNTBLANK: 'COUNTBLANK'
});
const EXCEL_NAMES = Object.freeze({
  'MAX.SI.ENS': 'MAXIFS',
  'MIN.SI.ENS': 'MINIFS',
  NBVAL: 'COUNTA',
  'NB.VIDE': 'COUNTBLANK'
});
const ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const ADDRESS_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;

function isErrorV27(value) {
  return typeof value === 'string' && ERROR_PATTERN.test(value);
}
function isFiniteNumberV27(value) {
  return typeof value === 'number' && Number.isFinite(value);
}
function isBlankV27(value) {
  return value === '' || value === null || typeof value === 'undefined';
}
function splitArgumentsV27(source) {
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
function findCallEndV27(source, openingIndex) {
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
function callNameV27(source, index) {
  const match = source.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
  if (!match) return null;
  const token = match[0], canonical = ALIASES[token.toLocaleUpperCase('fr-FR')];
  let opening = index + token.length;
  while (/\s/.test(source[opening] || '')) opening++;
  return canonical && source[opening] === '(' ? { canonical, token, opening } : null;
}
function parseCellV27(address) {
  const match = ADDRESS_PATTERN.exec(String(address || '').trim());
  if (!match) return null;
  let column = 0;
  for (const letter of match[1].toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64;
  const row = Number(match[2]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function parseRangeV27(address) {
  const text = String(address || '').trim();
  if (!RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const start = parseCellV27(parts[0]), end = parseCellV27(parts[1] || parts[0]);
  if (!start || !end) return null;
  const rowStart = Math.min(start.row, end.row), rowEnd = Math.max(start.row, end.row);
  const columnStart = Math.min(start.column, end.column), columnEnd = Math.max(start.column, end.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1, cells = rows * columns;
  if (cells > V27_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells, address: text };
}
function wildcardMatcherV27(pattern) {
  let source = '^';
  for (let index = 0; index < pattern.length; index++) {
    const character = pattern[index];
    if (character === '~' && index + 1 < pattern.length && '*?~'.includes(pattern[index + 1])) {
      source += pattern[++index].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    } else if (character === '*') source += '.*';
    else if (character === '?') source += '.';
    else source += character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`${source}$`, 'i');
}
function numericCoercionV27(value) {
  if (isFiniteNumberV27(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}
function parseCriterionV27(value) {
  if (isErrorV27(value)) return value;
  if (typeof value === 'number' || typeof value === 'boolean') return { operator: '=', operand: value, wildcard: null };
  const text = String(value ?? '');
  if (text.length > 512) return '#VALUE!';
  const match = /^(<=|>=|<>|=|<|>)([\s\S]*)$/.exec(text);
  const operator = match ? match[1] : '=';
  const operandText = match ? match[2] : text;
  const wildcard = operator === '=' || operator === '<>' ? /[*?~]/.test(operandText) : false;
  return { operator, operand: operandText, wildcard: wildcard ? wildcardMatcherV27(operandText) : null };
}
function compareCriterionV27(actual, criterion) {
  if (isBlankV27(actual)) return criterion.operator === '=' ? isBlankV27(criterion.operand) : criterion.operator === '<>' ? !isBlankV27(criterion.operand) : false;
  if (criterion.operand === '' && criterion.operator === '<>') return true;
  if (criterion.wildcard) {
    const matches = typeof actual === 'string' && !isBlankV27(actual) && criterion.wildcard.test(actual);
    return criterion.operator === '<>' ? !matches : matches;
  }
  let left = actual, right = criterion.operand;
  if (typeof right === 'string') {
    const numericRight = numericCoercionV27(right.trim());
    if (numericRight !== null && numericCoercionV27(left) !== null) {
      left = numericCoercionV27(left);
      right = numericRight;
    } else if (/^(TRUE|FALSE)$/i.test(right) && typeof left === 'boolean') {
      right = right.toUpperCase() === 'TRUE';
    } else if (typeof left === 'string') {
      left = left.toLocaleLowerCase('fr-FR');
      right = right.toLocaleLowerCase('fr-FR');
    }
  } else if (typeof right === 'number' && typeof left === 'string' && numericCoercionV27(left) !== null) {
    left = numericCoercionV27(left);
  }
  let comparison = 0;
  if (typeof left === 'number' && typeof right === 'number') comparison = left === right ? 0 : left < right ? -1 : 1;
  else if (typeof left === 'boolean' && typeof right === 'boolean') comparison = left === right ? 0 : left ? 1 : -1;
  else {
    const a = String(left).toLocaleLowerCase('fr-FR'), b = String(right).toLocaleLowerCase('fr-FR');
    comparison = a === b ? 0 : a < b ? -1 : 1;
  }
  switch (criterion.operator) {
    case '=': return comparison === 0;
    case '<>': return comparison !== 0;
    case '>': return comparison > 0;
    case '<': return comparison < 0;
    case '>=': return comparison >= 0;
    case '<=': return comparison <= 0;
    default: return false;
  }
}
function formulaToLiteralV27(value) {
  if (isErrorV27(value)) return { error: value };
  if (isFiniteNumberV27(value)) return { literal: Object.is(value, -0) ? '0' : String(value) };
  if (typeof value === 'boolean') return { literal: value ? 'TRUE' : 'FALSE' };
  if (typeof value === 'string') return { literal: `"${value.replace(/"/g, '""')}"` };
  if (isBlankV27(value)) return { literal: '""' };
  return { error: '#VALUE!' };
}

function evaluateConditionalExtremumV27(name, args, context) {
  if (args.length < 3 || args.length % 2 !== 1 || args.length > V27_MAX_ARGUMENTS) return '#N/A';
  const target = parseRangeV27(args[0]);
  if (target?.error) return target.error;
  if (!target) return RANGE_PATTERN.test(String(args[0] || '').trim()) ? '#REF!' : '#VALUE!';
  const criteria = [];
  for (let index = 1; index < args.length; index += 2) {
    const range = parseRangeV27(args[index]);
    if (range?.error) return range.error;
    if (!range) return RANGE_PATTERN.test(String(args[index] || '').trim()) ? '#REF!' : '#VALUE!';
    if (range.rows !== target.rows || range.columns !== target.columns) return '#VALUE!';
    const value = context.evaluateScalar(args[index + 1]);
    if (isErrorV27(value)) return value;
    const criterion = parseCriterionV27(value);
    if (isErrorV27(criterion)) return criterion;
    criteria.push({ range, criterion });
  }
  const comparisons = target.cells * criteria.length;
  if (comparisons > V27_MAX_COMPARISONS) return '#NOMBRE!';
  const targetValues = context.readRange(target, false);
  if (isErrorV27(targetValues)) return targetValues;
  const criteriaValues = [];
  for (const pair of criteria) {
    const values = context.readRange(pair.range, true);
    if (isErrorV27(values)) return values;
    criteriaValues.push(values);
  }
  let found = false;
  let result = name === 'MAXIFS' ? -Infinity : Infinity;
  for (let index = 0; index < targetValues.length; index++) {
    let matches = true;
    for (let criteriaIndex = 0; criteriaIndex < criteria.length; criteriaIndex++) {
      if (!compareCriterionV27(criteriaValues[criteriaIndex][index], criteria[criteriaIndex].criterion)) {
        matches = false;
        break;
      }
    }
    if (!matches) continue;
    const candidate = targetValues[index];
    if (isErrorV27(candidate)) return candidate;
    if (!isFiniteNumberV27(candidate)) continue;
    found = true;
    result = name === 'MAXIFS' ? Math.max(result, candidate) : Math.min(result, candidate);
  }
  return found ? result : 0;
}

function evaluateCountAV27(args, context) {
  if (!args.length || args.length > V27_MAX_ARGUMENTS) return '#N/A';
  let count = 0;
  for (const argument of args) {
    const text = argument.trim();
    const range = parseRangeV27(text);
    if (range?.error) return range.error;
    if (range) {
      if (range.cells + count > V27_MAX_RANGE_CELLS) return '#NOMBRE!';
      for (let row = range.rowStart; row <= range.rowEnd; row++) {
        for (let column = range.columnStart; column <= range.columnEnd; column++) {
          const raw = context.rawCell(row, column);
          if (!isBlankV27(raw)) count++;
        }
      }
      continue;
    }
    if (RANGE_PATTERN.test(text)) return '#REF!';
    const cell = parseCellV27(text);
    if (cell) {
      if (!isBlankV27(context.rawCell(cell.row, cell.column))) count++;
      continue;
    }
    // Une expression ou une constante fournie comme argument compte comme une valeur,
    // y compris un texte vide littéral, conformément au comportement de COUNTA.
    const value = context.evaluateScalar(text);
    if (isErrorV27(value) || !isBlankV27(value) || text !== '') count++;
  }
  return count;
}
function evaluateCountBlankV27(args, context) {
  if (args.length !== 1) return '#N/A';
  const range = parseRangeV27(args[0]);
  if (range?.error) return range.error;
  if (!range) return RANGE_PATTERN.test(args[0].trim()) ? '#REF!' : '#VALUE!';
  let count = 0;
  for (let row = range.rowStart; row <= range.rowEnd; row++) {
    for (let column = range.columnStart; column <= range.columnEnd; column++) {
      const raw = context.rawCell(row, column);
      if (isBlankV27(raw)) { count++; continue; }
      if (typeof raw === 'string' && raw.startsWith('=')) {
        const value = context.readCell(row, column);
        if (isErrorV27(value)) continue;
        if (isBlankV27(value)) count++;
      }
    }
  }
  return count;
}
function rewriteV27Calls(source, context, depth = 0) {
  if (depth > 64) return { error: '#NOMBRE!' };
  let output = '', index = 0, quoted = false;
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
      const found = callNameV27(source, index);
      if (found) {
        const closing = findCallEndV27(source, found.opening);
        if (closing < 0) return { error: '#FORMULE!' };
        const args = splitArgumentsV27(source.slice(found.opening + 1, closing));
        if (!args) return { error: '#FORMULE!' };
        const rewrittenArgs = [];
        for (const argument of args) {
          const nested = rewriteV27Calls(argument, context, depth + 1);
          if (nested.error) return nested;
          rewrittenArgs.push(nested.output);
        }
        let result;
        if (found.canonical === 'MAXIFS' || found.canonical === 'MINIFS') {
          result = evaluateConditionalExtremumV27(found.canonical, rewrittenArgs, context);
        } else if (found.canonical === 'COUNTA') {
          result = evaluateCountAV27(rewrittenArgs, context);
        } else {
          result = evaluateCountBlankV27(rewrittenArgs, context);
        }
        if (isErrorV27(result)) return { error: result };
        if (!isFiniteNumberV27(result)) return { error: '#NOMBRE!' };
        output += Object.is(result, -0) ? '0' : String(result);
        index = closing + 1;
        continue;
      }
    }
    output += character;
    index++;
  }
  return { output };
}


function errorCellToLiteralV27(value) {
  if (isErrorV27(value)) return { error: value };
  if (isFiniteNumberV27(value)) return { literal: Object.is(value, -0) ? '0' : String(value) };
  if (typeof value === 'boolean') return { literal: value ? 'TRUE' : 'FALSE' };
  if (typeof value === 'string') return { literal: `"${value.replace(/"/g, '""')}"` };
  if (isBlankV27(value)) return { literal: '""' };
  return { error: '#VALUE!' };
}
function inlineFormulaCellsV27(source, grid, readCell) {
  let output = '', index = 0, quoted = false;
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
        const cell = parseCellV27(token);
        const raw = cell ? grid?.[cell.row]?.[cell.column] : null;
        if (cell && !/[A-Za-z0-9_.:]/.test(before) && !/[A-Za-z0-9_.:]/.test(after) && typeof raw === 'string' && raw.startsWith('=')) {
          const literal = errorCellToLiteralV27(readCell(cell.row, cell.column));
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
function materializeFormulaRangesV27(source, grid, readCell) {
  let workingGrid = grid, index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') { index += 2; continue; }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted && /[A-Za-z_$]/.test(character)) {
      const match = source.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}:\$?[A-Z]{1,3}\$?\d{1,5}/i);
      if (match) {
        const token = match[0], before = source[index - 1] || '', after = source[index + token.length] || '';
        const range = parseRangeV27(token);
        if (range && !range.error && !/[A-Za-z0-9_.:]/.test(before) && !/[A-Za-z0-9_.:]/.test(after)) {
          for (let row = range.rowStart; row <= range.rowEnd; row++) {
            for (let column = range.columnStart; column <= range.columnEnd; column++) {
              const raw = grid?.[row]?.[column];
              if (typeof raw !== 'string' || !raw.startsWith('=')) continue;
              const value = readCell(row, column);
              if (isErrorV27(value)) return { error: value };
              if (workingGrid === grid) workingGrid = grid.map(line => Array.isArray(line) ? line.slice() : line);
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

export function evaluateJacopoFormulaV27(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const activeRefs = options.activeRefs instanceof Set ? options.activeRefs : new Set();
  const depth = Number.isInteger(options.v27Depth) ? options.v27Depth : 0;
  if (depth > 64) return '#NOMBRE!';
  const nestedOptions = { ...options, activeRefs, v27Depth: depth + 1 };

  const readCell = (row, column) => {
    if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
    const raw = grid?.[row]?.[column] ?? '';
    if (typeof raw !== 'string' || !raw.startsWith('=')) return raw;
    const key = `${row}:${column}`;
    if (activeRefs.has(key)) return '#CYCLE!';
    activeRefs.add(key);
    try {
      return evaluateJacopoFormulaV27(raw, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, nestedOptions);
    } finally {
      activeRefs.delete(key);
    }
  };
  const readRange = (range, propagateAllErrors) => {
    const values = [];
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      for (let column = range.columnStart; column <= range.columnEnd; column++) {
        const value = readCell(row, column);
        if (propagateAllErrors && isErrorV27(value)) return value;
        values.push(value);
      }
    }
    return values;
  };
  const evaluateScalar = raw => {
    const expression = String(raw ?? '').trim();
    if (!expression) return '';
    const cell = parseCellV27(expression);
    if (cell) return readCell(cell.row, cell.column);
    const formula = expression.startsWith('=') ? expression : `=${expression}`;
    return evaluateJacopoFormulaV27(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, nestedOptions);
  };
  const context = {
    readRange,
    evaluateScalar,
    readCell,
    rawCell: (row, column) => grid?.[row]?.[column] ?? ''
  };
  const rewritten = rewriteV27Calls(source.slice(1), context);
  if (rewritten.error) return rewritten.error;
  let formula = `=${rewritten.output}`;
  const inlined = inlineFormulaCellsV27(formula, grid, readCell);
  if (inlined.error) return inlined.error;
  formula = inlined.output;
  const materialized = materializeFormulaRangesV27(formula, grid, readCell);
  if (materialized.error) return materialized.error;
  return evaluateJacopoFormulaV26(formula, materialized.grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
}

function defaultBaseFormatterV27(formula) {
  return jacopoFormulaToExcelV26(formula);
}
export function jacopoFormulaToExcelV27(formula, baseFormatter = defaultBaseFormatterV27) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatter === 'function' ? baseFormatter : defaultBaseFormatterV27)(formula);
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
