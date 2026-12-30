/* Jacopo OS Portal V19 — fonctions de recherche du Tableur et raccourcis réels des applications. */
export const JACOPO_V19_VERSION = '19.0.0';
export const JACOPO_V19_CACHE = 'jacopo-os-v19-shell';

const MAX_ROWS = 10000;
const MAX_COLUMNS = 200;
const MAX_LOOKUP_RANGE_CELLS = 250000;

function parseCellAddress(address) {
  const match = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i.exec(String(address || '').trim());
  if (!match) return null;
  let column = 0;
  for (const letter of match[1].toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64;
  const row = Number(match[2]);
  if (row < 1 || row > MAX_ROWS || column < 1 || column > MAX_COLUMNS) return null;
  return { row: row - 1, column: column - 1 };
}

function parseRangeAddress(address) {
  const parts = String(address || '').split(':');
  if (parts.length > 2) return null;
  const start = parseCellAddress(parts[0]);
  const end = parseCellAddress(parts[1] || parts[0]);
  if (!start || !end) return null;
  const range = {
    rowStart: Math.min(start.row, end.row),
    rowEnd: Math.max(start.row, end.row),
    columnStart: Math.min(start.column, end.column),
    columnEnd: Math.max(start.column, end.column)
  };
  const cells = (range.rowEnd - range.rowStart + 1) * (range.columnEnd - range.columnStart + 1);
  return cells <= MAX_LOOKUP_RANGE_CELLS ? range : null;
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
    }
    current += character;
  }
  if (quoted || depth !== 0) return null;
  if (current.trim() || source.trim()) args.push(current.trim());
  return args;
}

function parseCall(source) {
  const match = /^([A-Z_.]+)\s*\(([\s\S]*)\)$/i.exec(String(source || '').trim());
  if (!match) return null;
  return { name: match[1].toLocaleUpperCase('fr'), args: splitArguments(match[2]) };
}

function sameValue(left, right) {
  if (left === null || left === undefined) left = '';
  if (right === null || right === undefined) right = '';
  const leftText = String(left).trim(), rightText = String(right).trim();
  const leftNumber = Number(leftText), rightNumber = Number(rightText);
  if (leftText !== '' && rightText !== '' && Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) return leftNumber === rightNumber;
  return leftText.toLocaleLowerCase('fr') === rightText.toLocaleLowerCase('fr');
}

function compareValue(left, right) {
  const a = Number(left), b = Number(right);
  if (String(left ?? '').trim() !== '' && String(right ?? '').trim() !== '' && Number.isFinite(a) && Number.isFinite(b)) return a - b;
  return String(left ?? '').localeCompare(String(right ?? ''), 'fr', { numeric: true, sensitivity: 'base' });
}

function isApproximate(value, fallback = true) {
  if (value === undefined) return fallback;
  const normalized = String(value).trim().toLocaleUpperCase('fr');
  return !['FAUX', 'FALSE', '0', 'NON'].includes(normalized);
}

/**
 * Évalue les fonctions de recherche V19 puis délègue les autres formules à l'évaluateur historique.
 * Les plages sont bornées et les références sont lues sans exécuter de code arbitraire.
 */
export function evaluateJacopoFormulaV19(input, grid, baseEvaluator, options = {}) {
  if (typeof baseEvaluator !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const activeRefs = options.activeRefs instanceof Set ? options.activeRefs : new Set();

  const evaluateCell = (row, column) => {
    if (row < 0 || column < 0 || row >= MAX_ROWS || column >= MAX_COLUMNS) return '#REF!';
    const key = `${row}:${column}`;
    if (activeRefs.has(key)) return '#CYCLE!';
    const raw = grid?.[row]?.[column] ?? '';
    if (typeof raw !== 'string' || !raw.startsWith('=')) return raw;
    activeRefs.add(key);
    const value = evaluateFormula(raw, activeRefs);
    activeRefs.delete(key);
    return value;
  };

  const evaluateAtom = (argument, refs) => {
    const value = String(argument ?? '').trim();
    if (!value) return '';
    if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) return value.slice(1, -1).replace(/""/g, '"');
    if (/^(VRAI|TRUE)$/i.test(value)) return true;
    if (/^(FAUX|FALSE)$/i.test(value)) return false;
    if (/^\$?[A-Z]{1,3}\$?\d+$/i.test(value)) {
      const address = parseCellAddress(value);
      return address ? evaluateCell(address.row, address.column) : '#REF!';
    }
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:E[+-]?\d+)?$/i.test(value)) return Number(value);
    if (/^[A-Z_.]+\s*\(/i.test(value)) return evaluateFormula(`=${value}`, refs);
    return baseEvaluator(`=${value}`, grid, { activeRefs: refs });
  };

  const readRange = argument => {
    const range = parseRangeAddress(argument);
    if (!range) return null;
    return {
      ...range,
      rows: range.rowEnd - range.rowStart + 1,
      columns: range.columnEnd - range.columnStart + 1,
      get(row, column) { return evaluateCell(range.rowStart + row, range.columnStart + column); }
    };
  };

  const findMatch = (needle, values, matchType) => {
    if (matchType === 0) return values.findIndex(value => sameValue(value, needle));
    if (matchType === -1) {
      let found = -1;
      values.forEach((value, index) => { if (compareValue(value, needle) >= 0 && (found < 0 || compareValue(value, values[found]) < 0)) found = index; });
      return found;
    }
    let found = -1;
    values.forEach((value, index) => { if (compareValue(value, needle) <= 0 && (found < 0 || compareValue(value, values[found]) > 0)) found = index; });
    return found;
  };

  const evaluateFormula = (formula, refs) => {
    const body = String(formula || '').trim().replace(/^=/, '');
    const call = parseCall(body);
    if (!call || !call.args) return baseEvaluator(formula, grid, { activeRefs: refs });
    const { name, args } = call;

    if (name === 'INDEX') {
      if (args.length < 2 || args.length > 3) return '#N/A';
      const range = readRange(args[0]);
      if (!range) return '#REF!';
      const row = Math.trunc(Number(evaluateAtom(args[1], refs)));
      const column = args.length > 2 ? Math.trunc(Number(evaluateAtom(args[2], refs))) : 1;
      if (!Number.isFinite(row) || !Number.isFinite(column) || row < 1 || column < 1 || row > range.rows || column > range.columns) return '#REF!';
      return range.get(row - 1, column - 1);
    }

    if (name === 'EQUIV' || name === 'MATCH') {
      if (args.length < 2 || args.length > 3) return '#N/A';
      const range = readRange(args[1]);
      if (!range || (range.rows > 1 && range.columns > 1)) return '#N/A';
      const needle = evaluateAtom(args[0], refs);
      const type = args.length > 2 ? Math.trunc(Number(evaluateAtom(args[2], refs))) : 1;
      if (![0, 1, -1].includes(type)) return '#N/A';
      const values = Array.from({ length: Math.max(range.rows, range.columns) }, (_, index) => range.rows > 1 ? range.get(index, 0) : range.get(0, index));
      const found = findMatch(needle, values, type);
      return found < 0 ? '#N/A' : found + 1;
    }

    if (name === 'RECHERCHEV' || name === 'VLOOKUP') {
      if (args.length < 3 || args.length > 4) return '#N/A';
      const range = readRange(args[1]);
      const column = Math.trunc(Number(evaluateAtom(args[2], refs)));
      if (!range || !Number.isFinite(column) || column < 1 || column > range.columns) return '#REF!';
      const needle = evaluateAtom(args[0], refs), approximate = isApproximate(args.length > 3 ? evaluateAtom(args[3], refs) : undefined);
      const values = Array.from({ length: range.rows }, (_, index) => range.get(index, 0));
      const found = findMatch(needle, values, approximate ? 1 : 0);
      return found < 0 ? '#N/A' : range.get(found, column - 1);
    }

    if (name === 'RECHERCHEH' || name === 'HLOOKUP') {
      if (args.length < 3 || args.length > 4) return '#N/A';
      const range = readRange(args[1]);
      const row = Math.trunc(Number(evaluateAtom(args[2], refs)));
      if (!range || !Number.isFinite(row) || row < 1 || row > range.rows) return '#REF!';
      const needle = evaluateAtom(args[0], refs), approximate = isApproximate(args.length > 3 ? evaluateAtom(args[3], refs) : undefined);
      const values = Array.from({ length: range.columns }, (_, index) => range.get(0, index));
      const found = findMatch(needle, values, approximate ? 1 : 0);
      return found < 0 ? '#N/A' : range.get(row - 1, found);
    }

    return baseEvaluator(formula, grid, { activeRefs: refs });
  };

  return evaluateFormula(source, activeRefs);
}


export function jacopoFormulaToExcelV19(formula, baseFormatter) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = typeof baseFormatter === 'function' ? baseFormatter(formula) : formula;
  const aliases = { RECHERCHEV: 'VLOOKUP', RECHERCHEH: 'HLOOKUP', EQUIV: 'MATCH', VRAI: 'TRUE', FAUX: 'FALSE' };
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
        const token = match[0], key = token.toLocaleUpperCase('en-US');
        let look = index + token.length;
        while (/\s/.test(base[look] || '')) look++;
        output += aliases[key] && (base[look] === '(' || ['VRAI', 'FAUX'].includes(key)) ? aliases[key] : token;
        index += token.length;
        continue;
      }
    }
    output += !quoted && character === ';' ? ',' : character;
    index++;
  }
  return output;
}

const SHORTCUT_DEFINITIONS = Object.freeze([
  { id: 'save', label: 'Enregistrer', key: 's', selectors: ['[data-v6-action="save"]'] },
  { id: 'open', label: 'Ouvrir un fichier', key: 'o', selectors: ['[data-v6-action="open"]'] },
  { id: 'new', label: 'Créer un document', key: 'n', selectors: ['[data-v6-action="new"]'] },
  { id: 'print', label: 'Imprimer / PDF', key: 'p', selectors: ['[data-v6-action="print"]', '[data-v10-print]'] },
  { id: 'undo', label: 'Annuler', key: 'z', selectors: ['[data-v10-undo]', '[data-v11-draw-undo]', '[data-v11-photo-undo]'] },
  { id: 'redo', label: 'Rétablir', key: 'z', selectors: ['[data-v10-redo]', '[data-v11-draw-redo]', '[data-v11-photo-redo]'] }
]);

export function resolveWorkspaceShortcutV19(event, availableActions = []) {
  const value = event || {};
  if (!(value.metaKey || value.ctrlKey) || value.altKey) return null;
  const key = String(value.key || '').toLocaleLowerCase('fr');
  const available = new Set(Array.isArray(availableActions) ? availableActions : []);
  let action = null;
  if (key === 's' && !value.shiftKey) action = 'save';
  else if (key === 'o' && !value.shiftKey) action = 'open';
  else if (key === 'n' && !value.shiftKey) action = 'new';
  else if (key === 'p' && !value.shiftKey) action = 'print';
  else if (key === 'z') action = value.shiftKey ? 'redo' : 'undo';
  else if (key === 'y' && !value.shiftKey) action = 'redo';
  return action && available.has(action) ? action : null;
}

export function workspaceShortcutCatalogV19(availableActions = [], platform = 'other') {
  const available = new Set(Array.isArray(availableActions) ? availableActions : []);
  const modifier = platform === 'mac' ? '⌘' : 'Ctrl';
  const shortcuts = [{ id: 'palette', label: 'Palette globale', keys: platform === 'mac' ? '⌘ ⇧ K' : 'Ctrl + Maj + K', scope: 'Système' }];
  for (const definition of SHORTCUT_DEFINITIONS) {
    if (!available.has(definition.id)) continue;
    let keys = `${modifier} + ${definition.key.toUpperCase()}`;
    if (definition.id === 'redo') keys = `${modifier} + Maj + Z / ${modifier} + Y`;
    shortcuts.push({ id: definition.id, label: definition.label, keys, scope: 'Application active' });
  }
  return shortcuts;
}

export function workspaceShortcutDefinitionsV19() {
  return SHORTCUT_DEFINITIONS.map(definition => ({ ...definition, selectors: [...definition.selectors] }));
}
