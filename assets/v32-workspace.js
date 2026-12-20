import {
  JACOPO_V31_FORMULA_GUIDE,
  evaluateJacopoFormulaV31,
  jacopoFormulaToExcelV31
} from './v31-workspace.js?v=32.0';
import { evaluateJacopoFormulaV30 } from './v30-workspace.js?v=32.0';
import { evaluateJacopoFormulaV20 } from './v20-workspace.js?v=32.0';
import { evaluateJacopoFormulaV19 } from './v19-workspace.js?v=32.0';
import { evaluateJacopoFormulaV15 } from './v15-workspace.js?v=32.0';

export const JACOPO_V32_VERSION = '32.0.0';
export const JACOPO_V32_CACHE = 'jacopo-os-v32-shell';
export const V32_MAX_RANGE_CELLS = 250000;
export const V32_MAX_FORMULA_DEPTH = 64;
export const V32_MAX_ARGUMENTS = 255;

const V32_SPECIAL = Object.freeze({
  SI: 'IF', IF: 'IF',
  'SI.CONDITIONS': 'IFS', IFS: 'IFS',
  'SI.MULTIPLE': 'SWITCH', SWITCH: 'SWITCH',
  CHOISIR: 'CHOOSE', CHOOSE: 'CHOOSE',
  'SI.NON.DISP': 'IFNA', IFNA: 'IFNA',
  'OU.EXCLUSIF': 'XOR', XOR: 'XOR',
  ESTVIDE: 'ISBLANK', ISBLANK: 'ISBLANK'
});
const V32_TO_EXCEL = Object.freeze({
  'SI.CONDITIONS': 'IFS', IFS: 'IFS',
  'SI.MULTIPLE': 'SWITCH', SWITCH: 'SWITCH',
  CHOISIR: 'CHOOSE', CHOOSE: 'CHOOSE',
  'SI.NON.DISP': 'IFNA', IFNA: 'IFNA',
  'OU.EXCLUSIF': 'XOR', XOR: 'XOR',
  ESTVIDE: 'ISBLANK', ISBLANK: 'ISBLANK'
});
const V32_ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM|NULL)/i;
const V32_CELL_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const V32_RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;

export const JACOPO_V32_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V31_FORMULA_GUIDE,
  {
    name: 'SI.CONDITIONS', excel: 'IFS', syntax: '=SI.CONDITIONS(test1;résultat1;[test2;résultat2];…)',
    category: 'Logique avancée',
    description: 'Teste les conditions dans l’ordre et renvoie le résultat associé à la première condition vraie. Les résultats non sélectionnés ne sont pas évalués ; renvoie #N/A si aucun test ne correspond.',
    example: '=SI.CONDITIONS(A2>=16;"Très bien";A2>=10;"Admis";A2<10;"À revoir")'
  },
  {
    name: 'SI.MULTIPLE', excel: 'SWITCH', syntax: '=SI.MULTIPLE(expression;valeur1;résultat1;[valeur2;résultat2];[défaut])',
    category: 'Logique avancée',
    description: 'Compare une expression à plusieurs valeurs exactes et renvoie le résultat de la première correspondance. Un résultat par défaut facultatif peut être ajouté ; les branches inutilisées ne sont pas évaluées.',
    example: '=SI.MULTIPLE(A2;1;"Brouillon";2;"En cours";"Terminé")'
  },
  {
    name: 'CHOISIR', excel: 'CHOOSE', syntax: '=CHOISIR(no_index;valeur1;[valeur2];…)',
    category: 'Logique avancée',
    description: 'Renvoie la valeur dont la position correspond à l’index (à partir de 1). Seule la branche sélectionnée est évaluée ; l’index est tronqué vers zéro.',
    example: '=CHOISIR(2;"Petit";"Moyen";"Grand")'
  },
  {
    name: 'SI.NON.DISP', excel: 'IFNA', syntax: '=SI.NON.DISP(valeur;valeur_si_na)',
    category: 'Logique avancée',
    description: 'Remplace uniquement l’erreur #N/A par une valeur de secours. Les autres erreurs restent visibles ; la valeur de secours n’est évaluée qu’en cas de #N/A.',
    example: '=SI.NON.DISP(RECHERCHEX(E2;A2:A20;B2:B20);"Introuvable")'
  },
  {
    name: 'OU.EXCLUSIF', excel: 'XOR', syntax: '=OU.EXCLUSIF(logique1;[logique2];…)',
    category: 'Logique avancée',
    description: 'Renvoie VRAI lorsque le nombre de conditions vraies est impair. Accepte de 1 à 255 arguments logiques ou numériques ; les erreurs sont propagées.',
    example: '=OU.EXCLUSIF(A2>0;B2>0;C2>0)'
  },
  {
    name: 'SI', excel: 'IF', syntax: '=SI(test_logique;valeur_si_vrai;[valeur_si_faux])',
    category: 'Logique avancée',
    description: 'Évalue le test logique puis uniquement la branche sélectionnée. L’argument faux omis renvoie FAUX ; une erreur dans une branche non sélectionnée n’affecte pas le résultat.',
    example: '=SI(A2>0;A2;0)'
  }
]);

function v32IsError(value) {
  return typeof value === 'string' && V32_ERROR_PATTERN.test(value);
}
function v32ColumnNumber(label) {
  let value = 0;
  for (const character of label.toUpperCase()) value = value * 26 + character.charCodeAt(0) - 64;
  return value;
}
function v32ParseCell(address) {
  const match = V32_CELL_PATTERN.exec(String(address || '').trim());
  if (!match) return null;
  const row = Number(match[2]), column = v32ColumnNumber(match[1]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function v32ParseRange(address) {
  const text = String(address || '').trim();
  if (!V32_RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const first = v32ParseCell(parts[0]), last = v32ParseCell(parts[1] || parts[0]);
  if (!first || !last) return { error: '#REF!' };
  const rowStart = Math.min(first.row, last.row), rowEnd = Math.max(first.row, last.row);
  const columnStart = Math.min(first.column, last.column), columnEnd = Math.max(first.column, last.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1;
  const cells = rows * columns;
  if (cells > V32_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells };
}
function v32SplitArguments(source) {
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
      else if ((character === ';' || character === ',') && depth === 0) {
        args.push(current.trim()); current = ''; continue;
      }
      if (depth < 0) return null;
    }
    current += character;
  }
  if (quoted || depth !== 0) return null;
  if (current.trim() || source.trim()) args.push(current.trim());
  return args;
}
function v32FindCallEnd(source, openingIndex) {
  let depth = 0, quoted = false;
  for (let index = openingIndex; index < source.length; index++) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') { index++; continue; }
      quoted = !quoted; continue;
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
function v32ExtractReferences(formula) {
  let masked = '', quoted = false;
  for (let index = 0; index < formula.length; index++) {
    const character = formula[index];
    if (character === '"') {
      if (quoted && formula[index + 1] === '"') { masked += '  '; index++; continue; }
      quoted = !quoted; masked += ' '; continue;
    }
    masked += quoted ? ' ' : character;
  }
  const pattern = /(?<![A-Z0-9_.])\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?(?![A-Z0-9_.(])/gi;
  const references = [], seen = new Set();
  let total = 0;
  for (const match of masked.matchAll(pattern)) {
    const range = v32ParseRange(match[0]);
    if (!range) return { error: '#REF!' };
    if (range.error) return { error: range.error };
    const cells = [];
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      for (let column = range.columnStart; column <= range.columnEnd; column++) {
        const key = `${row}:${column}`;
        if (seen.has(key)) continue;
        seen.add(key); cells.push([row, column]);
        if (++total > V32_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
      }
    }
    references.push({ range, cells });
  }
  return { references, total };
}
function v32Serialize(value) {
  if (v32IsError(value)) return value;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '#NOMBRE!';
  if (value === null || typeof value === 'undefined') return '""';
  return `"${String(value).replace(/"/g, '""')}"`;
}
function v32ToLogical(value) {
  if (v32IsError(value)) return value;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value !== 0 : '#VALUE!';
  if (value === '' || value === null || typeof value === 'undefined') return false;
  if (typeof value === 'string') {
    const normalized = value.trim().toLocaleUpperCase('fr-FR');
    if (normalized === 'VRAI' || normalized === 'TRUE') return true;
    if (normalized === 'FAUX' || normalized === 'FALSE') return false;
  }
  return '#VALUE!';
}
function v32ValuesEqual(left, right) {
  if (v32IsError(left)) return left;
  if (v32IsError(right)) return right;
  if ((left === '' || left === null || typeof left === 'undefined') && (right === '' || right === null || typeof right === 'undefined')) return true;
  if (typeof left !== typeof right) return false;
  if (typeof left === 'string') return left.toLocaleLowerCase('fr-FR') === right.toLocaleLowerCase('fr-FR');
  return left === right;
}
function v32EvaluateBase(expression, context) {
  const references = v32ExtractReferences(expression);
  if (references.error) return references.error;
  for (const reference of references.references) {
    for (const [row, column] of reference.cells) {
      const value = v32ResolveCell(row, column, context);
      if (value === '#NOMBRE!') return value;
    }
  }
  return evaluateJacopoFormulaV31(
    `=${expression}`,
    context.grid,
    evaluateJacopoFormulaV30,
    evaluateJacopoFormulaV20,
    evaluateJacopoFormulaV19,
    evaluateJacopoFormulaV15
  );
}
function v32EvaluateScalar(expression, context, depth = 0) {
  if (depth > V32_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  const text = String(expression ?? '').trim();
  if (!text) return '';
  const cell = v32ParseCell(text);
  if (cell) return v32ResolveCell(cell.row, cell.column, context);
  if (v32ParseRange(text)) return '#VALUE!';
  const rewritten = v32RewriteCalls(text, context, depth + 1);
  if (rewritten.error) return rewritten.error;
  return v32EvaluateBase(rewritten.output, context);
}
function v32SelectedBranch(expression, context, depth) {
  if (expression === undefined || expression === null || expression.trim() === '') return 'FALSE';
  const rewritten = v32RewriteCalls(expression, context, depth + 1);
  if (rewritten.error) return rewritten.error;
  return `(${rewritten.output})`;
}
function v32RewriteSpecial(name, args, context, depth) {
  if (args.length > V32_MAX_ARGUMENTS || args.some(argument => !argument.trim())) return { error: '#VALUE!' };
  if (name === 'ISBLANK') {
    if (args.length !== 1) return { error: '#VALUE!' };
    const cell = v32ParseCell(args[0]);
    if (!cell) return { output: 'FALSE' };
    const raw = context.sourceGrid?.[cell.row]?.[cell.column];
    return { output: raw === '' || raw === null || typeof raw === 'undefined' ? 'TRUE' : 'FALSE' };
  }
  if (name === 'IF') {
    if (args.length < 2 || args.length > 3 || !args[0]) return { error: '#VALUE!' };
    const condition = v32ToLogical(v32EvaluateScalar(args[0], context, depth + 1));
    if (v32IsError(condition)) return { error: condition };
    return { output: v32SelectedBranch(condition ? args[1] : args[2], context, depth + 1) };
  }
  if (name === 'IFS') {
    if (args.length < 2 || args.length % 2 !== 0) return { error: '#VALUE!' };
    for (let index = 0; index < args.length; index += 2) {
      if (!args[index]) return { error: '#VALUE!' };
      const condition = v32ToLogical(v32EvaluateScalar(args[index], context, depth + 1));
      if (v32IsError(condition)) return { error: condition };
      if (condition) return { output: v32SelectedBranch(args[index + 1], context, depth + 1) };
    }
    return { error: '#N/A' };
  }
  if (name === 'SWITCH') {
    if (args.length < 3) return { error: '#VALUE!' };
    const expression = v32EvaluateScalar(args[0], context, depth + 1);
    if (v32IsError(expression)) return { error: expression };
    const hasDefault = args.length % 2 === 0;
    const pairEnd = hasDefault ? args.length - 1 : args.length;
    for (let index = 1; index < pairEnd; index += 2) {
      const candidate = v32EvaluateScalar(args[index], context, depth + 1);
      if (v32IsError(candidate)) return { error: candidate };
      const equal = v32ValuesEqual(expression, candidate);
      if (v32IsError(equal)) return { error: equal };
      if (equal) return { output: v32SelectedBranch(args[index + 1], context, depth + 1) };
    }
    return hasDefault
      ? { output: v32SelectedBranch(args[args.length - 1], context, depth + 1) }
      : { error: '#N/A' };
  }
  if (name === 'CHOOSE') {
    if (args.length < 2 || !args[0]) return { error: '#VALUE!' };
    const index = v32EvaluateScalar(args[0], context, depth + 1);
    if (v32IsError(index)) return { error: index };
    const numeric = typeof index === 'number' ? index : (typeof index === 'string' && index.trim() !== '' ? Number(index) : NaN);
    if (!Number.isFinite(numeric)) return { error: '#VALUE!' };
    const selected = Math.trunc(numeric);
    if (selected < 1 || selected >= args.length) return { error: '#VALUE!' };
    return { output: v32SelectedBranch(args[selected], context, depth + 1) };
  }
  if (name === 'IFNA') {
    if (args.length !== 2 || !args[0] || !args[1]) return { error: '#VALUE!' };
    const value = v32EvaluateScalar(args[0], context, depth + 1);
    if (typeof value === 'string' && /^#N\/A$/i.test(value)) {
      const fallback = v32EvaluateScalar(args[1], context, depth + 1);
      return v32IsError(fallback) ? { error: fallback } : { output: v32Serialize(fallback) };
    }
    return v32IsError(value) ? { error: value } : { output: v32Serialize(value) };
  }
  if (name === 'XOR') {
    if (args.length < 1) return { error: '#VALUE!' };
    let trueCount = 0;
    for (const argument of args) {
      const logical = v32ToLogical(v32EvaluateScalar(argument, context, depth + 1));
      if (v32IsError(logical)) return { error: logical };
      if (logical) trueCount++;
    }
    return { output: trueCount % 2 === 1 ? 'TRUE' : 'FALSE' };
  }
  return { error: '#NOM?' };
}
function v32RewriteCalls(source, context, depth = 0) {
  if (depth > V32_MAX_FORMULA_DEPTH) return { error: '#NOMBRE!' };
  let output = '', index = 0, quoted = false;
  while (index < source.length) {
    const character = source[index];
    if (character === '"') {
      output += character;
      if (quoted && source[index + 1] === '"') { output += '"'; index += 2; continue; }
      quoted = !quoted; index++; continue;
    }
    if (!quoted && /[A-Za-z_]/.test(character) && (index === 0 || !/[A-Za-z0-9_.]/.test(source[index - 1]))) {
      const match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(source.slice(index));
      if (match) {
        const token = match[0], canonical = V32_SPECIAL[token.toUpperCase()];
        let opening = index + token.length;
        while (/\s/.test(source[opening] || '')) opening++;
        if (source[opening] === '(') {
          const closing = v32FindCallEnd(source, opening);
          if (closing < 0) return { error: '#FORMULE!' };
          const args = v32SplitArguments(source.slice(opening + 1, closing));
          if (!args || args.length > V32_MAX_ARGUMENTS) return { error: '#VALUE!' };
          if (canonical) {
            const result = v32RewriteSpecial(canonical, args, context, depth + 1);
            if (result.error) return result;
            output += result.output;
          } else {
            const rewrittenArgs = [];
            for (const argument of args) {
              const rewritten = v32RewriteCalls(argument, context, depth + 1);
              if (rewritten.error) return rewritten;
              rewrittenArgs.push(rewritten.output);
            }
            output += `${token}(${rewrittenArgs.join(';')})`;
          }
          index = closing + 1; continue;
        }
      }
    }
    output += character; index++;
  }
  return { output };
}
function v32ResolveCell(row, column, context) {
  if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
  const key = `${row}:${column}`;
  if (context.resolved.has(key)) return context.grid[row]?.[column] ?? '';
  if (context.active.has(key)) {
    if (!context.grid[row]) context.grid[row] = [];
    context.grid[row][column] = '#CYCLE!'; context.resolved.add(key);
    return '#CYCLE!';
  }
  if (context.visited.size >= V32_MAX_RANGE_CELLS) return '#NOMBRE!';
  context.visited.add(key);
  const raw = context.sourceGrid[row]?.[column] ?? '';
  if (typeof raw !== 'string' || !raw.startsWith('=')) {
    if (!context.grid[row]) context.grid[row] = [];
    context.grid[row][column] = raw; context.resolved.add(key);
    return raw;
  }
  if (context.active.size >= V32_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  context.active.add(key);
  const rewritten = v32RewriteCalls(raw.slice(1), context, context.active.size);
  let value = rewritten.error || v32EvaluateBase(rewritten.output, context);
  context.active.delete(key);
  if (!context.grid[row]) context.grid[row] = [];
  context.grid[row][column] = value; context.resolved.add(key);
  return value;
}
function v32CreateContext(grid, options = {}) {
  const sourceGrid = options.sourceGrid || (Array.isArray(grid) ? grid : []);
  const working = Array.isArray(grid) ? grid.map(row => Array.isArray(row) ? row.slice() : []) : [];
  return {
    grid: working, sourceGrid,
    active: new Set(options.activeRefs instanceof Set ? options.activeRefs : []),
    resolved: new Set(), visited: new Set()
  };
}

export function evaluateJacopoFormulaV32(input, grid, options = {}) {
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const context = v32CreateContext(grid, options);
  const rewritten = v32RewriteCalls(source.slice(1), context, 0);
  if (rewritten.error) return rewritten.error;
  return v32EvaluateBase(rewritten.output, context);
}

export function jacopoFormulaToExcelV32(formula, baseFormatter = jacopoFormulaToExcelV31) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatter === 'function' ? baseFormatter : jacopoFormulaToExcelV31)(formula);
  let output = '', index = 0, quoted = false;
  while (index < base.length) {
    const character = base[index];
    if (character === '"') {
      output += character;
      if (quoted && base[index + 1] === '"') { output += '"'; index += 2; continue; }
      quoted = !quoted; index++; continue;
    }
    if (!quoted && /[A-Za-z_]/.test(character) && (index === 0 || !/[A-Za-z0-9_.]/.test(base[index - 1]))) {
      const match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(base.slice(index));
      if (match) {
        const token = match[0];
        let look = index + token.length;
        while (/\s/.test(base[look] || '')) look++;
        output += base[look] === '(' ? (V32_TO_EXCEL[token.toUpperCase()] || token) : token;
        index += token.length; continue;
      }
    }
    output += character; index++;
  }
  return output;
}
