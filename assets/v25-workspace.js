/* Jacopo OS Portal V25 — calculs conditionnels à critères multiples du Tableur. */
import { JACOPO_V24_FORMULA_GUIDE, V24_MAX_RANGE_CELLS, evaluateJacopoFormulaV24, jacopoFormulaToExcelV24 } from './v24-workspace.js?v=25.0';

export const JACOPO_V25_VERSION = '25.0.0';
export const JACOPO_V25_CACHE = 'jacopo-os-v25-shell';
export const V25_MAX_RANGE_CELLS = V24_MAX_RANGE_CELLS;
export const V25_MAX_ARGUMENTS = 255;
export const V25_MAX_COMPARISONS = 2000000;
export const JACOPO_V25_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V24_FORMULA_GUIDE,
  { name: 'NB.SI.ENS', excel: 'COUNTIFS', syntax: '=NB.SI.ENS(plage_critères1;critère1;[plage_critères2;critère2]…)', category: 'Critères multiples', description: 'Compte les lignes qui satisfont simultanément tous les critères appliqués à des plages de même dimensions.', example: '=NB.SI.ENS(A2:A8;">=10";B2:B8;"Validé")' },
  { name: 'SOMME.SI.ENS', excel: 'SUMIFS', syntax: '=SOMME.SI.ENS(plage_somme;plage_critères1;critère1;…)', category: 'Critères multiples', description: 'Additionne les valeurs de la plage de somme lorsque toutes les conditions associées sont satisfaites.', example: '=SOMME.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")' },
  { name: 'MOYENNE.SI.ENS', excel: 'AVERAGEIFS', syntax: '=MOYENNE.SI.ENS(plage_moyenne;plage_critères1;critère1;…)', category: 'Critères multiples', description: 'Calcule la moyenne des valeurs numériques satisfaisant simultanément tous les critères.', example: '=MOYENNE.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")' }
]);

const ALIASES = Object.freeze({
  'NB.SI.ENS': 'COUNTIFS', COUNTIFS: 'COUNTIFS',
  'SOMME.SI.ENS': 'SUMIFS', SUMIFS: 'SUMIFS',
  'MOYENNE.SI.ENS': 'AVERAGEIFS', AVERAGEIFS: 'AVERAGEIFS'
});
const EXCEL_NAMES = Object.freeze({ 'NB.SI.ENS': 'COUNTIFS', 'SOMME.SI.ENS': 'SUMIFS', 'MOYENNE.SI.ENS': 'AVERAGEIFS' });
const ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;

function isError(value) { return typeof value === 'string' && ERROR_PATTERN.test(value); }
function isFiniteNumber(value) { return typeof value === 'number' && Number.isFinite(value); }
function splitArguments(source) {
  const args = [];
  let current = '', depth = 0, quoted = false;
  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') { current += '""'; index++; continue; }
      quoted = !quoted; current += character; continue;
    }
    if (!quoted) {
      if (character === '(') depth++;
      else if (character === ')') depth--;
      else if ((character === ';' || character === ',') && depth === 0) { args.push(current.trim()); current = ''; continue; }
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
    if (character === '"') { if (quoted && source[index + 1] === '"') { index++; continue; } quoted = !quoted; continue; }
    if (!quoted) {
      if (character === '(') depth++;
      else if (character === ')') { depth--; if (depth === 0) return index; if (depth < 0) return -1; }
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
    return cell ? { rowStart: cell.row, rowEnd: cell.row, columnStart: cell.column, columnEnd: cell.column, rows: 1, columns: 1, cells: 1 } : null;
  }
  if (parts.length !== 2) return null;
  const start = parseCellAddress(parts[0]), end = parseCellAddress(parts[1]);
  if (!start || !end) return null;
  const rowStart = Math.min(start.row, end.row), rowEnd = Math.max(start.row, end.row);
  const columnStart = Math.min(start.column, end.column), columnEnd = Math.max(start.column, end.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1, cells = rows * columns;
  return cells <= V25_MAX_RANGE_CELLS ? { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells } : null;
}
function columnLabel(index) {
  let value = index + 1, label = '';
  while (value > 0) { const remainder = (value - 1) % 26; label = String.fromCharCode(65 + remainder) + label; value = Math.floor((value - 1) / 26); }
  return label;
}
function scalarValue(value) {
  if (isError(value)) return value;
  if (Array.isArray(value)) return value.length === 1 ? value[0] : '#VALUE!';
  return value;
}
function isBlank(value) { return value === '' || value === null || typeof value === 'undefined'; }
function numericCoercion(value) {
  if (isFiniteNumber(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}
function wildcardMatcher(pattern) {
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
function parseCriterion(value) {
  if (isError(value)) return value;
  if (typeof value === 'number' || typeof value === 'boolean') return { operator: '=', operand: value, wildcard: null };
  const text = String(value ?? '');
  if (text.length > 512) return '#VALUE!';
  const match = /^(<=|>=|<>|=|<|>)([\s\S]*)$/.exec(text);
  const operator = match ? match[1] : '=';
  const operandText = match ? match[2] : text;
  const wildcard = operator === '=' || operator === '<>' ? /[*?~]/.test(operandText) : false;
  return { operator, operand: operandText, wildcard: wildcard ? wildcardMatcher(operandText) : null };
}
function compareForCriterion(actual, criterion) {
  if (isBlank(actual)) return criterion.operator === '=' ? isBlank(criterion.operand) : criterion.operator === '<>' ? !isBlank(criterion.operand) : false;
  if (criterion.operand === '' && criterion.operator === '<>') return true;
  if (criterion.wildcard) {
    const matches = typeof actual === 'string' && !isBlank(actual) && criterion.wildcard.test(actual);
    return criterion.operator === '<>' ? !matches : matches;
  }
  let left = actual, right = criterion.operand;
  if (typeof right === 'string') {
    const numericRight = numericCoercion(right.trim());
    if (numericRight !== null && numericCoercion(left) !== null) { left = numericCoercion(left); right = numericRight; }
    else if (/^(TRUE|FALSE)$/i.test(right) && typeof left === 'boolean') right = right.toUpperCase() === 'TRUE';
    else if (typeof left === 'string') { left = left.toLocaleLowerCase('fr-FR'); right = right.toLocaleLowerCase('fr-FR'); }
  } else if (typeof right === 'number' && typeof left === 'string' && numericCoercion(left) !== null) left = numericCoercion(left);
  let comparison = 0;
  if (typeof left === 'number' && typeof right === 'number') comparison = left === right ? 0 : left < right ? -1 : 1;
  else if (typeof left === 'boolean' && typeof right === 'boolean') comparison = left === right ? 0 : left ? 1 : -1;
  else { const a = String(left).toLocaleLowerCase('fr-FR'), b = String(right).toLocaleLowerCase('fr-FR'); comparison = a === b ? 0 : a < b ? -1 : 1; }
  switch (criterion.operator) { case '=': return comparison === 0; case '<>': return comparison !== 0; case '>': return comparison > 0; case '<': return comparison < 0; case '>=': return comparison >= 0; case '<=': return comparison <= 0; default: return false; }
}
function evaluateMultiCriteria(name, args, readRange, materializeRange, resolveScalar) {
  if (args.length > V25_MAX_ARGUMENTS) return '#N/A';
  const isCount = name === 'COUNTIFS';
  const hasSumRange = !isCount;
  if (isCount ? args.length < 2 || args.length % 2 !== 0 : args.length < 3 || args.length % 2 !== 1) return '#N/A';
  const sumRange = hasSumRange ? readRange(args[0]) : null;
  if (hasSumRange && (isError(sumRange) || !sumRange)) return isError(sumRange) ? sumRange : '#VALUE!';
  const firstRangeIndex = hasSumRange ? 1 : 0;
  const pairs = [];
  for (let index = firstRangeIndex; index < args.length; index += 2) {
    const range = readRange(args[index]);
    if (isError(range)) return range;
    if (!range) return '#VALUE!';
    const criterionValue = scalarValue(resolveScalar(args[index + 1]));
    if (isError(criterionValue)) return criterionValue;
    const criterion = parseCriterion(criterionValue);
    if (isError(criterion)) return criterion;
    pairs.push({ range, criterion });
  }
  const shape = sumRange || pairs[0]?.range;
  if (!shape) return '#VALUE!';
  if (sumRange && (sumRange.rows !== shape.rows || sumRange.columns !== shape.columns)) return '#VALUE!';
  for (const pair of pairs) if (pair.range.rows !== shape.rows || pair.range.columns !== shape.columns) return '#VALUE!';
  if (shape.cells * pairs.length > V25_MAX_COMPARISONS) return '#NOMBRE!';
  if (sumRange) {
    const materializedSum = materializeRange(sumRange);
    if (isError(materializedSum)) return materializedSum;
    sumRange.values = materializedSum.values;
  }
  for (const pair of pairs) {
    const materialized = materializeRange(pair.range);
    const rangeError = materialized.values.find(isError);
    if (rangeError) return rangeError;
    pair.range.values = materialized.values;
  }
  let count = 0, sum = 0, numericCount = 0;
  for (let index = 0; index < shape.values.length; index++) {
    let matches = true;
    for (const pair of pairs) {
      if (!compareForCriterion(pair.range.values[index], pair.criterion)) { matches = false; break; }
    }
    if (!matches) continue;
    count++;
    if (hasSumRange) {
      const value = sumRange.values[index];
      if (isError(value)) return value;
      if (isFiniteNumber(value)) { sum += value; numericCount++; }
    }
  }
  if (name === 'COUNTIFS') return count;
  if (!Number.isFinite(sum)) return '#NOMBRE!';
  if (name === 'SUMIFS') return sum;
  if (!numericCount) return '#DIV/0!';
  const average = sum / numericCount;
  return Number.isFinite(average) ? average : '#NOMBRE!';
}
function replaceV25Calls(source, evaluateCall) {
  let output = '', index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') { output += character; if (quoted && source[index + 1] === '"') { output += '"'; index += 2; continue; } quoted = !quoted; index++; continue; }
    if (!quoted && /[A-Za-z_]/.test(character)) {
      const found = callNameAt(source, index);
      if (found) {
        const closing = findCallEnd(source, found.opening);
        if (closing < 0) return { error: '#FORMULE!' };
        const args = splitArguments(source.slice(found.opening + 1, closing));
        if (!args) return { error: '#FORMULE!' };
        const result = evaluateCall(found.name, args);
        if (isError(result)) return { error: result };
        if (!isFiniteNumber(result)) return { error: '#NOMBRE!' };
        output += Object.is(result, -0) ? '0' : String(result);
        index = closing + 1;
        continue;
      }
    }
    output += character; index++;
  }
  return { output };
}
function materializeFormulaRanges(source, grid, evaluateCell, options) {
  let workingGrid = grid, index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') { if (quoted && source[index + 1] === '"') { index += 2; continue; } quoted = !quoted; index++; continue; }
    if (!quoted && /[A-Za-z_$]/.test(character)) {
      const match = source.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}:\$?[A-Z]{1,3}\$?\d{1,5}/i);
      if (match) {
        const token = match[0], before = source[index - 1] || '', after = source[index + token.length] || '';
        const range = parseRangeAddress(token);
        if (range && !/[A-Za-z0-9_.:]/.test(before) && !/[A-Za-z0-9_.:]/.test(after)) {
          for (let row = range.rowStart; row <= range.rowEnd; row++) {
            for (let column = range.columnStart; column <= range.columnEnd; column++) {
              const raw = grid?.[row]?.[column];
              if (typeof raw !== 'string' || !raw.startsWith('=')) continue;
              const value = evaluateCell(`${columnLabel(column)}${row + 1}`, options);
              if (isError(value)) return { error: value };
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

function inlineFormulaCells(source, grid, evaluateCell, options) {
  let output = '', index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') { output += character; if (quoted && source[index + 1] === '"') { output += '"'; index += 2; continue; } quoted = !quoted; index++; continue; }
    if (!quoted && /[A-Za-z_$]/.test(character)) {
      const match = source.slice(index).match(/^\$?[A-Z]{1,3}\$?\d{1,5}/i);
      if (match) {
        const token = match[0], before = source[index - 1] || '', after = source[index + token.length] || '';
        const cell = parseCellAddress(token), raw = cell ? grid?.[cell.row]?.[cell.column] : null;
        if (cell && !/[A-Za-z0-9_.:]/.test(before) && !/[A-Za-z0-9_.:]/.test(after) && typeof raw === 'string' && raw.startsWith('=')) {
          const value = evaluateCell(token, options);
          if (isError(value)) return { error: value };
          if (isFiniteNumber(value)) output += Object.is(value, -0) ? '0' : String(value);
          else if (typeof value === 'boolean') output += value ? 'TRUE' : 'FALSE';
          else if (typeof value === 'string') output += `"${value.replace(/"/g, '""')}"`;
          else return { error: '#VALUE!' };
          index += token.length; continue;
        }
      }
    }
    output += character; index++;
  }
  return { output };
}

export function evaluateJacopoFormulaV25(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const evaluateScalar = raw => {
    const expression = String(raw ?? '').trim();
    if (!expression) return '';
    const formula = expression.startsWith('=') ? expression : `=${expression}`;
    return evaluateJacopoFormulaV25(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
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
      try { return evaluateJacopoFormulaV25(raw, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, { ...innerOptions, activeRefs }); }
      finally { activeRefs.delete(key); }
    }
    return raw;
  };
  const readRange = argument => {
    const address = String(argument || '').trim();
    const range = parseRangeAddress(address);
    if (!range) {
      if (!RANGE_PATTERN.test(address)) return null;
      const parts = address.split(':');
      const start = parseCellAddress(parts[0]), end = parseCellAddress(parts[1] || parts[0]);
      if (start && end) {
        const cells = (Math.abs(end.row - start.row) + 1) * (Math.abs(end.column - start.column) + 1);
        return cells > V25_MAX_RANGE_CELLS ? '#NOMBRE!' : '#REF!';
      }
      return '#REF!';
    }
    return { ...range, values: null, address };
  };
  const materializeRange = range => {
    const values = [];
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      for (let column = range.columnStart; column <= range.columnEnd; column++) values.push(evaluateCell(`${columnLabel(column)}${row + 1}`, options));
    }
    return { ...range, values };
  };
  const resolveScalar = argument => {
    const value = evaluateScalar(argument);
    return scalarValue(value);
  };
  const replaced = replaceV25Calls(source.slice(1), (name, args) => evaluateMultiCriteria(name, args, readRange, materializeRange, resolveScalar));
  if (replaced.error) return replaced.error;
  let formula = `=${replaced.output}`;
  const inlined = inlineFormulaCells(formula, grid, evaluateCell, options);
  if (inlined.error) return inlined.error;
  if (inlined.output !== formula) formula = inlined.output;
  const materialized = materializeFormulaRanges(formula, grid, evaluateCell, options);
  if (materialized.error) return materialized.error;
  return evaluateJacopoFormulaV24(formula, materialized.grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
}

export function jacopoFormulaToExcelV25(formula, baseFormatterV24) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = jacopoFormulaToExcelV24(formula, typeof baseFormatterV24 === 'function' ? baseFormatterV24 : undefined);
  let output = '', index = 0, quoted = false;
  while (index < base.length) {
    const character = base[index];
    if (character === '"') { output += character; if (quoted && base[index + 1] === '"') { output += '"'; index += 2; continue; } quoted = !quoted; index++; continue; }
    if (!quoted && /[A-Za-z_]/.test(character)) {
      const match = base.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
      if (match) {
        const token = match[0], key = token.toLocaleUpperCase('fr-FR');
        let look = index + token.length;
        while (/\s/.test(base[look] || '')) look++;
        output += EXCEL_NAMES[key] && base[look] === '(' ? EXCEL_NAMES[key] : token;
        index += token.length; continue;
      }
    }
    output += character; index++;
  }
  return output;
}
