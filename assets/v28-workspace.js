/* Jacopo OS Portal V28 — recherche moderne du Tableur. */
import {
  JACOPO_V27_FORMULA_GUIDE,
  evaluateJacopoFormulaV27,
  jacopoFormulaToExcelV27
} from './v27-workspace.js?v=32.0';

export const JACOPO_V28_VERSION = '28.0.0';
export const JACOPO_V28_CACHE = 'jacopo-os-v28-shell';
export const V28_MAX_RANGE_CELLS = 250000;
export const V28_MAX_RESOLVED_CELLS = 250000;
export const V28_MAX_FORMULA_DEPTH = 64;

export const JACOPO_V28_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V27_FORMULA_GUIDE,
  {
    name: 'RECHERCHEX',
    excel: 'XLOOKUP',
    syntax: '=RECHERCHEX(valeur_cherchée;tableau_recherche;tableau_retour;[si_non_trouvé];[mode_correspondance];[mode_recherche])',
    category: 'Recherche moderne',
    description: 'Recherche une valeur dans une plage d’une seule ligne ou colonne et renvoie la valeur correspondante depuis une plage de même longueur. Gère les correspondances exactes, approximatives, les jokers et la recherche inversée.',
    example: '=RECHERCHEX(E2;A2:A20;C2:C20;"Introuvable";0;1)'
  }
]);

const ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const ADDRESS_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;
const ALIASES = Object.freeze({ RECHERCHEX: 'XLOOKUP', XLOOKUP: 'XLOOKUP' });

function isErrorV28(value) {
  return typeof value === 'string' && ERROR_PATTERN.test(value);
}
function isBlankV28(value) {
  return value === '' || value === null || typeof value === 'undefined';
}
function finiteNumberV28(value) {
  return typeof value === 'number' && Number.isFinite(value);
}
function numericValueV28(value) {
  if (finiteNumberV28(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}
function columnNumberV28(label) {
  let value = 0;
  for (const character of label.toUpperCase()) value = value * 26 + character.charCodeAt(0) - 64;
  return value;
}
function parseCellV28(address) {
  const match = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i.exec(String(address || '').trim());
  if (!match) return null;
  const row = Number(match[2]), column = columnNumberV28(match[1]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function parseRangeV28(address) {
  const text = String(address || '').trim();
  if (!RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const first = parseCellV28(parts[0]), last = parseCellV28(parts[1] || parts[0]);
  if (!first || !last) return null;
  const rowStart = Math.min(first.row, last.row), rowEnd = Math.max(first.row, last.row);
  const columnStart = Math.min(first.column, last.column), columnEnd = Math.max(first.column, last.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1;
  const cells = rows * columns;
  if (cells > V28_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells };
}
function splitArgumentsV28(source) {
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
function findCallEndV28(source, openingIndex) {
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
function findV28Call(source, start) {
  if (start > 0 && /[A-Za-z0-9_.]/.test(source[start - 1])) return null;
  const match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(source.slice(start));
  if (!match) return null;
  const token = match[0], canonical = ALIASES[token.toUpperCase()];
  if (!canonical) return null;
  let opening = start + token.length;
  while (/\s/.test(source[opening] || '')) opening++;
  return source[opening] === '(' ? { canonical, opening, endName: start + token.length } : null;
}
function wildcardRegexV28(pattern) {
  let body = '^';
  for (let index = 0; index < pattern.length; index++) {
    const character = pattern[index];
    if (character === '~' && index + 1 < pattern.length && '*?~'.includes(pattern[index + 1])) {
      const escaped = pattern[++index];
      body += escaped.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    } else if (character === '*') body += '.*';
    else if (character === '?') body += '.';
    else body += character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`${body}$`, 'i');
}
function compareValuesV28(left, right) {
  if (isBlankV28(left) && isBlankV28(right)) return 0;
  const leftNumeric = numericValueV28(left), rightNumeric = numericValueV28(right);
  if (leftNumeric !== null && rightNumeric !== null) return leftNumeric === rightNumeric ? 0 : leftNumeric < rightNumeric ? -1 : 1;
  if (typeof left === 'boolean' || typeof right === 'boolean') {
    if (typeof left !== 'boolean' || typeof right !== 'boolean') return null;
    return left === right ? 0 : left ? 1 : -1;
  }
  const a = String(left ?? '').toLocaleLowerCase('fr-FR');
  const b = String(right ?? '').toLocaleLowerCase('fr-FR');
  return a === b ? 0 : a < b ? -1 : 1;
}
function literalV28(value) {
  if (isErrorV28(value)) return { error: value };
  if (finiteNumberV28(value)) return { literal: Object.is(value, -0) ? '0' : String(value) };
  if (typeof value === 'boolean') return { literal: value ? 'TRUE' : 'FALSE' };
  if (typeof value === 'string') return { literal: `"${value.replace(/"/g, '""')}"` };
  if (isBlankV28(value)) return { literal: '""' };
  return { error: '#VALUE!' };
}
function parseVectorV28(address, grid) {
  const range = parseRangeV28(address);
  if (range?.error) return range.error;
  if (!range) return RANGE_PATTERN.test(String(address || '').trim()) ? '#REF!' : '#VALUE!';
  if (range.rows !== 1 && range.columns !== 1) return '#VALUE!';
  const cells = [];
  if (range.rows === 1) {
    for (let column = range.columnStart; column <= range.columnEnd; column++) {
      cells.push(grid?.[range.rowStart]?.[column] ?? '');
    }
  } else {
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      cells.push(grid?.[row]?.[range.columnStart] ?? '');
    }
  }
  return { range, cells };
}
function evaluateXlookupV28(args, context) {
  if (args.length < 3 || args.length > 6) return '#N/A';
  const lookupValue = context.evaluateScalar(args[0]);
  if (isErrorV28(lookupValue)) return lookupValue;
  const lookupVector = parseVectorV28(args[1], context.grid);
  if (typeof lookupVector === 'string') return lookupVector;
  const returnVector = parseVectorV28(args[2], context.grid);
  if (typeof returnVector === 'string') return returnVector;
  if (lookupVector.cells.length !== returnVector.cells.length) return '#VALUE!';

  const fallbackPresent = args.length >= 4;
  const fallbackExpression = args[3] ?? '';

  let matchMode = 0;
  if (args.length >= 5 && args[4] !== '') {
    const parsed = numericValueV28(context.evaluateScalar(args[4]));
    if (parsed === null || !Number.isInteger(parsed) || ![-1, 0, 1, 2].includes(parsed)) return '#VALUE!';
    matchMode = parsed;
  }
  let searchMode = 1;
  if (args.length >= 6 && args[5] !== '') {
    const parsed = numericValueV28(context.evaluateScalar(args[5]));
    if (parsed === null || !Number.isInteger(parsed) || ![-1, 1].includes(parsed)) return '#VALUE!';
    searchMode = parsed;
  }

  let wildcard = null;
  if (matchMode === 2) {
    if (typeof lookupValue !== 'string') return '#VALUE!';
    wildcard = wildcardRegexV28(lookupValue);
  }

  const values = lookupVector.cells;
  let selected = -1;
  let bestValue = null;
  const start = searchMode === 1 ? 0 : values.length - 1;
  const end = searchMode === 1 ? values.length : -1;
  const step = searchMode === 1 ? 1 : -1;

  for (let index = start; index !== end; index += step) {
    const candidate = values[index];
    if (isErrorV28(candidate)) return candidate;

    let comparison;
    if (matchMode === 2) {
      comparison = typeof candidate === 'string' && wildcard.test(candidate) ? 0 : 1;
    } else {
      comparison = compareValuesV28(candidate, lookupValue);
    }
    if (comparison === null) continue;
    if (comparison === 0) {
      selected = index;
      break;
    }
    if (matchMode === 0) continue;

    const eligible = matchMode === -1 ? comparison < 0 : comparison > 0;
    if (!eligible) continue;
    if (bestValue === null) {
      bestValue = candidate;
      selected = index;
      continue;
    }
    const bestComparison = compareValuesV28(candidate, bestValue);
    if (bestComparison === null) continue;
    const improves = matchMode === -1 ? bestComparison > 0 : bestComparison < 0;
    if (improves) {
      bestValue = candidate;
      selected = index;
    }
  }

  if (selected < 0) {
    if (!fallbackPresent) return '#N/A';
    return context.evaluateScalar(fallbackExpression);
  }
  const result = returnVector.cells[selected];
  return isErrorV28(result) ? result : result;
}

function maskQuotedV28(source) {
  let output = '', quoted = false;
  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        output += '  ';
        index++;
        continue;
      }
      quoted = !quoted;
      output += ' ';
      continue;
    }
    output += quoted ? ' ' : character;
  }
  return output;
}
function extractReferencesV28(formula) {
  const masked = maskQuotedV28(String(formula || ''));
  const pattern = /(?<![A-Z0-9_.])\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?(?![A-Z0-9_.(])/gi;
  const references = [];
  const seen = new Set();
  let total = 0;
  for (const match of masked.matchAll(pattern)) {
    const address = match[0];
    const range = parseRangeV28(address);
    if (range?.error) return { error: range.error };
    if (!range) return { error: RANGE_PATTERN.test(address) ? '#REF!' : '#REF!' };
    const cells = [];
    if (range.rows === 1) {
      for (let column = range.columnStart; column <= range.columnEnd; column++) cells.push([range.rowStart, column]);
    } else {
      for (let row = range.rowStart; row <= range.rowEnd; row++) {
        for (let column = range.columnStart; column <= range.columnEnd; column++) cells.push([row, column]);
      }
    }
    for (const [row, column] of cells) {
      const key = `${row}:${column}`;
      if (seen.has(key)) continue;
      seen.add(key);
      total++;
      if (total > V28_MAX_RESOLVED_CELLS) return { error: '#NOMBRE!' };
    }
    references.push({ range, cells });
  }
  return { references, total };
}
function prepareGridV28(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options) {
  if (!Array.isArray(grid)) return { grid: [] };
  const working = grid.map(row => Array.isArray(row) ? row.slice() : []);
  const active = new Set(options.activeRefs instanceof Set ? options.activeRefs : []);
  const resolved = new Set();
  const visited = new Set();

  const resolveCell = (row, column, depth = 0) => {
    if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
    const key = `${row}:${column}`;
    if (resolved.has(key)) return working[row]?.[column] ?? '';
    if (!visited.has(key)) {
      visited.add(key);
      if (visited.size > V28_MAX_RESOLVED_CELLS) return '#NOMBRE!';
    }
    const raw = grid?.[row]?.[column] ?? '';
    if (typeof raw !== 'string' || !raw.startsWith('=')) {
      resolved.add(key);
      return raw;
    }
    if (active.has(key)) {
      if (!working[row]) working[row] = [];
      working[row][column] = '#CYCLE!';
      resolved.add(key);
      return '#CYCLE!';
    }
    if (depth > V28_MAX_FORMULA_DEPTH) return '#NOMBRE!';
    active.add(key);
    const dependencies = extractReferencesV28(raw);
    if (dependencies.error) {
      active.delete(key);
      working[row][column] = dependencies.error;
      resolved.add(key);
      return dependencies.error;
    }
    for (const reference of dependencies.references) {
      for (const [depRow, depColumn] of reference.cells) {
        if (depRow === row && depColumn === column) {
          working[row][column] = '#CYCLE!';
          continue;
        }
        const value = resolveCell(depRow, depColumn, depth + 1);
        if (isErrorV28(value) && value === '#NOMBRE!') {
          active.delete(key);
          working[row][column] = value;
          resolved.add(key);
          return value;
        }
      }
    }
    const value = evaluateFormulaCoreV28(raw, working, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
    active.delete(key);
    working[row][column] = value;
    resolved.add(key);
    return value;
  };

  const references = extractReferencesV28(formula);
  if (references.error) return references;
  for (const reference of references.references) {
    for (const [row, column] of reference.cells) {
      const value = resolveCell(row, column);
      if (isErrorV28(value) && value === '#NOMBRE!') return { error: value };
    }
  }
  return { grid: working };
}
function rewriteV28Calls(source, context, depth = 0) {
  if (depth > V28_MAX_FORMULA_DEPTH) return { error: '#NOMBRE!' };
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
      const call = findV28Call(source, index);
      if (call) {
        const closing = findCallEndV28(source, call.opening);
        if (closing < 0) return { error: '#FORMULE!' };
        const args = splitArgumentsV28(source.slice(call.opening + 1, closing));
        if (!args || args.length < 3 || args.length > 6) return { error: '#N/A' };
        const rewritten = [];
        for (const argument of args) {
          const nested = rewriteV28Calls(argument, context, depth + 1);
          if (nested.error) return nested;
          rewritten.push(nested.output);
        }
        const result = evaluateXlookupV28(rewritten, context);
        const literal = literalV28(result);
        if (literal.error) return { error: literal.error };
        output += literal.literal;
        index = closing + 1;
        continue;
      }
    }
    output += character;
    index++;
  }
  return { output };
}
function evaluateFormulaCoreV28(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const context = {
    grid,
    evaluateScalar(expression) {
      const text = String(expression ?? '').trim();
      if (!text) return '';
      const cell = parseCellV28(text);
      if (cell) return grid?.[cell.row]?.[cell.column] ?? '';
      const formula = text.startsWith('=') ? text : `=${text}`;
      return evaluateJacopoFormulaV27(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
    }
  };
  const rewritten = rewriteV28Calls(source.slice(1), context);
  if (rewritten.error) return rewritten.error;
  return evaluateJacopoFormulaV27(`=${rewritten.output}`, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
}

export function evaluateJacopoFormulaV28(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const depth = Number.isInteger(options.v28Depth) ? options.v28Depth : 0;
  if (depth > V28_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  const prepared = prepareGridV28(source, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
  if (prepared.error) return prepared.error;
  return evaluateFormulaCoreV28(source, prepared.grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, { ...options, v28Depth: depth + 1 });
}

export function jacopoFormulaToExcelV28(formula, baseFormatter = jacopoFormulaToExcelV27) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatter === 'function' ? baseFormatter : jacopoFormulaToExcelV27)(formula);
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
    if (!quoted && /[A-Za-z_]/.test(character) && (index === 0 || !/[A-Za-z0-9_.]/.test(base[index - 1]))) {
      const match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(base.slice(index));
      if (match) {
        const token = match[0], key = token.toUpperCase();
        let look = index + token.length;
        while (/\s/.test(base[look] || '')) look++;
        output += key === 'RECHERCHEX' && base[look] === '(' ? 'XLOOKUP' : token;
        index += token.length;
        continue;
      }
    }
    output += character;
    index++;
  }
  return output;
}
