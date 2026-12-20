import {
  JACOPO_V30_FORMULA_GUIDE,
  jacopoFormulaToExcelV30
} from './v30-workspace.js?v=31.0';

export const JACOPO_V31_VERSION = '31.0.0';
export const JACOPO_V31_CACHE = 'jacopo-os-v31-shell';
export const V31_MAX_RANGE_CELLS = 250000;
export const V31_MAX_FORMULA_DEPTH = 64;

const V31_ALIASES = Object.freeze({
  ESTNUM: 'ISNUMBER', ISNUMBER: 'ISNUMBER',
  ESTTEXTE: 'ISTEXT', ISTEXT: 'ISTEXT',
  ESTVIDE: 'ISBLANK', ISBLANK: 'ISBLANK',
  ESTERREUR: 'ISERROR', ISERROR: 'ISERROR',
  ESTNA: 'ISNA', ISNA: 'ISNA',
  ESTLOGIQUE: 'ISLOGICAL', ISLOGICAL: 'ISLOGICAL',
  ESTPAIR: 'ISEVEN', ISEVEN: 'ISEVEN',
  ESTIMPAIR: 'ISODD', ISODD: 'ISODD'
});
const V31_ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM)/i;
const V31_CELL_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const V31_RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;

export const JACOPO_V31_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V30_FORMULA_GUIDE,
  {
    name: 'ESTNUM',
    excel: 'ISNUMBER',
    syntax: '=ESTNUM(valeur)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI si la valeur évaluée est un nombre fini ; les textes numériques et les erreurs ne sont pas considérés comme des nombres.',
    example: '=ESTNUM(A2)'
  },
  {
    name: 'ESTTEXTE',
    excel: 'ISTEXT',
    syntax: '=ESTTEXTE(valeur)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI si la valeur évaluée est un texte ; les cellules vides, valeurs logiques et erreurs renvoient FAUX.',
    example: '=ESTTEXTE(A2)'
  },
  {
    name: 'ESTVIDE',
    excel: 'ISBLANK',
    syntax: '=ESTVIDE(référence)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI uniquement si l’argument est une référence directe vers une cellule réellement vide ; une formule qui renvoie une chaîne vide n’est pas une cellule vide.',
    example: '=ESTVIDE(A2)'
  },
  {
    name: 'ESTERREUR',
    excel: 'ISERROR',
    syntax: '=ESTERREUR(valeur)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI si l’évaluation de l’argument produit une erreur de formule.',
    example: '=ESTERREUR(A2)'
  },
  {
    name: 'ESTNA',
    excel: 'ISNA',
    syntax: '=ESTNA(valeur)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI uniquement lorsque l’argument produit l’erreur #N/A.',
    example: '=ESTNA(RECHERCHEX("X";A2:A8;B2:B8))'
  },
  {
    name: 'ESTLOGIQUE',
    excel: 'ISLOGICAL',
    syntax: '=ESTLOGIQUE(valeur)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI si la valeur évaluée est une valeur logique VRAI ou FAUX, et non le texte correspondant.',
    example: '=ESTLOGIQUE(VRAI)'
  },
  {
    name: 'ESTPAIR',
    excel: 'ISEVEN',
    syntax: '=ESTPAIR(nombre)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI si la partie entière de la valeur numérique est paire. Les décimales sont tronquées vers zéro.',
    example: '=ESTPAIR(24.8)'
  },
  {
    name: 'ESTIMPAIR',
    excel: 'ISODD',
    syntax: '=ESTIMPAIR(nombre)',
    category: 'Logique et contrôle',
    description: 'Renvoie VRAI si la partie entière de la valeur numérique est impaire. Les décimales sont tronquées vers zéro.',
    example: '=ESTIMPAIR(17)'
  }
]);

function v31IsError(value) {
  return typeof value === 'string' && V31_ERROR_PATTERN.test(value);
}
function v31ColumnNumber(label) {
  let value = 0;
  for (const character of label.toUpperCase()) value = value * 26 + character.charCodeAt(0) - 64;
  return value;
}
function v31ParseCell(address) {
  const match = V31_CELL_PATTERN.exec(String(address || '').trim());
  if (!match) return null;
  const row = Number(match[2]), column = v31ColumnNumber(match[1]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function v31ParseRange(address) {
  const text = String(address || '').trim();
  if (!V31_RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const first = v31ParseCell(parts[0]), last = v31ParseCell(parts[1] || parts[0]);
  if (!first || !last) return { error: '#REF!' };
  const rowStart = Math.min(first.row, last.row), rowEnd = Math.max(first.row, last.row);
  const columnStart = Math.min(first.column, last.column), columnEnd = Math.max(first.column, last.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1;
  const cells = rows * columns;
  if (cells > V31_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells };
}
function v31SplitArguments(source) {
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
function v31FindCallEnd(source, openingIndex) {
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
function v31ExtractReferences(formula) {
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
    const range = v31ParseRange(match[0]);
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
        if (total > V31_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
      }
    }
    references.push({ range, cells });
  }
  return { references, total };
}
function v31BooleanLiteral(value) {
  return value ? 'TRUE' : 'FALSE';
}
function v31ResolveScalar(expression, context, depth = 0) {
  const text = String(expression ?? '').trim();
  if (!text) return '';
  const cell = v31ParseCell(text);
  if (cell) return context.grid?.[cell.row]?.[cell.column] ?? '';
  if (v31ParseRange(text)) return '#VALUE!';
  const rewritten = v31RewriteCalls(text, context, depth + 1);
  if (rewritten.error) return rewritten.error;
  return context.evaluators.baseV30(
    `=${rewritten.output}`,
    context.grid,
    context.evaluators.baseV20,
    context.evaluators.baseV19,
    context.evaluators.baseV15,
    context.options
  );
}
function v31EvaluateTypeFunction(name, args, context) {
  if (args.length !== 1 || !args[0]) return '#VALUE!';
  const expression = args[0].trim();
  if (name === 'ISBLANK') {
    const cell = v31ParseCell(expression);
    if (!cell) return false;
    const raw = context.sourceGrid?.[cell.row]?.[cell.column];
    return raw === '' || raw === null || typeof raw === 'undefined';
  }
  const value = v31ResolveScalar(expression, context);
  if (name === 'ISERROR') return v31IsError(value);
  if (name === 'ISNA') return typeof value === 'string' && /^#N\/A$/i.test(value);
  if (name === 'ISNUMBER') return typeof value === 'number' && Number.isFinite(value);
  if (name === 'ISTEXT') return typeof value === 'string' && !v31IsError(value);
  if (name === 'ISLOGICAL') return typeof value === 'boolean';
  if (name === 'ISEVEN' || name === 'ISODD') {
    if (v31IsError(value)) return value;
    const numeric = typeof value === 'number'
      ? value
      : (typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN);
    if (!Number.isFinite(numeric)) return '#VALUE!';
    const integer = Math.abs(Math.trunc(numeric));
    return name === 'ISEVEN' ? integer % 2 === 0 : integer % 2 === 1;
  }
  return '#NOM!';
}
function v31RewriteCalls(source, context, depth = 0) {
  if (depth > V31_MAX_FORMULA_DEPTH) return { error: '#NOMBRE!' };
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
    if (!quoted && /[A-Za-z_]/.test(character) && (index === 0 || !/[A-Za-z0-9_.]/.test(source[index - 1]))) {
      const match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(source.slice(index));
      if (match) {
        const token = match[0], canonical = V31_ALIASES[token.toUpperCase()];
        let opening = index + token.length;
        while (/\s/.test(source[opening] || '')) opening++;
        if (source[opening] === '(') {
          const closing = v31FindCallEnd(source, opening);
          if (closing < 0) return { error: '#FORMULE!' };
          const args = v31SplitArguments(source.slice(opening + 1, closing));
          if (!args || args.length > 255) return { error: '#VALUE!' };
          const rewrittenArgs = [];
          for (const argument of args) {
            const rewritten = v31RewriteCalls(argument, context, depth + 1);
            if (rewritten.error) return rewritten;
            rewrittenArgs.push(rewritten.output);
          }
          if (canonical) {
            const result = v31EvaluateTypeFunction(canonical, rewrittenArgs, context);
            output += v31IsError(result) ? result : v31BooleanLiteral(result);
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
function v31ResolveCell(row, column, grid, evaluators, options, active, resolved, visited, depth, sourceGrid) {
  if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
  const key = `${row}:${column}`;
  if (resolved.has(key)) return grid[row]?.[column] ?? '';
  if (!visited.has(key)) {
    visited.add(key);
    if (visited.size > V31_MAX_RANGE_CELLS) return '#NOMBRE!';
  }
  const raw = sourceGrid?.[row]?.[column] ?? '';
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
  if (depth > V31_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  active.add(key);
  const dependencies = v31ExtractReferences(raw);
  if (dependencies.error) {
    active.delete(key);
    if (!grid[row]) grid[row] = [];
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
      const value = v31ResolveCell(depRow, depColumn, grid, evaluators, options, active, resolved, visited, depth + 1, sourceGrid);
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
    : v31EvaluateCore(raw, grid, evaluators, { ...options, sourceGrid });
  active.delete(key);
  if (!grid[row]) grid[row] = [];
  grid[row][column] = value;
  resolved.add(key);
  return value;
}
function v31PrepareGrid(formula, grid, evaluators, options = {}) {
  if (!Array.isArray(grid)) return { grid: [], sourceGrid: [] };
  const sourceGrid = options.sourceGrid || grid;
  const working = grid.map(row => Array.isArray(row) ? row.slice() : []);
  const active = new Set(options.activeRefs instanceof Set ? options.activeRefs : []);
  const resolved = new Set();
  const visited = new Set();
  const references = v31ExtractReferences(formula);
  if (references.error) return references;
  for (const reference of references.references) {
    for (const [row, column] of reference.cells) {
      const value = v31ResolveCell(row, column, working, evaluators, options, active, resolved, visited, 0, sourceGrid);
      if (value === '#NOMBRE!') return { error: value };
    }
  }
  return { grid: working, sourceGrid };
}
function v31EvaluateCore(input, grid, evaluators, options = {}) {
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const context = { grid, sourceGrid: options.sourceGrid || grid, evaluators, options };
  const rewritten = v31RewriteCalls(source.slice(1), context);
  if (rewritten.error) return rewritten.error;
  return evaluators.baseV30(
    `=${rewritten.output}`,
    grid,
    evaluators.baseV20,
    evaluators.baseV19,
    evaluators.baseV15,
    options
  );
}

export function evaluateJacopoFormulaV31(input, grid, baseEvaluatorV30, baseEvaluatorV20, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV30 !== 'function' || typeof baseEvaluatorV20 !== 'function' || typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const depth = Number.isInteger(options.v31Depth) ? options.v31Depth : 0;
  if (depth > V31_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  const evaluators = { baseV30: baseEvaluatorV30, baseV20: baseEvaluatorV20, baseV19: baseEvaluatorV19, baseV15: baseEvaluatorV15 };
  const prepared = v31PrepareGrid(source, grid, evaluators, options);
  if (prepared.error) return prepared.error;
  return v31EvaluateCore(source, prepared.grid, evaluators, { ...options, sourceGrid: prepared.sourceGrid, v31Depth: depth + 1 });
}

export function jacopoFormulaToExcelV31(formula, baseFormatter = jacopoFormulaToExcelV30) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatter === 'function' ? baseFormatter : jacopoFormulaToExcelV30)(formula);
  const translated = Object.freeze({
    ESTNUM: 'ISNUMBER', ESTTEXTE: 'ISTEXT', ESTVIDE: 'ISBLANK',
    ESTERREUR: 'ISERROR', ESTNA: 'ISNA', ESTLOGIQUE: 'ISLOGICAL',
    ESTPAIR: 'ISEVEN', ESTIMPAIR: 'ISODD'
  });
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
        const token = match[0];
        let look = index + token.length;
        while (/\s/.test(base[look] || '')) look++;
        output += base[look] === '(' ? (translated[token.toUpperCase()] || token) : token;
        index += token.length;
        continue;
      }
    }
    output += character;
    index++;
  }
  return output;
}
