import {
  evaluateJacopoFormulaV31
} from './v31-workspace.js?v=34.0';
import {
  JACOPO_V33_FORMULA_GUIDE,
  jacopoFormulaToExcelV33
} from './v33-workspace.js?v=34.0';
import { evaluateJacopoFormulaV30 } from './v30-workspace.js?v=34.0';
import { evaluateJacopoFormulaV20 } from './v20-workspace.js?v=34.0';
import { evaluateJacopoFormulaV19 } from './v19-workspace.js?v=34.0';
import { evaluateJacopoFormulaV15 } from './v15-workspace.js?v=34.0';

export const JACOPO_V34_VERSION = '34.0.0';
export const JACOPO_V34_CACHE = 'jacopo-os-v34-shell';
export const V34_MAX_RANGE_CELLS = 250000;
export const V34_MAX_FORMULA_DEPTH = 64;
export const V34_MAX_ARGUMENTS = 255;

const V34_SPECIAL = Object.freeze({
  TEMPS: 'TIME', TIME: 'TIME',
  JOURS: 'DAYS', DAYS: 'DAYS',
  'NO.SEMAINE.ISO': 'ISOWEEKNUM', ISOWEEKNUM: 'ISOWEEKNUM',
  HEURE: 'HOUR', HOUR: 'HOUR',
  MINUTE: 'MINUTE',
  SECONDE: 'SECOND', SECOND: 'SECOND',
  DATEVAL: 'DATEVALUE', DATEVALUE: 'DATEVALUE',
  TEMPSVAL: 'TIMEVALUE', TIMEVALUE: 'TIMEVALUE',
  SI: 'IF', IF: 'IF',
  'SI.CONDITIONS': 'IFS', IFS: 'IFS',
  'SI.MULTIPLE': 'SWITCH', SWITCH: 'SWITCH',
  CHOISIR: 'CHOOSE', CHOOSE: 'CHOOSE',
  'SI.NON.DISP': 'IFNA', IFNA: 'IFNA',
  'OU.EXCLUSIF': 'XOR', XOR: 'XOR',
  ESTVIDE: 'ISBLANK', ISBLANK: 'ISBLANK',
  MAJUSCULE: 'UPPER', UPPER: 'UPPER',
  MINUSCULE: 'LOWER', LOWER: 'LOWER',
  SUPPRESPACE: 'TRIM', TRIM: 'TRIM',
  NBCAR: 'LEN', LEN: 'LEN',
  GAUCHE: 'LEFT', LEFT: 'LEFT',
  DROITE: 'RIGHT', RIGHT: 'RIGHT',
  STXT: 'MID', MID: 'MID',
  CHERCHE: 'SEARCH', SEARCH: 'SEARCH',
  TROUVE: 'FIND', FIND: 'FIND',
  SUBSTITUE: 'SUBSTITUTE', SUBSTITUTE: 'SUBSTITUTE'
});
const V34_TO_EXCEL = Object.freeze({
  TEMPS: 'TIME', JOURS: 'DAYS', 'NO.SEMAINE.ISO': 'ISOWEEKNUM',
  HEURE: 'HOUR', SECONDE: 'SECOND', DATEVAL: 'DATEVALUE', TEMPSVAL: 'TIMEVALUE',
  'SI.CONDITIONS': 'IFS', IFS: 'IFS',
  'SI.MULTIPLE': 'SWITCH', SWITCH: 'SWITCH',
  CHOISIR: 'CHOOSE', CHOOSE: 'CHOOSE',
  'SI.NON.DISP': 'IFNA', IFNA: 'IFNA',
  'OU.EXCLUSIF': 'XOR', XOR: 'XOR',
  ESTVIDE: 'ISBLANK', ISBLANK: 'ISBLANK',
  MAJUSCULE: 'UPPER', UPPER: 'UPPER',
  MINUSCULE: 'LOWER', LOWER: 'LOWER',
  SUPPRESPACE: 'TRIM', TRIM: 'TRIM',
  NBCAR: 'LEN', LEN: 'LEN',
  GAUCHE: 'LEFT', LEFT: 'LEFT',
  DROITE: 'RIGHT', RIGHT: 'RIGHT',
  STXT: 'MID', MID: 'MID',
  CHERCHE: 'SEARCH', SEARCH: 'SEARCH',
  TROUVE: 'FIND', FIND: 'FIND',
  SUBSTITUE: 'SUBSTITUTE', SUBSTITUTE: 'SUBSTITUTE'
});
const V34_ERROR_PATTERN = /^#(?:CYCLE|REF|DIV\/0|VALUE|VALEUR|NOM|FORMULE|NOMBRE|N\/A|NUM|NULL)/i;
const V34_CELL_PATTERN = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/i;
const V34_RANGE_PATTERN = /^\$?[A-Z]{1,3}\$?\d{1,5}(?::\$?[A-Z]{1,3}\$?\d{1,5})?$/i;

export const JACOPO_V34_FORMULA_GUIDE = Object.freeze([
  ...JACOPO_V33_FORMULA_GUIDE,
  {
    name: 'TEMPS', excel: 'TIME', syntax: '=TEMPS(heures;minutes;secondes)',
    category: 'Dates et heures',
    description: 'Convertit des heures, minutes et secondes en fraction de journée. Les valeurs positives au-delà de leurs bornes sont normalisées sur 24 heures.',
    example: '=TEMPS(14;30;0)'
  },
  {
    name: 'HEURE', excel: 'HOUR', syntax: '=HEURE(no_de_série)',
    category: 'Dates et heures',
    description: 'Extrait l’heure (de 0 à 23) d’une valeur horaire ou d’une date avec heure.',
    example: '=HEURE(TEMPS(14;30;0))'
  },
  {
    name: 'MINUTE', excel: 'MINUTE', syntax: '=MINUTE(no_de_série)',
    category: 'Dates et heures',
    description: 'Extrait les minutes (de 0 à 59) d’une valeur horaire ou d’une date avec heure.',
    example: '=MINUTE(TEMPS(14;30;45))'
  },
  {
    name: 'SECONDE', excel: 'SECOND', syntax: '=SECONDE(no_de_série)',
    category: 'Dates et heures',
    description: 'Extrait les secondes (de 0 à 59) d’une valeur horaire ou d’une date avec heure.',
    example: '=SECONDE(TEMPS(14;30;45))'
  },
  {
    name: 'JOURS', excel: 'DAYS', syntax: '=JOURS(date_fin;date_début)',
    category: 'Dates et heures',
    description: 'Calcule le nombre de jours calendaires entre deux dates, sans compter la partie horaire.',
    example: '=JOURS(DATE(2025;1;10);DATE(2025;1;1))'
  },
  {
    name: 'NO.SEMAINE.ISO', excel: 'ISOWEEKNUM', syntax: '=NO.SEMAINE.ISO(date)',
    category: 'Dates et heures',
    description: 'Renvoie le numéro de semaine ISO 8601 (semaine commençant le lundi, semaine 1 contenant le premier jeudi).',
    example: '=NO.SEMAINE.ISO(DATE(2025;1;1))'
  },
  {
    name: 'DATEVAL', excel: 'DATEVALUE', syntax: '=DATEVAL(texte_date)',
    category: 'Dates et heures',
    description: 'Convertit une date ISO (AAAA-MM-JJ) ou française (JJ/MM/AAAA) en numéro de série du classeur.',
    example: '=DATEVAL("31/12/2025")'
  },
  {
    name: 'TEMPSVAL', excel: 'TIMEVALUE', syntax: '=TEMPSVAL(texte_heure)',
    category: 'Dates et heures',
    description: 'Convertit une heure HH:MM[:SS] ou AM/PM en fraction de journée.',
    example: '=TEMPSVAL("14:30:45")'
  },
  { name: 'MAJUSCULE', excel: 'UPPER', syntax: '=MAJUSCULE(texte)', category: 'Texte', description: 'Convertit un texte en majuscules selon les règles linguistiques françaises.', example: '=MAJUSCULE("Jacopo OS")' },
  { name: 'MINUSCULE', excel: 'LOWER', syntax: '=MINUSCULE(texte)', category: 'Texte', description: 'Convertit un texte en minuscules selon les règles linguistiques françaises.', example: '=MINUSCULE("JACOPO OS")' },
  { name: 'SUPPRESPACE', excel: 'TRIM', syntax: '=SUPPRESPACE(texte)', category: 'Texte', description: 'Supprime les espaces en début et fin et réduit les espaces ASCII répétés à un seul espace.', example: '=SUPPRESPACE("  Jacopo   OS  ")' },
  { name: 'NBCAR', excel: 'LEN', syntax: '=NBCAR(texte)', category: 'Texte', description: 'Compte les unités de code UTF-16 du texte, comme la fonction LEN du tableur.', example: '=NBCAR("Jacopo")' },
  { name: 'GAUCHE', excel: 'LEFT', syntax: '=GAUCHE(texte;[no_caractères])', category: 'Texte', description: 'Renvoie les premiers caractères d’un texte ; le nombre par défaut est 1.', example: '=GAUCHE("Jacopo OS";6)' },
  { name: 'DROITE', excel: 'RIGHT', syntax: '=DROITE(texte;[no_caractères])', category: 'Texte', description: 'Renvoie les derniers caractères d’un texte ; le nombre par défaut est 1.', example: '=DROITE("Jacopo OS";2)' },
  { name: 'STXT', excel: 'MID', syntax: '=STXT(texte;no_départ;no_caractères)', category: 'Texte', description: 'Extrait une portion de texte à partir d’une position qui commence à 1.', example: '=STXT("Jacopo OS";8;2)' },
  { name: 'CHERCHE', excel: 'SEARCH', syntax: '=CHERCHE(texte_cherché;dans_texte;[no_départ])', category: 'Texte avancé', description: 'Recherche un texte sans distinction de casse et renvoie sa position à partir de 1.', example: '=CHERCHE("OS";"Jacopo OS")' },
  { name: 'TROUVE', excel: 'FIND', syntax: '=TROUVE(texte_cherché;dans_texte;[no_départ])', category: 'Texte avancé', description: 'Recherche un texte en respectant la casse et renvoie sa position à partir de 1.', example: '=TROUVE("OS";"Jacopo OS")' },
  { name: 'SUBSTITUE', excel: 'SUBSTITUTE', syntax: '=SUBSTITUE(texte;ancien_texte;nouveau_texte;[no_occurrence])', category: 'Texte avancé', description: 'Remplace toutes les occurrences d’un texte, ou uniquement l’occurrence indiquée.', example: '=SUBSTITUE("A-B-A";"A";"X";2)' }
]);

function v34IsError(value) {
  return typeof value === 'string' && V34_ERROR_PATTERN.test(value);
}
function v34ColumnNumber(label) {
  let value = 0;
  for (const character of label.toUpperCase()) value = value * 26 + character.charCodeAt(0) - 64;
  return value;
}
function v34ParseCell(address) {
  const match = V34_CELL_PATTERN.exec(String(address || '').trim());
  if (!match) return null;
  const row = Number(match[2]), column = v34ColumnNumber(match[1]);
  if (row < 1 || row > 10000 || column < 1 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}
function v34ParseRange(address) {
  const text = String(address || '').trim();
  if (!V34_RANGE_PATTERN.test(text)) return null;
  const parts = text.split(':');
  const first = v34ParseCell(parts[0]), last = v34ParseCell(parts[1] || parts[0]);
  if (!first || !last) return { error: '#REF!' };
  const rowStart = Math.min(first.row, last.row), rowEnd = Math.max(first.row, last.row);
  const columnStart = Math.min(first.column, last.column), columnEnd = Math.max(first.column, last.column);
  const rows = rowEnd - rowStart + 1, columns = columnEnd - columnStart + 1;
  const cells = rows * columns;
  if (cells > V34_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
  return { rowStart, rowEnd, columnStart, columnEnd, rows, columns, cells };
}
function v34SplitArguments(source) {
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
function v34FindCallEnd(source, openingIndex) {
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
function v34ExtractReferences(formula) {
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
    const range = v34ParseRange(match[0]);
    if (!range) return { error: '#REF!' };
    if (range.error) return { error: range.error };
    const cells = [];
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      for (let column = range.columnStart; column <= range.columnEnd; column++) {
        const key = `${row}:${column}`;
        if (seen.has(key)) continue;
        seen.add(key); cells.push([row, column]);
        if (++total > V34_MAX_RANGE_CELLS) return { error: '#NOMBRE!' };
      }
    }
    references.push({ range, cells });
  }
  return { references, total };
}
function v34Serialize(value) {
  if (v34IsError(value)) return value;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '#NOMBRE!';
  if (value === null || typeof value === 'undefined') return '""';
  return `"${String(value).replace(/"/g, '""')}"`;
}
function v34ToLogical(value) {
  if (v34IsError(value)) return value;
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
function v34ValuesEqual(left, right) {
  if (v34IsError(left)) return left;
  if (v34IsError(right)) return right;
  if ((left === '' || left === null || typeof left === 'undefined') && (right === '' || right === null || typeof right === 'undefined')) return true;
  if (typeof left !== typeof right) return false;
  if (typeof left === 'string') return left.toLocaleLowerCase('fr-FR') === right.toLocaleLowerCase('fr-FR');
  return left === right;
}
function v34EvaluateBase(expression, context) {
  const references = v34ExtractReferences(expression);
  if (references.error) return references.error;
  for (const reference of references.references) {
    for (const [row, column] of reference.cells) {
      const value = v34ResolveCell(row, column, context);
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
function v34EvaluateScalar(expression, context, depth = 0) {
  if (depth > V34_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  const text = String(expression ?? '').trim();
  if (!text) return '';
  const cell = v34ParseCell(text);
  if (cell) return v34ResolveCell(cell.row, cell.column, context);
  if (v34ParseRange(text)) return '#VALUE!';
  const rewritten = v34RewriteCalls(text, context, depth + 1);
  if (rewritten.error) return rewritten.error;
  return v34EvaluateBase(rewritten.output, context);
}
function v34SelectedBranch(expression, context, depth) {
  if (expression === undefined || expression === null || expression.trim() === '') return 'FALSE';
  const rewritten = v34RewriteCalls(expression, context, depth + 1);
  if (rewritten.error) return rewritten.error;
  return `(${rewritten.output})`;
}
const V34_DAY_MS = 86400000;
const V34_EPOCH_MS = Date.UTC(1899, 11, 30);
function v34Number(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return NaN;
}
function v34DateFromSerial(value) {
  const serial = v34Number(value);
  if (!Number.isFinite(serial) || serial < 0 || serial > 2958465) return null;
  const date = new Date(V34_EPOCH_MS + Math.floor(serial) * V34_DAY_MS);
  return Number.isNaN(date.getTime()) ? null : date;
}
function v34DateToSerial(year, month, day) {
  const normalizedYear = year >= 0 && year < 1900 ? year + 1900 : year;
  if (![normalizedYear, month, day].every(Number.isFinite) || normalizedYear < 1900 || normalizedYear > 9999) return NaN;
  const date = new Date(Date.UTC(normalizedYear, month - 1, day));
  if (Number.isNaN(date.getTime()) || date.getUTCFullYear() !== normalizedYear || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return NaN;
  return (date.getTime() - V34_EPOCH_MS) / V34_DAY_MS;
}
function v34ParseDateText(value) {
  const text = String(value ?? '').trim();
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (match) return v34DateToSerial(Number(match[1]), Number(match[2]), Number(match[3]));
  match = /^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/.exec(text);
  if (!match) return NaN;
  return v34DateToSerial(Number(match[3]), Number(match[2]), Number(match[1]));
}
function v34ParseTimeText(value) {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d+))?)?\s*(AM|PM)?$/i.exec(String(value ?? '').trim());
  if (!match) return NaN;
  let hour = Number(match[1]);
  const minute = Number(match[2]), second = Number(match[3] || 0);
  const fraction = match[4] ? Number(`0.${match[4]}`) : 0;
  const meridiem = (match[5] || '').toUpperCase();
  if (minute > 59 || second > 59 || (!meridiem && hour > 23) || (meridiem && hour > 12)) return NaN;
  if (meridiem) { if (hour < 1) return NaN; hour = (hour % 12) + (meridiem === 'PM' ? 12 : 0); }
  return (hour * 3600 + minute * 60 + second + fraction) / 86400;
}
function v34IsoWeek(date) {
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil((((date - yearStart) / V34_DAY_MS) + 1) / 7);
}
function v34EvalArgs(args, context, depth) {
  const values = [];
  for (const argument of args) {
    if (!argument.trim()) return { error: '#VALUE!' };
    const value = v34EvaluateScalar(argument, context, depth + 1);
    if (v34IsError(value)) return { error: value };
    values.push(value);
  }
  return { values };
}
function v34DateTimeResult(name, args, context, depth) {
  const expected = name === 'TIME' ? 3 : name === 'DAYS' ? 2 : 1;
  if (args.length !== expected) return { error: '#VALUE!' };
  const evaluated = v34EvalArgs(args, context, depth);
  if (evaluated.error) return evaluated;
  const values = evaluated.values;
  if (name === 'TIME') {
    const parts = values.map(v34Number);
    if (parts.some(value => !Number.isFinite(value) || value < 0)) return { error: '#NUM!' };
    const seconds = Math.trunc(parts[0]) * 3600 + Math.trunc(parts[1]) * 60 + Math.trunc(parts[2]);
    return { output: String(((seconds % 86400) + 86400) % 86400 / 86400) };
  }
  if (name === 'DAYS') {
    const end = v34Number(values[0]), start = v34Number(values[1]);
    if (![end, start].every(Number.isFinite)) return { error: '#VALUE!' };
    if (end < 0 || start < 0 || end > 2958465 || start > 2958465) return { error: '#NUM!' };
    return { output: String(Math.floor(end) - Math.floor(start)) };
  }
  if (name === 'DATEVALUE') {
    const serial = v34ParseDateText(values[0]);
    return Number.isFinite(serial) ? { output: String(serial) } : { error: '#VALUE!' };
  }
  if (name === 'TIMEVALUE') {
    const fraction = v34ParseTimeText(values[0]);
    return Number.isFinite(fraction) ? { output: String(fraction) } : { error: '#VALUE!' };
  }
  const serial = v34Number(values[0]);
  if (!Number.isFinite(serial) || serial < 0 || serial > 2958465) return { error: '#NUM!' };
  if (name === 'HOUR' || name === 'MINUTE' || name === 'SECOND') {
    const dayFraction = ((serial % 1) + 1) % 1;
    const totalSeconds = Math.floor(dayFraction * 86400 + 0.0000001);
    const result = name === 'HOUR' ? Math.floor(totalSeconds / 3600) : name === 'MINUTE' ? Math.floor(totalSeconds % 3600 / 60) : totalSeconds % 60;
    return { output: String(result) };
  }
  if (name === 'ISOWEEKNUM') {
    const date = v34DateFromSerial(serial);
    return date ? { output: String(v34IsoWeek(date)) } : { error: '#NUM!' };
  }
  return { error: '#NOM?' };
}

function v34TextFunctionResult(name, args, context, depth) {
  const expected = {
    UPPER: [1, 1], LOWER: [1, 1], TRIM: [1, 1], LEN: [1, 1],
    LEFT: [1, 2], RIGHT: [1, 2], MID: [3, 3], SEARCH: [2, 3],
    FIND: [2, 3], SUBSTITUTE: [3, 4]
  }[name];
  if (!expected || args.length < expected[0] || args.length > expected[1]) return { error: '#VALUE!' };
  const evaluated = v34EvalArgs(args, context, depth);
  if (evaluated.error) return evaluated;
  const values = evaluated.values;
  const toText = value => {
    if (value === null || typeof value === 'undefined') return '';
    if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
    if (typeof value === 'number' && !Number.isFinite(value)) return null;
    return String(value);
  };
  const source = toText(values[0]);
  if (source === null) return { error: '#VALUE!' };
  const integer = value => {
    const number = v34Number(value);
    return Number.isFinite(number) && Number.isInteger(number) ? number : NaN;
  };
  const textOutput = value => ({ output: v34Serialize(value) });
  if (name === 'UPPER') return textOutput(source.toLocaleUpperCase('fr-FR'));
  if (name === 'LOWER') return textOutput(source.toLocaleLowerCase('fr-FR'));
  if (name === 'TRIM') return textOutput(source.replace(/^ +| +$/g, '').replace(/ {2,}/g, ' '));
  if (name === 'LEN') return textOutput(source.length);
  if (name === 'LEFT' || name === 'RIGHT') {
    const count = args.length === 1 ? 1 : integer(values[1]);
    if (!Number.isInteger(count) || count < 0 || count > 32767) return { error: '#VALUE!' };
    const result = count === 0 ? '' : name === 'LEFT' ? source.slice(0, count) : source.slice(-count);
    return textOutput(result);
  }
  if (name === 'MID') {
    const start = integer(values[1]), count = integer(values[2]);
    if (!Number.isInteger(start) || !Number.isInteger(count) || start < 1 || count < 0 || count > 32767) return { error: '#VALUE!' };
    return textOutput(source.slice(start - 1, start - 1 + count));
  }
  if (name === 'SEARCH' || name === 'FIND') {
    const needle = toText(values[0]);
    const haystack = toText(values[1]);
    if (needle === null || haystack === null) return { error: '#VALUE!' };
    const start = args.length === 3 ? integer(values[2]) : 1;
    if (!Number.isInteger(start) || start < 1 || start > haystack.length + 1) return { error: '#VALUE!' };
    if (needle === '') return textOutput(start);
    const hay = name === 'SEARCH' ? haystack.toLocaleLowerCase('fr-FR') : haystack;
    const find = name === 'SEARCH' ? needle.toLocaleLowerCase('fr-FR') : needle;
    const index = hay.indexOf(find, start - 1);
    return index < 0 ? { error: '#VALUE!' } : textOutput(index + 1);
  }
  if (name === 'SUBSTITUTE') {
    const oldText = toText(values[1]), newText = toText(values[2]);
    if (oldText === null || newText === null) return { error: '#VALUE!' };
    if (oldText === '') return textOutput(source);
    if (args.length === 3) return textOutput(source.split(oldText).join(newText));
    const occurrence = integer(values[3]);
    if (!Number.isInteger(occurrence) || occurrence < 1) return { error: '#VALUE!' };
    let cursor = 0, seen = 0, output = '';
    while (cursor <= source.length) {
      const index = source.indexOf(oldText, cursor);
      if (index < 0) break;
      seen++;
      output += source.slice(cursor, index);
      if (seen === occurrence) output += newText;
      else output += oldText;
      cursor = index + oldText.length;
    }
    output += source.slice(cursor);
    return textOutput(output);
  }
  return { error: '#NOM?' };
}

function v34RewriteSpecial(name, args, context, depth) {
  if (args.length > V34_MAX_ARGUMENTS || args.some(argument => !argument.trim())) return { error: '#VALUE!' };
  if (['TIME', 'DAYS', 'ISOWEEKNUM', 'HOUR', 'MINUTE', 'SECOND', 'DATEVALUE', 'TIMEVALUE'].includes(name)) return v34DateTimeResult(name, args, context, depth);
  if (['UPPER', 'LOWER', 'TRIM', 'LEN', 'LEFT', 'RIGHT', 'MID', 'SEARCH', 'FIND', 'SUBSTITUTE'].includes(name)) return v34TextFunctionResult(name, args, context, depth);
  if (name === 'ISBLANK') {
    if (args.length !== 1) return { error: '#VALUE!' };
    const cell = v34ParseCell(args[0]);
    if (!cell) return { output: 'FALSE' };
    const raw = context.sourceGrid?.[cell.row]?.[cell.column];
    return { output: raw === '' || raw === null || typeof raw === 'undefined' ? 'TRUE' : 'FALSE' };
  }
  if (name === 'IF') {
    if (args.length < 2 || args.length > 3 || !args[0]) return { error: '#VALUE!' };
    const condition = v34ToLogical(v34EvaluateScalar(args[0], context, depth + 1));
    if (v34IsError(condition)) return { error: condition };
    return { output: v34SelectedBranch(condition ? args[1] : args[2], context, depth + 1) };
  }
  if (name === 'IFS') {
    if (args.length < 2 || args.length % 2 !== 0) return { error: '#VALUE!' };
    for (let index = 0; index < args.length; index += 2) {
      if (!args[index]) return { error: '#VALUE!' };
      const condition = v34ToLogical(v34EvaluateScalar(args[index], context, depth + 1));
      if (v34IsError(condition)) return { error: condition };
      if (condition) return { output: v34SelectedBranch(args[index + 1], context, depth + 1) };
    }
    return { error: '#N/A' };
  }
  if (name === 'SWITCH') {
    if (args.length < 3) return { error: '#VALUE!' };
    const expression = v34EvaluateScalar(args[0], context, depth + 1);
    if (v34IsError(expression)) return { error: expression };
    const hasDefault = args.length % 2 === 0;
    const pairEnd = hasDefault ? args.length - 1 : args.length;
    for (let index = 1; index < pairEnd; index += 2) {
      const candidate = v34EvaluateScalar(args[index], context, depth + 1);
      if (v34IsError(candidate)) return { error: candidate };
      const equal = v34ValuesEqual(expression, candidate);
      if (v34IsError(equal)) return { error: equal };
      if (equal) return { output: v34SelectedBranch(args[index + 1], context, depth + 1) };
    }
    return hasDefault
      ? { output: v34SelectedBranch(args[args.length - 1], context, depth + 1) }
      : { error: '#N/A' };
  }
  if (name === 'CHOOSE') {
    if (args.length < 2 || !args[0]) return { error: '#VALUE!' };
    const index = v34EvaluateScalar(args[0], context, depth + 1);
    if (v34IsError(index)) return { error: index };
    const numeric = typeof index === 'number' ? index : (typeof index === 'string' && index.trim() !== '' ? Number(index) : NaN);
    if (!Number.isFinite(numeric)) return { error: '#VALUE!' };
    const selected = Math.trunc(numeric);
    if (selected < 1 || selected >= args.length) return { error: '#VALUE!' };
    return { output: v34SelectedBranch(args[selected], context, depth + 1) };
  }
  if (name === 'IFNA') {
    if (args.length !== 2 || !args[0] || !args[1]) return { error: '#VALUE!' };
    const value = v34EvaluateScalar(args[0], context, depth + 1);
    if (typeof value === 'string' && /^#N\/A$/i.test(value)) {
      const fallback = v34EvaluateScalar(args[1], context, depth + 1);
      return v34IsError(fallback) ? { error: fallback } : { output: v34Serialize(fallback) };
    }
    return v34IsError(value) ? { error: value } : { output: v34Serialize(value) };
  }
  if (name === 'XOR') {
    if (args.length < 1) return { error: '#VALUE!' };
    let trueCount = 0;
    for (const argument of args) {
      const logical = v34ToLogical(v34EvaluateScalar(argument, context, depth + 1));
      if (v34IsError(logical)) return { error: logical };
      if (logical) trueCount++;
    }
    return { output: trueCount % 2 === 1 ? 'TRUE' : 'FALSE' };
  }
  return { error: '#NOM?' };
}
function v34RewriteCalls(source, context, depth = 0) {
  if (depth > V34_MAX_FORMULA_DEPTH) return { error: '#NOMBRE!' };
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
        const token = match[0], canonical = V34_SPECIAL[token.toUpperCase()];
        let opening = index + token.length;
        while (/\s/.test(source[opening] || '')) opening++;
        if (source[opening] === '(') {
          const closing = v34FindCallEnd(source, opening);
          if (closing < 0) return { error: '#FORMULE!' };
          const args = v34SplitArguments(source.slice(opening + 1, closing));
          if (!args || args.length > V34_MAX_ARGUMENTS) return { error: '#VALUE!' };
          if (canonical) {
            const result = v34RewriteSpecial(canonical, args, context, depth + 1);
            if (result.error) return result;
            output += result.output;
          } else {
            const rewrittenArgs = [];
            for (const argument of args) {
              const rewritten = v34RewriteCalls(argument, context, depth + 1);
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
function v34ResolveCell(row, column, context) {
  if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
  const key = `${row}:${column}`;
  if (context.resolved.has(key)) return context.grid[row]?.[column] ?? '';
  if (context.active.has(key)) {
    if (!context.grid[row]) context.grid[row] = [];
    context.grid[row][column] = '#CYCLE!'; context.resolved.add(key);
    return '#CYCLE!';
  }
  if (context.visited.size >= V34_MAX_RANGE_CELLS) return '#NOMBRE!';
  context.visited.add(key);
  const raw = context.sourceGrid[row]?.[column] ?? '';
  if (typeof raw !== 'string' || !raw.startsWith('=')) {
    if (!context.grid[row]) context.grid[row] = [];
    context.grid[row][column] = raw; context.resolved.add(key);
    return raw;
  }
  if (context.active.size >= V34_MAX_FORMULA_DEPTH) return '#NOMBRE!';
  context.active.add(key);
  const rewritten = v34RewriteCalls(raw.slice(1), context, context.active.size);
  let value = rewritten.error || v34EvaluateBase(rewritten.output, context);
  context.active.delete(key);
  if (!context.grid[row]) context.grid[row] = [];
  context.grid[row][column] = value; context.resolved.add(key);
  return value;
}
function v34CreateContext(grid, options = {}) {
  const sourceGrid = options.sourceGrid || (Array.isArray(grid) ? grid : []);
  const working = Array.isArray(grid) ? grid.map(row => Array.isArray(row) ? row.slice() : []) : [];
  return {
    grid: working, sourceGrid,
    active: new Set(options.activeRefs instanceof Set ? options.activeRefs : []),
    resolved: new Set(), visited: new Set()
  };
}

export function evaluateJacopoFormulaV34(input, grid, options = {}) {
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const context = v34CreateContext(grid, options);
  const rewritten = v34RewriteCalls(source.slice(1), context, 0);
  if (rewritten.error) return rewritten.error;
  return v34EvaluateBase(rewritten.output, context);
}

export function jacopoFormulaToExcelV34(formula, baseFormatter = jacopoFormulaToExcelV33) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = (typeof baseFormatter === 'function' ? baseFormatter : jacopoFormulaToExcelV33)(formula);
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
        output += base[look] === '(' ? (V34_TO_EXCEL[token.toUpperCase()] || token) : token;
        index += token.length; continue;
      }
    }
    output += character; index++;
  }
  return output;
}
