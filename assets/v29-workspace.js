import {
  JACOPO_V28_VERSION,
  JACOPO_V28_FORMULA_GUIDE,
  evaluateJacopoFormulaV28,
  jacopoFormulaToExcelV28
} from './v28-workspace.js?v=32.0';

export const JACOPO_V29_VERSION = '29.0.0';
export const JACOPO_V29_CACHE = 'jacopo-os-v29-shell';
export const V29_MAX_RANGE_CELLS = 250000;
export const V29_MAX_OUTPUT_CHARS = 32767;
export const V29_MAX_ARGUMENTS = 255;
export const V29_MAX_FORMULA_DEPTH = 64;

const V29_ALIASES = Object.freeze({
  TEXTEAVANT: 'TEXTBEFORE',
  TEXTBEFORE: 'TEXTBEFORE',
  TEXTEAPRES: 'TEXTAFTER',
  TEXTAFTER: 'TEXTAFTER',
  'JOINDRE.TEXTE': 'TEXTJOIN',
  TEXTJOIN: 'TEXTJOIN',
  CONCAT: 'CONCAT'
});
const V29_ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const V29_CELL_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const V29_RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;

export const JACOPO_V29_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V28_FORMULA_GUIDE,
  {
    name: 'TEXTEAVANT',
    excel: 'TEXTBEFORE',
    syntax: '=TEXTEAVANT(texte;délimiteur;[instance_num];[mode_correspondance];[match_end];[si_non_trouvé])',
    category: 'Texte moderne',
    description: 'Renvoie le texte situé avant la n-ième occurrence d’un délimiteur. Accepte une recherche depuis la fin, une comparaison sans casse et un résultat de remplacement si le délimiteur est introuvable.',
    example: '=TEXTEAVANT("prenom.nom@example.fr";"@")'
  },
  {
    name: 'TEXTEAPRES',
    excel: 'TEXTAFTER',
    syntax: '=TEXTEAPRES(texte;délimiteur;[instance_num];[mode_correspondance];[match_end];[si_non_trouvé])',
    category: 'Texte moderne',
    description: 'Renvoie le texte situé après la n-ième occurrence d’un délimiteur. Les occurrences négatives comptent depuis la fin du texte.',
    example: '=TEXTEAPRES("prenom.nom@example.fr";"@")'
  },
  {
    name: 'JOINDRE.TEXTE',
    excel: 'TEXTJOIN',
    syntax: '=JOINDRE.TEXTE(délimiteur;ignorer_vide;texte1;[texte2];…)',
    category: 'Texte moderne',
    description: 'Assemble plusieurs textes ou plages avec un délimiteur commun, en pouvant ignorer les cellules vides.',
    example: '=JOINDRE.TEXTE(" · ";VRAI;A2:A6)'
  },
  {
    name: 'CONCAT',
    excel: 'CONCAT',
    syntax: '=CONCAT(texte1;[texte2];…)',
    category: 'Texte moderne',
    description: 'Concatène des textes, valeurs et plages rectangulaires dans l’ordre des lignes, sans ajouter de séparateur.',
    example: '=CONCAT(A2;" ";B2)'
  }
]);

function v29IsError(value) {
  return typeof value === 'string' && V29_ERROR_PATTERN.test(value);
}
function v29IsBlank(value) {
  return value === '' || value === null || typeof value === 'undefined';
}
function v29FiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}
function v29ColumnNumber(label) {
  let value = 0;
  for (const character of label.toUpperCase()) value = value * 26 + character.charCodeAt(0) - 64;
  return value;
}
function v29ParseCell(address) {
  const match = V29_CELL_PATTERN.exec(String(address || '').trim());
  if (!match) return null;
  const row = Number(match[2]), column = v29ColumnNumber(match[1]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function v29ParseRange(address) {
  const text = String(address || '').trim();
  if (!V29_RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const first = v29ParseCell(parts[0]), last = v29ParseCell(parts[1] || parts[0]);
  if (!first || !last) return { error: '#REF!' };
  const rowStart = Math.min(first.row, last.row), rowEnd = Math.max(first.row, last.row);
  const columnStart = Math.min(first.column, last.column), columnEnd = Math.max(first.column, last.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1;
  const cells = rows * columns;
  if (cells > V29_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells };
}
function v29SplitArguments(source) {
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
function v29FindCallEnd(source, openingIndex) {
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
function v29FindCall(source, start) {
  if (start > 0 && /[A-Za-z0-9_.]/.test(source[start - 1])) return null;
  const match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(source.slice(start));
  if (!match) return null;
  const token = match[0], canonical = V29_ALIASES[token.toUpperCase()];
  if (!canonical) return null;
  let opening = start + token.length;
  while (/\s/.test(source[opening] || '')) opening++;
  return source[opening] === '(' ? { canonical, opening, endName: start + token.length } : null;
}
function v29Literal(value) {
  if (v29IsError(value)) return { error: value };
  if (v29FiniteNumber(value)) return { literal: Object.is(value, -0) ? '0' : String(value) };
  if (typeof value === 'boolean') return { literal: value ? 'TRUE' : 'FALSE' };
  if (typeof value === 'string') return { literal: `"${value.replace(/"/g, '""')}"` };
  if (v29IsBlank(value)) return { literal: '""' };
  return { error: '#VALUE!' };
}
function v29Text(value) {
  if (v29IsError(value)) return { error: value };
  if (v29IsBlank(value)) return { text: '' };
  if (typeof value === 'boolean') return { text: value ? 'TRUE' : 'FALSE' };
  if (typeof value === 'number') return Number.isFinite(value) ? { text: String(value) } : { error: '#NOMBRE!' };
  if (typeof value === 'string') return { text: value };
  return { error: '#VALUE!' };
}
function v29Boolean(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number' && (value === 0 || value === 1)) return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLocaleUpperCase('fr-FR');
    if (normalized === 'TRUE' || normalized === 'VRAI') return true;
    if (normalized === 'FALSE' || normalized === 'FAUX') return false;
  }
  return null;
}
function v29ExtractReferences(formula) {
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
    const address = match[0], range = v29ParseRange(address);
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
        if (total > V29_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
      }
    }
    references.push({ range, cells });
  }
  return { references, total };
}
function v29ResolveCell(row, column, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options, active, resolved, visited, depth) {
  if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
  const key = `${row}:${column}`;
  if (resolved.has(key)) return grid[row]?.[column] ?? '';
  if (!visited.has(key)) {
    visited.add(key);
    if (visited.size > V29_MAX_RANGE_CELLS) return '#NOMBRE!';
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
  if (depth > V29_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  active.add(key);
  const dependencies = v29ExtractReferences(raw);
  if (dependencies.error) {
    active.delete(key);
    grid[row][column] = dependencies.error;
    resolved.add(key);
    return dependencies.error;
  }
  for (const reference of dependencies.references) {
    for (const [depRow, depColumn] of reference.cells) {
      if (depRow === row && depColumn === column) {
        grid[row][column] = '#CYCLE!';
        continue;
      }
      const value = v29ResolveCell(depRow, depColumn, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options, active, resolved, visited, depth + 1);
      if (value === '#NOMBRE!') {
        active.delete(key);
        grid[row][column] = value;
        resolved.add(key);
        return value;
      }
      if (value === '#CYCLE!') grid[row][column] = value;
    }
  }
  let value;
  if (grid[row]?.[column] === '#CYCLE!') {
    value = '#CYCLE!';
  } else {
    value = v29EvaluateCore(raw, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, { ...options, activeRefs: active });
  }
  active.delete(key);
  if (!grid[row]) grid[row] = [];
  grid[row][column] = value;
  resolved.add(key);
  return value;
}
function v29PrepareGrid(formula, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (!Array.isArray(grid)) return { grid: [] };
  const sourceGrid = grid;
  const working = grid.map(row => Array.isArray(row) ? row.slice() : []);
  const active = new Set(options.activeRefs instanceof Set ? options.activeRefs : []);
  const resolved = new Set();
  const visited = new Set();
  const resolverOptions = { ...options, sourceGrid };
  const references = v29ExtractReferences(formula);
  if (references.error) return references;
  for (const reference of references.references) {
    for (const [row, column] of reference.cells) {
      const value = v29ResolveCell(row, column, working, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, resolverOptions, active, resolved, visited, 0);
      if (value === '#NOMBRE!') return { error: value };
    }
  }
  return { grid: working };
}
function v29RangeValues(expression, context) {
  const parsed = v29ParseRange(expression);
  if (!parsed) return null;
  if (parsed.error) return parsed.error;
  const values = [];
  for (let row = parsed.rowStart; row <= parsed.rowEnd; row++) {
    for (let column = parsed.columnStart; column <= parsed.columnEnd; column++) {
      values.push(context.grid?.[row]?.[column] ?? '');
    }
  }
  return values;
}
function v29ResolveScalar(expression, context) {
  const text = String(expression ?? '').trim();
  if (!text) return '';
  const cell = v29ParseCell(text);
  if (cell) return context.grid?.[cell.row]?.[cell.column] ?? '';
  const evaluated = v29EvaluateCore(`=${text}`, context.grid, context.baseEvaluatorV20, context.baseEvaluatorV19, context.baseEvaluatorV15, context.options);
  return evaluated;
}
function v29ArgumentValues(expression, context) {
  const range = v29RangeValues(expression, context);
  if (range !== null) return range;
  const value = v29ResolveScalar(expression, context);
  return v29IsError(value) ? value : [value];
}
function v29EvaluateConcat(args, context, joinMode) {
  const minimum = joinMode ? 3 : 1;
  const maximum = joinMode ? Math.min(V29_MAX_ARGUMENTS, 254) : V29_MAX_ARGUMENTS;
  if (args.length < minimum || args.length > maximum) return '#VALUE!';
  let delimiter = '';
  let ignoreEmpty = false;
  let firstTextIndex = 0;
  if (joinMode) {
    const delimiterValue = v29Text(v29ResolveScalar(args[0], context));
    if (delimiterValue.error) return delimiterValue.error;
    delimiter = delimiterValue.text;
    const boolean = v29Boolean(v29ResolveScalar(args[1], context));
    if (boolean === null) return '#VALUE!';
    ignoreEmpty = boolean;
    firstTextIndex = 2;
  }
  const parts = [];
  let length = 0;
  for (let index = firstTextIndex; index < args.length; index++) {
    const values = v29ArgumentValues(args[index], context);
    if (typeof values === 'string' && v29IsError(values)) return values;
    for (const value of values) {
      const converted = v29Text(value);
      if (converted.error) return converted.error;
      if (joinMode && ignoreEmpty && converted.text === '') continue;
      length += converted.text.length;
      if (parts.length) length += joinMode ? delimiter.length : 0;
      if (length > V29_MAX_OUTPUT_CHARS) return '#NOMBRE!';
      parts.push(converted.text);
    }
  }
  const result = parts.join(joinMode ? delimiter : '');
  return result.length > V29_MAX_OUTPUT_CHARS ? '#NOMBRE!' : result;
}
function v29FindDelimiter(text, delimiter, instance, matchMode) {
  const haystack = matchMode === 1 ? text.toLocaleLowerCase('fr-FR') : text;
  const needle = matchMode === 1 ? delimiter.toLocaleLowerCase('fr-FR') : delimiter;
  if (instance > 0) {
    let from = 0, found = -1;
    for (let count = 0; count < instance; count++) {
      found = haystack.indexOf(needle, from);
      if (found < 0) return -1;
      from = found + needle.length;
    }
    return found;
  }
  let from = haystack.length, found = -1;
  for (let count = 0; count < Math.abs(instance); count++) {
    found = haystack.lastIndexOf(needle, from - 1);
    if (found < 0) return -1;
    from = found;
  }
  return found;
}
function v29EvaluateTextBoundary(args, context, afterMode) {
  if (args.length < 2 || args.length > 6) return '#VALUE!';
  const textValue = v29Text(v29ResolveScalar(args[0], context));
  if (textValue.error) return textValue.error;
  const delimiterValue = v29Text(v29ResolveScalar(args[1], context));
  if (delimiterValue.error) return delimiterValue.error;
  const text = textValue.text, delimiter = delimiterValue.text;
  if (!delimiter) return '#VALUE!';
  let instance = 1, matchMode = 0, matchEnd = 0;
  if (args.length >= 3 && args[2] !== '') {
    const value = v29ResolveScalar(args[2], context);
    if (v29IsError(value)) return value;
    if (!Number.isInteger(Number(value)) || Number(value) === 0) return '#VALUE!';
    instance = Number(value);
  }
  if (args.length >= 4 && args[3] !== '') {
    const value = v29ResolveScalar(args[3], context);
    if (v29IsError(value)) return value;
    if (![0, 1].includes(Number(value))) return '#VALUE!';
    matchMode = Number(value);
  }
  if (args.length >= 5 && args[4] !== '') {
    const value = v29ResolveScalar(args[4], context);
    if (v29IsError(value)) return value;
    if (![0, 1].includes(Number(value))) return '#VALUE!';
    matchEnd = Number(value);
  }
  const found = v29FindDelimiter(text, delimiter, instance, matchMode);
  if (found < 0) {
    if (matchEnd === 1) return afterMode ? '' : text;
    if (args.length >= 6) return v29ResolveScalar(args[5], context);
    return '#N/A';
  }
  return afterMode ? text.slice(found + delimiter.length) : text.slice(0, found);
}
function v29RewriteCalls(source, context, depth = 0) {
  if (depth > V29_MAX_FORMULA_DEPTH) return { error: '#NOMBRE!' };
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
      const call = v29FindCall(source, index);
      if (call) {
        const closing = v29FindCallEnd(source, call.opening);
        if (closing < 0) return { error: '#FORMULE!' };
        const args = v29SplitArguments(source.slice(call.opening + 1, closing));
        if (!args || args.length > V29_MAX_ARGUMENTS) return { error: '#VALUE!' };
        const lazyFallback = (call.canonical === 'TEXTBEFORE' || call.canonical === 'TEXTAFTER') && args.length === 6;
        const rewritten = [];
        for (let argIndex = 0; argIndex < args.length; argIndex++) {
          if (lazyFallback && argIndex === 5) {
            rewritten.push(args[argIndex]);
            continue;
          }
          const nested = v29RewriteCalls(args[argIndex], context, depth + 1);
          if (nested.error) return nested;
          rewritten.push(nested.output);
        }
        let result;
        if (call.canonical === 'CONCAT') result = v29EvaluateConcat(rewritten, context, false);
        else if (call.canonical === 'TEXTJOIN') result = v29EvaluateConcat(rewritten, context, true);
        else if (call.canonical === 'TEXTBEFORE') result = v29EvaluateTextBoundary(rewritten, context, false);
        else result = v29EvaluateTextBoundary(rewritten, context, true);
        const literal = v29Literal(result);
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
function v29EvaluateCore(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const context = {
    grid,
    baseEvaluatorV20,
    baseEvaluatorV19,
    baseEvaluatorV15,
    options,
    evaluateScalar(expression) {
      return v29ResolveScalar(expression, this);
    }
  };
  const rewritten = v29RewriteCalls(source.slice(1), context);
  if (rewritten.error) return rewritten.error;
  return evaluateJacopoFormulaV28(`=${rewritten.output}`, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
}

export function evaluateJacopoFormulaV29(input, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const depth = Number.isInteger(options.v29Depth) ? options.v29Depth : 0;
  if (depth > V29_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  const prepared = v29PrepareGrid(source, grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options);
  if (prepared.error) return prepared.error;
  return v29EvaluateCore(source, prepared.grid, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, { ...options, v29Depth: depth + 1 });
}

export function jacopoFormulaToExcelV29(formula, baseFormatter = jacopoFormulaToExcelV28) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatter === 'function' ? baseFormatter : jacopoFormulaToExcelV28)(formula);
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
        const translated = key === 'TEXTEAVANT' ? 'TEXTBEFORE' : key === 'TEXTEAPRES' ? 'TEXTAFTER' : key === 'JOINDRE.TEXTE' ? 'TEXTJOIN' : token;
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
