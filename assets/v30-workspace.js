import {
  JACOPO_V29_FORMULA_GUIDE,
  evaluateJacopoFormulaV29,
  jacopoFormulaToExcelV29
} from './v29-workspace.js?v=33.0';

export const JACOPO_V30_VERSION = '30.0.0';
export const JACOPO_V30_CACHE = 'jacopo-os-v30-shell';
export const V30_MAX_RANGE_CELLS = 250000;
export const V30_MAX_DATE_SERIAL = 2958465;
export const V30_MAX_WORKDAY_STEPS = 1000000;
export const V30_MAX_FORMULA_DEPTH = 64;

const V30_ALIASES = Object.freeze({
  'FIN.MOIS': 'EOMONTH',
  EOMONTH: 'EOMONTH',
  'MOIS.DECALER': 'EDATE',
  EDATE: 'EDATE',
  'NB.JOURS.OUVRES': 'NETWORKDAYS',
  NETWORKDAYS: 'NETWORKDAYS',
  'JOUR.OUVRE': 'WORKDAY',
  WORKDAY: 'WORKDAY'
});
const V30_ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const V30_CELL_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const V30_RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;
const V30_DAY_MS = 86400000;
const V30_EPOCH_MS = Date.UTC(1899, 11, 30);

export const JACOPO_V30_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V29_FORMULA_GUIDE,
  {
    name: 'FIN.MOIS',
    excel: 'EOMONTH',
    syntax: '=FIN.MOIS(date_début;mois)',
    category: 'Dates et jours ouvrés',
    description: 'Renvoie le dernier jour du mois situé avant ou après une date, selon le décalage en mois.',
    example: '=FIN.MOIS(DATE(2025;1;15);1)'
  },
  {
    name: 'MOIS.DECALER',
    excel: 'EDATE',
    syntax: '=MOIS.DECALER(date_début;mois)',
    category: 'Dates et jours ouvrés',
    description: 'Décale une date d’un nombre de mois en conservant le jour lorsque possible et en le ramenant au dernier jour du mois cible si nécessaire.',
    example: '=MOIS.DECALER(DATE(2025;1;31);1)'
  },
  {
    name: 'NB.JOURS.OUVRES',
    excel: 'NETWORKDAYS',
    syntax: '=NB.JOURS.OUVRES(date_début;date_fin;[jours_fériés])',
    category: 'Dates et jours ouvrés',
    description: 'Compte les jours ouvrés inclus entre deux dates, en excluant les samedis, dimanches et jours fériés fournis.',
    example: '=NB.JOURS.OUVRES(DATE(2025;1;1);DATE(2025;1;31);F2:F3)'
  },
  {
    name: 'JOUR.OUVRE',
    excel: 'WORKDAY',
    syntax: '=JOUR.OUVRE(date_début;jours;[jours_fériés])',
    category: 'Dates et jours ouvrés',
    description: 'Renvoie la date située après ou avant un nombre de jours ouvrés, en excluant les samedis, dimanches et jours fériés fournis.',
    example: '=JOUR.OUVRE(DATE(2025;1;3);5;F2:F3)'
  }
]);

function v30IsError(value) {
  return typeof value === 'string' && V30_ERROR_PATTERN.test(value);
}
function v30ColumnNumber(label) {
  let value = 0;
  for (const character of label.toUpperCase()) value = value * 26 + character.charCodeAt(0) - 64;
  return value;
}
function v30ParseCell(address) {
  const match = V30_CELL_PATTERN.exec(String(address || '').trim());
  if (!match) return null;
  const row = Number(match[2]), column = v30ColumnNumber(match[1]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function v30ParseRange(address) {
  const text = String(address || '').trim();
  if (!V30_RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const first = v30ParseCell(parts[0]), last = v30ParseCell(parts[1] || parts[0]);
  if (!first || !last) return { error: '#REF!' };
  const rowStart = Math.min(first.row, last.row), rowEnd = Math.max(first.row, last.row);
  const columnStart = Math.min(first.column, last.column), columnEnd = Math.max(first.column, last.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1;
  const cells = rows * columns;
  if (cells > V30_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells };
}
function v30SplitArguments(source) {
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
function v30FindCallEnd(source, openingIndex) {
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
function v30ExtractReferences(formula) {
  let masked = '', quoted = false;
  for (let index = 0; index < formula.length; index++) {
    const character = formula[index];
    if (character === '"') {
      if (quoted && formula[index + 1] === '"') {
        masked += '  ';
        index++;
        continue;
      }
      quoted = !quoted;
      masked += ' ';
      continue;
    }
    masked += quoted ? ' ' : character;
  }
  const pattern = /(?<![A-Z0-9_.])\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?(?![A-Z0-9_.(])/gi;
  const references = [];
  const seen = new Set();
  let total = 0;
  for (const match of masked.matchAll(pattern)) {
    const range = v30ParseRange(match[0]);
    if (!range) return { error: '#REF!' };
    if (range.error) return { error: range.error };
    const cells = [];
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      for (let column = range.columnStart; column <= range.columnEnd; column++) {
        const key = `${row}:${column}`;
        if (seen.has(key)) continue;
        seen.add(key);
        cells.push([row, column]);
        total++;
        if (total > V30_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
      }
    }
    references.push({ range, cells });
  }
  return { references, total };
}
function v30ResolveCell(row, column, grid, evaluators, options, active, resolved, visited, depth) {
  if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
  const key = `${row}:${column}`;
  if (resolved.has(key)) return grid[row]?.[column] ?? '';
  if (!visited.has(key)) {
    visited.add(key);
    if (visited.size > V30_MAX_RANGE_CELLS) return '#NOMBRE!';
  }
  const raw = options.sourceGrid?.[row]?.[column] ?? '';
  if (typeof raw !== 'string' || !raw.startsWith('=')) {
    resolved.add(key);
    if (!grid[row]) grid[row] = [];
    grid[row][column] = raw;
    return raw;
  }
  if (active.has(key)) {
    if (!grid[row]) grid[row] = [];
    grid[row][column] = '#CYCLE!';
    resolved.add(key);
    return '#CYCLE!';
  }
  if (depth > V30_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  active.add(key);
  const dependencies = v30ExtractReferences(raw);
  if (dependencies.error) {
    active.delete(key);
    grid[row][column] = dependencies.error;
    resolved.add(key);
    return dependencies.error;
  }
  for (const reference of dependencies.references) {
    for (const [depRow, depColumn] of reference.cells) {
      if (depRow === row && depColumn === column) {
        if (!grid[row]) grid[row] = [];
        grid[row][column] = '#CYCLE!';
        continue;
      }
      const value = v30ResolveCell(depRow, depColumn, grid, evaluators, options, active, resolved, visited, depth + 1);
      if (value === '#NOMBRE!') {
        active.delete(key);
        grid[row][column] = value;
        resolved.add(key);
        return value;
      }
      if (value === '#CYCLE!') {
        if (!grid[row]) grid[row] = [];
        grid[row][column] = '#CYCLE!';
      }
    }
  }
  const value = grid[row]?.[column] === '#CYCLE!'
    ? '#CYCLE!'
    : v30EvaluateCore(raw, grid, evaluators, options);
  active.delete(key);
  if (!grid[row]) grid[row] = [];
  grid[row][column] = value;
  resolved.add(key);
  return value;
}
function v30PrepareGrid(formula, grid, evaluators, options = {}) {
  if (!Array.isArray(grid)) return { grid: [] };
  const sourceGrid = grid;
  const working = grid.map(row => Array.isArray(row) ? row.slice() : []);
  const active = new Set(options.activeRefs instanceof Set ? options.activeRefs : []);
  const resolved = new Set();
  const visited = new Set();
  const resolverOptions = { ...options, sourceGrid };
  const references = v30ExtractReferences(formula);
  if (references.error) return references;
  for (const reference of references.references) {
    for (const [row, column] of reference.cells) {
      const value = v30ResolveCell(row, column, working, evaluators, resolverOptions, active, resolved, visited, 0);
      if (value === '#NOMBRE!') return { error: value };
    }
  }
  return { grid: working };
}
function v30MakeDate(year, monthIndex, day) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, monthIndex, day);
  return date;
}
function v30SerialToDate(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const serial = Math.floor(value);
  if (serial < 0 || serial > V30_MAX_DATE_SERIAL) return null;
  const date = new Date(V30_EPOCH_MS + serial * V30_DAY_MS);
  return Number.isNaN(date.getTime()) ? null : date;
}
function v30DateToSerial(date) {
  const serial = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - V30_EPOCH_MS) / V30_DAY_MS);
  return Number.isFinite(serial) && serial >= 0 && serial <= V30_MAX_DATE_SERIAL ? serial : null;
}
function v30Number(value) {
  if (v30IsError(value)) return { error: value };
  if (typeof value === 'number' && Number.isFinite(value)) return { value };
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return { value: Number(value) };
  return { error: '#VALUE!' };
}
function v30RangeValues(expression, context) {
  const parsed = v30ParseRange(expression);
  if (!parsed) return null;
  if (parsed.error) return parsed.error;
  const values = [];
  for (let row = parsed.rowStart; row <= parsed.rowEnd; row++) {
    for (let column = parsed.columnStart; column <= parsed.columnEnd; column++) values.push(context.grid?.[row]?.[column] ?? '');
  }
  return values;
}
function v30RewriteCalls(source, context, depth = 0) {
  if (depth > V30_MAX_FORMULA_DEPTH) return { error: '#NOMBRE!' };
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
      const match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(source.slice(index));
      if (match) {
        const token = match[0], canonical = V30_ALIASES[token.toUpperCase()];
        let opening = index + token.length;
        while (/\s/.test(source[opening] || '')) opening++;
        if (source[opening] === '(') {
          const closing = v30FindCallEnd(source, opening);
          if (closing < 0) return { error: '#FORMULE!' };
          const args = v30SplitArguments(source.slice(opening + 1, closing));
          if (!args || args.length > 255) return { error: '#VALUE!' };
          const rewrittenArgs = [];
          for (const argument of args) {
            const rewritten = v30RewriteCalls(argument, context, depth + 1);
            if (rewritten.error) return rewritten;
            rewrittenArgs.push(rewritten.output);
          }
          if (canonical) {
            const result = v30EvaluateDateFunction(canonical, rewrittenArgs, context);
            if (v30IsError(result)) return { error: result };
            if (typeof result !== 'number' || !Number.isFinite(result)) return { error: '#VALUE!' };
            output += Object.is(result, -0) ? '0' : String(result);
          } else {
            output += `${token}(${rewrittenArgs.join(';')})`;
          }
          index = closing + 1;
          continue;
        }
      }
    }
    output += character;
    index++;
  }
  return { output };
}
function v30ResolveScalar(expression, context) {
  const text = String(expression ?? '').trim();
  if (!text) return '';
  const cell = v30ParseCell(text);
  if (cell) return context.grid?.[cell.row]?.[cell.column] ?? '';
  if (v30ParseRange(text)) return '#VALUE!';
  const rewritten = v30RewriteCalls(text, context);
  if (rewritten.error) return rewritten.error;
  return evaluateJacopoFormulaV29(`=${rewritten.output}`, context.grid, context.evaluators.baseV20, context.evaluators.baseV19, context.evaluators.baseV15, context.options);
}
function v30ArgumentValues(expression, context) {
  const range = v30RangeValues(expression, context);
  if (range !== null) return range;
  const scalar = v30ResolveScalar(expression, context);
  return v30IsError(scalar) ? scalar : [scalar];
}
function v30Holidays(expression, context) {
  if (expression === undefined) return { dates: new Set() };
  const values = v30ArgumentValues(expression, context);
  if (typeof values === 'string' && v30IsError(values)) return { error: values };
  const dates = new Set();
  for (const value of values) {
    if (v30IsError(value)) return { error: value };
    if (value === '' || value === null || typeof value === 'undefined') continue;
    const parsed = v30Number(value);
    if (parsed.error) continue;
    const date = v30SerialToDate(parsed.value);
    if (date) dates.add(v30DateToSerial(date));
  }
  return { dates };
}
function v30EvaluateDateFunction(name, args, context) {
  const minArgs = name === 'NETWORKDAYS' || name === 'WORKDAY' ? 2 : 2;
  const maxArgs = name === 'NETWORKDAYS' || name === 'WORKDAY' ? 3 : 2;
  if (args.length < minArgs || args.length > maxArgs || args.some(item => item === '')) return '#VALUE!';
  const firstValue = v30Number(v30ResolveScalar(args[0], context));
  if (firstValue.error) return firstValue.error;
  const startDate = v30SerialToDate(firstValue.value);
  if (!startDate) return '#VALUE!';
  if (name === 'EDATE' || name === 'EOMONTH') {
    const monthValue = v30Number(v30ResolveScalar(args[1], context));
    if (monthValue.error) return monthValue.error;
    if (!Number.isFinite(monthValue.value)) return '#VALUE!';
    const months = Math.trunc(monthValue.value);
    const targetIndex = startDate.getUTCFullYear() * 12 + startDate.getUTCMonth() + months;
    const targetYear = Math.floor(targetIndex / 12);
    const targetMonth = ((targetIndex % 12) + 12) % 12;
    if (targetYear < 0 || targetYear > 9999) return '#NOMBRE!';
    const lastDay = v30MakeDate(targetYear, targetMonth + 1, 0).getUTCDate();
    const targetDay = name === 'EOMONTH' ? lastDay : Math.min(startDate.getUTCDate(), lastDay);
    const result = v30DateToSerial(v30MakeDate(targetYear, targetMonth, targetDay));
    return result === null ? '#NOMBRE!' : result;
  }
  const holidayResult = v30Holidays(args[2], context);
  if (holidayResult.error) return holidayResult.error;
  const holidays = holidayResult.dates;
  const startSerial = v30DateToSerial(startDate);
  if (name === 'NETWORKDAYS') {
    const endValue = v30Number(v30ResolveScalar(args[1], context));
    if (endValue.error) return endValue.error;
    const endDate = v30SerialToDate(endValue.value);
    if (!endDate) return '#VALUE!';
    const endSerial = v30DateToSerial(endDate);
    const low = Math.min(startSerial, endSerial), high = Math.max(startSerial, endSerial);
    if (high - low > V30_MAX_WORKDAY_STEPS) return '#NOMBRE!';
    let count = 0;
    for (let serial = low; serial <= high; serial++) {
      const weekday = new Date(V30_EPOCH_MS + serial * V30_DAY_MS).getUTCDay();
      if (weekday !== 0 && weekday !== 6 && !holidays.has(serial)) count++;
    }
    return startSerial <= endSerial ? count : -count;
  }
  const dayValue = v30Number(v30ResolveScalar(args[1], context));
  if (dayValue.error) return dayValue.error;
  const days = Math.trunc(dayValue.value);
  if (Math.abs(days) > V30_MAX_WORKDAY_STEPS) return '#NOMBRE!';
  if (days === 0) return startSerial;
  const direction = days > 0 ? 1 : -1;
  let remaining = Math.abs(days), serial = startSerial, steps = 0;
  while (remaining > 0) {
    serial += direction;
    steps++;
    if (steps > V30_MAX_WORKDAY_STEPS || serial < 0 || serial > V30_MAX_DATE_SERIAL) return '#NOMBRE!';
    const weekday = new Date(V30_EPOCH_MS + serial * V30_DAY_MS).getUTCDay();
    if (weekday !== 0 && weekday !== 6 && !holidays.has(serial)) remaining--;
  }
  return serial;
}
function v30EvaluateCore(input, grid, evaluators, options = {}) {
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const context = { grid, evaluators, options };
  const rewritten = v30RewriteCalls(source.slice(1), context);
  if (rewritten.error) return rewritten.error;
  return evaluateJacopoFormulaV29(`=${rewritten.output}`, grid, evaluators.baseV20, evaluators.baseV19, evaluators.baseV15, options);
}

export function evaluateJacopoFormulaV30(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const depth = Number.isInteger(options.v30Depth) ? options.v30Depth : 0;
  if (depth > V30_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  const evaluators = { baseV20: baseEvaluatorV20, baseV19: baseEvaluatorV19, baseV15: baseEvaluatorV15 };
  const prepared = v30PrepareGrid(source, grid, evaluators, options);
  if (prepared.error) return prepared.error;
  return v30EvaluateCore(source, prepared.grid, evaluators, { ...options, v30Depth: depth + 1 });
}

export function formatJacopoDateSerialV30(value, locale = 'fr-FR') {
  const date = v30SerialToDate(Number(value));
  if (!date) return null;
  try {
    return new Intl.DateTimeFormat(locale, { timeZone: 'UTC' }).format(date);
  } catch {
    return new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC' }).format(date);
  }
}

export function jacopoFormulaToExcelV30(formula, baseFormatter = jacopoFormulaToExcelV29) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatter === 'function' ? baseFormatter : jacopoFormulaToExcelV29)(formula);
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
        const translated = key === 'FIN.MOIS' ? 'EOMONTH' : key === 'MOIS.DECALER' ? 'EDATE' : key === 'NB.JOURS.OUVRES' ? 'NETWORKDAYS' : key === 'JOUR.OUVRE' ? 'WORKDAY' : token;
        output += translated;
        index += token.length;
        continue;
      }
    }
    output += character;
    index++;
  }
  return output;
}
