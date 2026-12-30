/* Jacopo OS Portal V13 — formats natifs du workspace, sans dépendance supplémentaire. */

const META_LIMIT = 30000;
const PROJECT_LIMIT = 8 * 1024 * 1024;

function plainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function safeJsonSize(value) {
  return JSON.stringify(value).length;
}

function sanitizeValidations(input) {
  const output = {};
  if (!plainObject(input)) return output;
  for (const [key, rule] of Object.entries(input)) {
    if (!/^\d{1,3}:\d{1,5}:\d{1,3}$/.test(key) || !plainObject(rule)) continue;
    if (rule.kind === 'nombre') {
      const min = rule.min === null || rule.min === undefined || rule.min === '' ? null : Number(rule.min);
      const max = rule.max === null || rule.max === undefined || rule.max === '' ? null : Number(rule.max);
      if ((min !== null && !Number.isFinite(min)) || (max !== null && !Number.isFinite(max)) || (min !== null && max !== null && min > max)) continue;
      output[key] = { kind: 'nombre', min, max };
    } else if (rule.kind === 'date') output[key] = { kind: 'date' };
    else if (rule.kind === 'liste' && Array.isArray(rule.values)) {
      const values = rule.values.slice(0, 100).map(value => String(value).slice(0, 100));
      output[key] = { kind: 'liste', values };
    }
  }
  return output;
}

function sanitizeConditions(input) {
  const output = {};
  if (!plainObject(input)) return output;
  for (const [key, condition] of Object.entries(input)) {
    if (!/^\d{1,3}$/.test(key) || !plainObject(condition)) continue;
    if ((condition.operator === 'gte' || condition.operator === 'lte') && Number.isFinite(Number(condition.value))) {
      output[key] = { operator: condition.operator, value: Number(condition.value) };
    } else if (condition.operator === 'contains' && typeof condition.text === 'string') {
      output[key] = { operator: 'contains', text: condition.text.slice(0, 200) };
    }
  }
  return output;
}

// Mise en forme du texte des cellules (ajout V41) : chaque valeur est contrôlée.
export function cleanTextStyle(s) {
  const o = {};
  for (const k of ['italic', 'underline', 'strike', 'border', 'wrap']) if (s[k] === true) o[k] = true;
  if (/^#[0-9a-f]{6}$/i.test(s.color || '')) o.color = s.color;
  if (Number.isFinite(s.size) && s.size >= 6 && s.size <= 96) o.size = s.size;
  if (typeof s.font === 'string' && /^[\p{L}\d ]{1,40}$/u.test(s.font)) o.font = s.font;
  if (['left', 'center', 'right'].includes(s.align)) o.align = s.align;
  return o;
}

export function encodeJacopoSheetMetadataV13(meta = {}) {
  const payload = {
    version: 2,
    validations: sanitizeValidations(meta.validations),
    conditions: sanitizeConditions(meta.conditions),
    cellStyles: plainObject(meta.cellStyles) ? meta.cellStyles : {},
    frozenColumns: Math.max(0, Math.min(1, Number(meta.frozenColumns) || 0))
  };
  const cleanStyles = {};
  for (const [key, style] of Object.entries(payload.cellStyles)) {
    if (!/^\d{1,3}:\d{1,5}:\d{1,3}$/.test(key) || !plainObject(style)) continue;
    const clean = {};
    Object.assign(clean, cleanTextStyle(style));
    if (typeof style.background === 'string' && /^#[0-9a-f]{6}$/i.test(style.background)) clean.background = style.background;
    if (style.bold === true) clean.bold = true;
    if (['general', 'number', 'currency', 'percent', 'date'].includes(style.format)) clean.format = style.format;
    if (Object.keys(clean).length) cleanStyles[key] = clean;
  }
  payload.cellStyles = cleanStyles;
  const json = JSON.stringify(payload);
  if (json.length > META_LIMIT) {
    throw new Error('Les styles et règles Jacopo dépassent la limite intégrée au classeur. Réduisez le nombre de cellules personnalisées.');
  }
  return json;
}

export function decodeJacopoSheetMetadataV13(raw) {
  const empty = { version: 2, validations: {}, conditions: {}, cellStyles: {}, frozenColumns: 0 };
  if (raw === null || raw === undefined || raw === '') return empty;
  try {
    const parsed = JSON.parse(String(raw));
    if (!plainObject(parsed)) return empty;
    const result = {
      version: 2,
      validations: sanitizeValidations(parsed.validations),
      conditions: sanitizeConditions(parsed.conditions),
      cellStyles: {},
      frozenColumns: Math.max(0, Math.min(1, Number(parsed.frozenColumns) || 0))
    };
    if (plainObject(parsed.cellStyles)) {
      for (const [key, style] of Object.entries(parsed.cellStyles)) {
        if (!/^\d{1,3}:\d{1,5}:\d{1,3}$/.test(key) || !plainObject(style)) continue;
        const clean = {};
        Object.assign(clean, cleanTextStyle(style));
    if (typeof style.background === 'string' && /^#[0-9a-f]{6}$/i.test(style.background)) clean.background = style.background;
        if (style.bold === true) clean.bold = true;
        if (['general', 'number', 'currency', 'percent', 'date'].includes(style.format)) clean.format = style.format;
        if (Object.keys(clean).length) result.cellStyles[key] = clean;
      }
    }
    return result;
  } catch {
    return empty;
  }
}

export function normalizeJacopoWorkbookProjectV13(project) {
  if (!plainObject(project) || project.format !== 'jacopo-workbook') throw new TypeError('Ce fichier n’est pas un classeur Jacopo reconnu.');
  const rawSheets = Array.isArray(project.sheets) ? project.sheets : [];
  if (!rawSheets.length || rawSheets.length > 60) throw new RangeError('Un classeur Jacopo doit contenir de 1 à 60 feuilles.');
  let totalCells = 0;
  const sheets = rawSheets.map((sheet, index) => {
    const rows = Array.isArray(sheet?.data) ? sheet.data : [];
    if (rows.length > 10000) throw new RangeError(`La feuille ${index + 1} dépasse 10 000 lignes.`);
    const data = rows.map(row => {
      if (!Array.isArray(row)) throw new TypeError('Une ligne du classeur est invalide.');
      if (row.length > 200) throw new RangeError('Une feuille ne peut pas contenir plus de 200 colonnes dans un projet Jacopo.');
      totalCells += row.length;
      return row.map(value => {
        if (value === null || value === undefined) return '';
        if (typeof value === 'number' || typeof value === 'boolean') return value;
        return String(value).slice(0, 32767);
      });
    });
    if (totalCells > 500000) throw new RangeError('Le classeur dépasse la limite de 500 000 cellules.');
    const name = String(sheet?.name || `Feuille ${index + 1}`).replace(/[\\/?*\[\]:]/g, ' ').trim().slice(0, 31) || `Feuille ${index + 1}`;
    return { name, data: data.length ? data : [['']] };
  });
  const metadata = decodeJacopoSheetMetadataV13(JSON.stringify(project.metadata || {}));
  const result = {
    format: 'jacopo-workbook',
    version: 1,
    name: String(project.name || 'Sans titre').slice(0, 180),
    updatedAt: typeof project.updatedAt === 'string' ? project.updatedAt : new Date(0).toISOString(),
    activeSheet: Math.max(0, Math.min(sheets.length - 1, Number(project.activeSheet) || 0)),
    sheets,
    metadata
  };
  if (safeJsonSize(result) > PROJECT_LIMIT) throw new RangeError('Le projet Jacopo dépasse la limite de 8 Mo.');
  return result;
}

export function normalizeJacopoDeckProjectV13(project) {
  if (!plainObject(project) || project.format !== 'jacopo-deck' || !Array.isArray(project.slides)) {
    throw new TypeError('Ce fichier n’est pas un projet Jacopo Présentation reconnu.');
  }
  if (project.slides.length < 1 || project.slides.length > 500) throw new RangeError('Une présentation doit contenir de 1 à 500 diapositives.');
  const slides = project.slides.map(slide => ({
    title: String(slide?.title || '').slice(0, 500),
    body: String(slide?.body || '').slice(0, 20000),
    notes: String(slide?.notes || '').slice(0, 12000),
    image: typeof slide?.image === 'string' && slide.image.startsWith('data:image/') ? slide.image : null,
    background: /^#[0-9a-f]{6}$/i.test(String(slide?.background || '')) ? slide.background : '#ffffff',
    theme: slide?.theme === 'dark' ? 'dark' : 'light',
    layout: ['title', 'title-only', 'quote'].includes(slide?.layout) ? slide.layout : 'title',
    transition: ['none', 'fade', 'slide', 'zoom'].includes(slide?.transition) ? slide.transition : 'fade'
  }));
  const result = {
    format: 'jacopo-deck',
    version: 3,
    name: String(project.name || 'Sans titre').slice(0, 180),
    updatedAt: typeof project.updatedAt === 'string' ? project.updatedAt : new Date().toISOString(),
    features: {
      slideTransitions: true,
      presenterNotes: true,
      transitionValues: ['none', 'fade', 'slide', 'zoom']
    },
    slides
  };
  if (safeJsonSize(result) > PROJECT_LIMIT) throw new RangeError('La présentation dépasse la limite de 8 Mo.');
  return result;
}

export function normalizeJacopoCaptionProjectV13(value) {
  const source = Array.isArray(value) ? value : (plainObject(value) && Array.isArray(value.entries) ? value.entries : []);
  const entries = source.slice(0, 100).map((entry, index) => ({
    id: String(entry?.id || `caption-${index + 1}`).slice(0, 80),
    start: Number(entry?.start),
    end: Number(entry?.end),
    text: String(entry?.text || '').trim().slice(0, 500)
  })).filter(entry => Number.isFinite(entry.start) && Number.isFinite(entry.end) && entry.start >= 0 && entry.end > entry.start && entry.text);
  return { version: 1, entries: entries.sort((a, b) => a.start - b.start) };
}

/* Évaluateur de formules en descente récursive : aucune exécution de code JavaScript arbitraire. */
function tokenizeFormula(source) {
  const tokens = [];
  let i = 0;
  const text = String(source);
  while (i < text.length) {
    const char = text[i];
    if (/\s/.test(char)) { i++; continue; }
    if (char === '"') {
      i++;
      let value = '';
      let closed = false;
      while (i < text.length) {
        if (text[i] === '"') {
          if (text[i + 1] === '"') { value += '"'; i += 2; continue; }
          i++; closed = true; break;
        }
        value += text[i++];
      }
      if (!closed) throw new Error('Chaîne non terminée');
      tokens.push({ type: 'string', value });
      continue;
    }
    const number = text.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) { tokens.push({ type: 'number', value: Number(number[0]) }); i += number[0].length; continue; }
    const ident = text.slice(i).match(/^\$?[A-Za-z_][A-Za-z0-9_.$]*\$?\d*/);
    if (ident) { tokens.push({ type: 'ident', value: ident[0].replace(/\$/g, '').toUpperCase() }); i += ident[0].length; continue; }
    const op = ['>=', '<=', '<>', '=='].find(candidate => text.startsWith(candidate, i));
    if (op) { tokens.push({ type: 'op', value: op === '==' ? '=' : op }); i += op.length; continue; }
    if ('()+-*/^&:;,=<>'.includes(char)) { tokens.push({ type: 'op', value: char }); i++; continue; }
    throw new Error(`Caractère non pris en charge : ${char}`);
  }
  tokens.push({ type: 'eof', value: '' });
  return tokens;
}

const CELL_REF = /^([A-Z]{1,3})(\d{1,7})$/;

function columnIndex(letters) {
  let index = 0;
  for (const char of letters) index = index * 26 + char.charCodeAt(0) - 64;
  return index - 1;
}

function criterionMatches(value, criterion) {
  const text = String(criterion ?? '');
  const match = text.match(/^(>=|<=|<>|>|<|=)(.*)$/);
  if (match) {
    const rhs = match[2];
    const leftNumber = Number(value), rightNumber = Number(rhs);
    const numeric = rhs.trim() !== '' && Number.isFinite(leftNumber) && Number.isFinite(rightNumber);
    const a = numeric ? leftNumber : String(value ?? '').toLocaleLowerCase('fr');
    const b = numeric ? rightNumber : rhs.toLocaleLowerCase('fr');
    switch (match[1]) {
      case '>=': return a >= b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '<': return a < b;
      case '<>': return a !== b;
      default: return a === b;
    }
  }
  const escaped = text.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
  return new RegExp(`^${escaped}$`, 'i').test(String(value ?? ''));
}

function flatten(values) {
  return values.flat(Infinity);
}

export function evaluateJacopoFormulaV13(input, grid, options = {}) {
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const maxDepth = Math.max(1, Math.min(32, Number(options.maxDepth) || 16));
  const activeRefs = options.activeRefs || new Set();

  const evaluate = (formula, depth) => {
    if (depth > maxDepth) return '#CYCLE!';
    const tokens = tokenizeFormula(String(formula).replace(/^=/, ''));
    let cursor = 0;
    const peek = () => tokens[cursor] || { type: 'eof', value: '' };
    const take = () => tokens[cursor++];
    const accept = value => {
      if (peek().value === value) { take(); return true; }
      return false;
    };
    const expect = value => { if (!accept(value)) throw new Error(`Opérateur attendu : ${value}`); };

    const readCell = ref => {
      const match = CELL_REF.exec(ref);
      if (!match) return '#REF!';
      const row = Number(match[2]) - 1, col = columnIndex(match[1]);
      if (row < 0 || col < 0 || row > 9999 || col > 199) return '#REF!';
      const key = `${row}:${col}`;
      if (activeRefs.has(key)) return '#CYCLE!';
      const raw = grid?.[row]?.[col] ?? '';
      if (typeof raw === 'string' && raw.startsWith('=')) {
        activeRefs.add(key);
        const result = evaluate(raw, depth + 1);
        activeRefs.delete(key);
        return result;
      }
      return raw;
    };

    const parsePrimary = () => {
      const token = take();
      if (token.type === 'number' || token.type === 'string') return token.value;
      if (token.value === '(') {
        const value = parseComparison();
        expect(')');
        return value;
      }
      if (token.value === '+' || token.value === '-') {
        const value = Number(parsePrimary());
        return token.value === '-' ? -value : value;
      }
      if (token.type === 'ident') {
        const identifier = token.value;
        if (accept('(')) {
          const args = [];
          if (!accept(')')) {
            do { args.push(parseComparison()); } while (accept(';') || accept(','));
            expect(')');
          }
          return callFunction(identifier, args);
        }
        if (CELL_REF.test(identifier)) {
          const first = readCell(identifier);
          if (accept(':')) {
            const end = take();
            if (end.type !== 'ident' || !CELL_REF.test(end.value)) throw new Error('Plage invalide');
            const a = CELL_REF.exec(identifier), b = CELL_REF.exec(end.value);
            const r1 = Number(a[2]) - 1, r2 = Number(b[2]) - 1, c1 = columnIndex(a[1]), c2 = columnIndex(b[1]);
            if (Math.abs(r2 - r1) > 9999 || Math.abs(c2 - c1) > 199) throw new Error('Plage trop grande');
            const values = [];
            for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
              for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
                let col = c + 1, letters = '';
                while (col > 0) { const rem = (col - 1) % 26; letters = String.fromCharCode(65 + rem) + letters; col = Math.floor((col - 1) / 26); }
                values.push(readCell(`${letters}${r + 1}`));
              }
            }
            return values;
          }
          return first;
        }
        if (identifier === 'VRAI' || identifier === 'TRUE') return true;
        if (identifier === 'FAUX' || identifier === 'FALSE') return false;
        throw new Error(`Nom inconnu : ${identifier}`);
      }
      throw new Error('Expression invalide');
    };

    const precedence = op => {
      if (['=', '<>', '>', '<', '>=', '<='].includes(op)) return 1;
      if (op === '&') return 2;
      if (op === '+' || op === '-') return 3;
      if (op === '*' || op === '/') return 4;
      if (op === '^') return 5;
      return 0;
    };
    const parseBinary = min => {
      let left = parsePrimary();
      while (peek().type === 'op' && precedence(peek().value) >= min && precedence(peek().value) > 0) {
        const op = take().value, p = precedence(op), right = parseBinary(p + (op === '^' ? 0 : 1));
        if (op === '&') left = String(left ?? '') + String(right ?? '');
        else if (['=', '<>', '>', '<', '>=', '<='].includes(op)) {
          const an = Number(left), bn = Number(right);
          const numeric = String(left).trim() !== '' && String(right).trim() !== '' && Number.isFinite(an) && Number.isFinite(bn);
          const a = numeric ? an : String(left ?? '').toLocaleLowerCase('fr');
          const b = numeric ? bn : String(right ?? '').toLocaleLowerCase('fr');
          left = op === '=' ? a === b : op === '<>' ? a !== b : op === '>' ? a > b : op === '<' ? a < b : op === '>=' ? a >= b : a <= b;
        } else {
          const a = Number(left), b = Number(right);
          if (!Number.isFinite(a) || !Number.isFinite(b)) left = '#VALUE!';
          else if (op === '+') left = a + b;
          else if (op === '-') left = a - b;
          else if (op === '*') left = a * b;
          else if (op === '/') left = b === 0 ? '#DIV/0!' : a / b;
          else if (op === '^') left = a ** b;
        }
      }
      return left;
    };
    const parseComparison = () => parseBinary(1);

    const callFunction = (rawName, args) => {
      const aliases = {
        SUM: 'SUM', SOMME: 'SUM', AVERAGE: 'AVERAGE', MOYENNE: 'AVERAGE',
        MIN: 'MIN', MAX: 'MAX', COUNT: 'COUNT', NB: 'COUNT', COUNTA: 'COUNTA', NBVAL: 'COUNTA',
        PRODUCT: 'PRODUCT', PRODUIT: 'PRODUCT', ROUND: 'ROUND', ARRONDI: 'ROUND',
        IF: 'IF', SI: 'IF', COUNTIF: 'COUNTIF', 'NB.SI': 'COUNTIF',
        SUMIF: 'SUMIF', 'SOMME.SI': 'SUMIF', AVERAGEIF: 'AVERAGEIF', 'MOYENNE.SI': 'AVERAGEIF',
        CONCAT: 'CONCAT', CONCATENATE: 'CONCAT', CONCATENER: 'CONCAT',
        LEFT: 'LEFT', GAUCHE: 'LEFT', RIGHT: 'RIGHT', DROITE: 'RIGHT', MID: 'MID', STXT: 'MID',
        LEN: 'LEN', NBCAR: 'LEN', UPPER: 'UPPER', MAJUSCULE: 'UPPER', LOWER: 'LOWER', MINUSCULE: 'LOWER',
        ABS: 'ABS', SQRT: 'SQRT', RACINE: 'SQRT', POWER: 'POWER', PUISSANCE: 'POWER',
        AND: 'AND', ET: 'AND', OR: 'OR', OU: 'OR', NOT: 'NOT', NON: 'NOT',
        COUNTBLANK: 'COUNTBLANK', 'NB.VIDE': 'COUNTBLANK', MEDIAN: 'MEDIAN', MEDIANE: 'MEDIAN',
        ROUNDUP: 'ROUNDUP', 'ARRONDI.SUP': 'ROUNDUP', ROUNDDOWN: 'ROUNDDOWN', 'ARRONDI.INF': 'ROUNDDOWN',
        INT: 'INT', ENT: 'INT', MOD: 'MOD', IFERROR: 'IFERROR', SIERREUR: 'IFERROR',
        TEXTJOIN: 'TEXTJOIN', 'JOINDRE.TEXTE': 'TEXTJOIN', SUMPRODUCT: 'SUMPRODUCT', SOMMEPROD: 'SUMPRODUCT', PI: 'PI',
        COUNTIFS: 'COUNTIFS', 'NB.SI.ENS': 'COUNTIFS', SUMIFS: 'SUMIFS', 'SOMME.SI.ENS': 'SUMIFS',
        AVERAGEIFS: 'AVERAGEIFS', 'MOYENNE.SI.ENS': 'AVERAGEIFS', SUBSTITUTE: 'SUBSTITUTE', SUBSTITUE: 'SUBSTITUTE',
        TRIM: 'TRIM', SUPPRESPACE: 'TRIM', SEARCH: 'SEARCH', CHERCHE: 'SEARCH', FIND: 'FIND', TROUVE: 'FIND',
        ISNUMBER: 'ISNUMBER', ESTNUM: 'ISNUMBER', ISBLANK: 'ISBLANK', ESTVIDE: 'ISBLANK', TEXT: 'TEXT', TEXTE: 'TEXT',
        LARGE: 'LARGE', 'GRANDE.VALEUR': 'LARGE', SMALL: 'SMALL', 'PETITE.VALEUR': 'SMALL',
        FLOOR: 'FLOOR', PLANCHER: 'FLOOR', CEILING: 'CEILING', PLAFOND: 'CEILING', MROUND: 'MROUND', 'ARRONDI.AU.MULTIPLE': 'MROUND',
        TODAY: 'TODAY', AUJOURDHUI: 'TODAY', NOW: 'NOW', MAINTENANT: 'NOW', DATE: 'DATE', YEAR: 'YEAR', ANNEE: 'YEAR', MONTH: 'MONTH', MOIS: 'MONTH', DAY: 'DAY', JOUR: 'DAY', WEEKDAY: 'WEEKDAY', JOURSEM: 'WEEKDAY',
        VALUE: 'VALUE', VALEUR: 'VALUE', ISTEXT: 'ISTEXT', ESTTEXTE: 'ISTEXT', ISLOGICAL: 'ISLOGICAL', ESTLOGIQUE: 'ISLOGICAL', ISERROR: 'ISERROR', ESTERREUR: 'ISERROR',
        LOG: 'LOG', LN: 'LN', EXP: 'EXP', SUMSQ: 'SUMSQ', 'SOMME.CARRES': 'SUMSQ', RANK: 'RANK', 'RANG.EQ': 'RANK', RANG: 'RANK', SWITCH: 'SWITCH', 'SI.MULTIPLE': 'SWITCH'
      };
      const name = aliases[rawName] || null;
      if (!name) return '#NOM?';
      const values = flatten(args);
      const propagatedError = values.find(value => typeof value === 'string' && /^#(?:CYCLE|REF|DIV\/0|VALUE|NOM|FORMULE|NOMBRE)/.test(value));
      if (propagatedError && !['CONCAT', 'IFERROR', 'ISERROR'].includes(name)) return propagatedError;
      const numbers = values.filter(value => value !== '' && value !== null && value !== undefined).map(Number).filter(Number.isFinite);
      const n = index => Number(args[index]);
      switch (name) {
        case 'SUM': return numbers.reduce((a, b) => a + b, 0);
        case 'AVERAGE': return numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : '#DIV/0!';
        case 'MIN': return numbers.length ? Math.min(...numbers) : 0;
        case 'MAX': return numbers.length ? Math.max(...numbers) : 0;
        case 'COUNT': return values.filter(v => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v))).length;
        case 'COUNTA': return values.filter(v => v !== '' && v !== null && v !== undefined).length;
        case 'PRODUCT': return numbers.reduce((a, b) => a * b, 1);
        case 'COUNTBLANK': return flatten(args).filter(value => value === '' || value === null || value === undefined).length;
        case 'MEDIAN': { const sorted = numbers.sort((a, b) => a - b); if (!sorted.length) return '#NOMBRE!'; const middle = Math.floor(sorted.length / 2); return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2; }
        case 'ROUNDUP':
        case 'ROUNDDOWN': { const value = n(0), digits = Math.max(-12, Math.min(12, Math.trunc(n(1) || 0))), factor = 10 ** digits; if (!Number.isFinite(value) || !Number.isFinite(factor) || factor === 0) return '#NOMBRE!'; const scaled = value * factor, rounded = name === 'ROUNDUP' ? Math.sign(scaled) * Math.ceil(Math.abs(scaled)) : Math.trunc(scaled); return rounded / factor; }
        case 'INT': return Math.floor(n(0));
        case 'MOD': { const divisor = n(1); return divisor === 0 ? '#DIV/0!' : n(0) - divisor * Math.floor(n(0) / divisor); }
        case 'IFERROR': { const value = args[0]; return typeof value === 'string' && /^#(?:REF|DIV\/0|VALUE|NOM|FORMULE|NOMBRE|CYCLE|N\/A)/.test(value) ? (args[1] ?? '') : value; }
        case 'TEXTJOIN': { const delimiter = String(args[0] ?? ''), ignoreEmpty = Boolean(args[1]), parts = flatten(args.slice(2)).map(value => String(value ?? '')); return parts.filter(value => !ignoreEmpty || value !== '').join(delimiter); }
        case 'SUMPRODUCT': { const arrays = args.map(value => Array.isArray(value) ? flatten([value]) : [value]); if (!arrays.length) return 0; const length = arrays[0].length; if (arrays.some(array => array.length !== length)) return '#VALUE!'; let total = 0; for (let i = 0; i < length; i++) { let product = 1; for (const array of arrays) { const number = Number(array[i] ?? 0); if (!Number.isFinite(number)) return '#VALUE!'; product *= number; } total += product; } return total; }
        case 'COUNTIFS': {
          if (args.length < 2 || args.length % 2 !== 0) return '#N/A';
          const ranges = []; for (let i = 0; i < args.length; i += 2) ranges.push(flatten([args[i] ?? []]));
          const length = ranges[0]?.length || 0; if (ranges.some(range => range.length !== length)) return '#VALUE!';
          let count = 0; for (let row = 0; row < length; row++) if (ranges.every((range, index) => criterionMatches(range[row], args[index * 2 + 1]))) count++;
          return count;
        }
        case 'SUMIFS':
        case 'AVERAGEIFS': {
          if (args.length < 3 || args.length % 2 !== 1) return '#N/A';
          const sumRange = flatten([args[0] ?? []]), criteriaRanges = [];
          for (let i = 1; i < args.length; i += 2) criteriaRanges.push(flatten([args[i] ?? []]));
          if (criteriaRanges.some(range => range.length !== sumRange.length)) return '#VALUE!';
          const selected = [];
          for (let row = 0; row < sumRange.length; row++) {
            let matches = true;
            for (let index = 0; index < criteriaRanges.length; index++) if (!criterionMatches(criteriaRanges[index][row], args[index * 2 + 2])) { matches = false; break; }
            if (matches && sumRange[row] !== '' && sumRange[row] !== null && sumRange[row] !== undefined) {
              const number = Number(sumRange[row]); if (Number.isFinite(number)) selected.push(number);
            }
          }
          return name === 'SUMIFS' ? selected.reduce((sum, value) => sum + value, 0) : (selected.length ? selected.reduce((sum, value) => sum + value, 0) / selected.length : '#DIV/0!');
        }
        case 'SUBSTITUTE': {
          const source = String(args[0] ?? ''), search = String(args[1] ?? ''), replacement = String(args[2] ?? '');
          if (!search) return source;
          const occurrence = Math.trunc(Number(args[3]) || 0);
          if (occurrence <= 0) return source.split(search).join(replacement);
          let from = 0, count = 0, output = '';
          while (true) { const at = source.indexOf(search, from); if (at < 0) break; count++; output += source.slice(from, at) + (count === occurrence ? replacement : search); from = at + search.length; }
          return output + source.slice(from);
        }
        case 'TRIM': return String(args[0] ?? '').replace(/\s+/g, ' ').trim();
        case 'SEARCH':
        case 'FIND': {
          const needle = String(args[0] ?? ''), source = String(args[1] ?? ''), start = Math.max(1, Math.trunc(Number(args[2]) || 1)) - 1;
          const haystack = name === 'SEARCH' ? source.toLocaleLowerCase('fr') : source;
          const query = name === 'SEARCH' ? needle.toLocaleLowerCase('fr') : needle;
          const found = haystack.indexOf(query, start); return found < 0 ? '#VALUE!' : found + 1;
        }
        case 'ISNUMBER': return args[0] !== '' && args[0] !== null && args[0] !== undefined && Number.isFinite(Number(args[0]));
        case 'ISBLANK': return args[0] === '' || args[0] === null || args[0] === undefined;
        case 'TEXT': {
          const value = args[0], format = String(args[1] ?? 'General').trim();
          if (format === 'General' || !format) return String(value ?? '');
          const number = Number(value); if (!Number.isFinite(number)) return String(value ?? '');
          const decimals = (format.match(/[.,]([0#]+)/)?.[1] || '').length;
          if (format.includes('%')) return `${(number * 100).toFixed(decimals).replace('.', ',')}%`;
          if (/[€$£]/.test(format)) return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: format.includes('$') ? 'USD' : format.includes('£') ? 'GBP' : 'EUR', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(number);
          return new Intl.NumberFormat('fr-FR', { useGrouping: /,/.test(format), minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(number);
        }
        case 'LARGE':
        case 'SMALL': { const sorted = numbers.slice().sort((a, b) => name === 'LARGE' ? b - a : a - b); const k = Math.trunc(n(1)); return k < 1 || k > sorted.length ? '#NOMBRE!' : sorted[k - 1]; }
        case 'FLOOR':
        case 'CEILING':
        case 'MROUND': { const value = n(0), significance = n(1); if (!Number.isFinite(value) || !Number.isFinite(significance) || significance === 0) return '#NOMBRE!'; const ratio = value / Math.abs(significance); return (name === 'FLOOR' ? Math.floor(ratio) : name === 'CEILING' ? Math.ceil(ratio) : Math.round(ratio)) * Math.abs(significance); }
        case 'PI': return Math.PI;
        case 'TODAY':
        case 'NOW': {
          const now = new Date();
          const local = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
          const serial = (local - Date.UTC(1899, 11, 30)) / 86400000;
          return name === 'TODAY' ? Math.floor(serial) : serial;
        }
        case 'DATE': {
          if (args.length < 3) return '#N/A';
          let year = Math.trunc(n(0));
          if (year >= 0 && year < 1900) year += 1900;
          const date = new Date(Date.UTC(year, Math.trunc(n(1)) - 1, Math.trunc(n(2))));
          if (Number.isNaN(date.getTime())) return '#NOMBRE!';
          return (date.getTime() - Date.UTC(1899, 11, 30)) / 86400000;
        }
        case 'YEAR':
        case 'MONTH':
        case 'DAY':
        case 'WEEKDAY': {
          const raw = args[0];
          const date = typeof raw === 'number' && Number.isFinite(raw)
            ? new Date(Date.UTC(1899, 11, 30) + Math.round(raw * 86400000))
            : new Date(String(raw ?? ''));
          if (Number.isNaN(date.getTime())) return '#VALEUR!';
          if (name === 'YEAR') return date.getUTCFullYear();
          if (name === 'MONTH') return date.getUTCMonth() + 1;
          if (name === 'DAY') return date.getUTCDate();
          const type = Math.trunc(n(1) || 1), weekday = date.getUTCDay();
          if (![1, 2, 3].includes(type)) return '#NOMBRE!';
          return type === 2 ? ((weekday + 6) % 7) + 1 : type === 3 ? (weekday + 6) % 7 : weekday + 1;
        }
        case 'VALUE': {
          const text = String(args[0] ?? '').trim().replace(/[\s\u00a0]/g, '').replace(/[€$£]/g, '');
          const normalized = text.includes(',') && text.includes('.') ? text.replace(/\./g, '').replace(',', '.') : text.replace(',', '.');
          const value = Number(normalized);
          return Number.isFinite(value) ? value : '#VALEUR!';
        }
        case 'ISTEXT': return typeof args[0] === 'string' && !/^#/.test(args[0]);
        case 'ISLOGICAL': return typeof args[0] === 'boolean';
        case 'ISERROR': return typeof args[0] === 'string' && /^#/.test(args[0]);
        case 'LOG': { const value = n(0), base = args.length > 1 ? n(1) : 10; return value <= 0 || base <= 0 || base === 1 ? '#NOMBRE!' : Math.log(value) / Math.log(base); }
        case 'LN': return n(0) <= 0 ? '#NOMBRE!' : Math.log(n(0));
        case 'EXP': return Math.exp(n(0));
        case 'SUMSQ': return numbers.reduce((sum, value) => sum + value * value, 0);
        case 'RANK': {
          const values = flatten([args[1] ?? []]).map(Number).filter(Number.isFinite), value = n(0), order = args.length > 2 ? Number(n(2)) : 0, descending = order === 0;
          if (!Number.isFinite(value) || !values.length) return '#N/A';
          return 1 + values.filter(candidate => descending ? candidate > value : candidate < value).length;
        }
        case 'SWITCH': {
          if (args.length < 3) return '#N/A';
          for (let index = 1; index + 1 < args.length; index += 2) if (String(args[0]) === String(args[index])) return args[index + 1];
          return args.length % 2 === 0 ? args[args.length - 1] : '#N/A';
        }
        case 'ROUND': {
          const factor = 10 ** Math.max(-12, Math.min(12, n(1) || 0));
          return Math.round((n(0) + Number.EPSILON) * factor) / factor;
        }
        case 'IF': return args.length < 2 ? '#N/A' : (Boolean(args[0]) ? args[1] : (args[2] ?? false));
        case 'COUNTIF': return flatten([args[0] ?? []]).filter(value => criterionMatches(value, args[1])).length;
        case 'SUMIF':
        case 'AVERAGEIF': {
          const range = flatten([args[0] ?? []]), criteria = args[1], sumRange = flatten([args[2] ?? args[0] ?? []]);
          const selected = range.map((value, index) => criterionMatches(value, criteria) ? sumRange[index] : null).filter(value => value !== null);
          const nums = selected.filter(value => value !== '' && value !== null && value !== undefined).map(Number).filter(Number.isFinite);
          return name === 'SUMIF' ? nums.reduce((a, b) => a + b, 0) : (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : '#DIV/0!');
        }
        case 'CONCAT': return flatten(args).map(value => String(value ?? '')).join('');
        case 'LEFT': { const count = args.length < 2 ? 1 : Math.max(0, Math.min(10000, Number(args[1]) || 0)); return String(args[0] ?? '').slice(0, count); }
        case 'RIGHT': { const text = String(args[0] ?? ''), count = args.length < 2 ? 1 : Math.max(0, Math.min(10000, Number(args[1]) || 0)); return count ? text.slice(-count) : ''; }
        case 'MID': return String(args[0] ?? '').slice(Math.max(0, n(1) - 1), Math.max(0, n(1) - 1) + Math.max(0, Math.min(10000, n(2))));
        case 'LEN': return String(args[0] ?? '').length;
        case 'UPPER': return String(args[0] ?? '').toLocaleUpperCase('fr');
        case 'LOWER': return String(args[0] ?? '').toLocaleLowerCase('fr');
        case 'ABS': return Math.abs(n(0));
        case 'SQRT': return n(0) < 0 ? '#NOMBRE!' : Math.sqrt(n(0));
        case 'POWER': return n(0) ** n(1);
        case 'AND': return args.every(Boolean);
        case 'OR': return args.some(Boolean);
        case 'NOT': return !args[0];
        default: return '#NOM?';
      }
    };

    const result = parseComparison();
    if (peek().type !== 'eof') throw new Error('Texte restant après la formule');
    return result;
  };

  try {
    const result = evaluate(source, 0);
    return typeof result === 'number' && !Number.isFinite(result) ? '#NOMBRE!' : result;
  } catch (error) {
    return error?.message?.startsWith('Caractère') || error?.message?.startsWith('Nom inconnu') ? '#NOM?' : '#FORMULE?';
  }
}

export function jacopoFormulaToExcelV13(formula) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const aliases = {
    'SOMME.SI':'SUMIF', 'MOYENNE.SI':'AVERAGEIF', 'NB.SI':'COUNTIF',
    'CONCATENER':'CONCATENATE', 'GAUCHE':'LEFT', 'DROITE':'RIGHT', 'STXT':'MID',
    'NBCAR':'LEN', 'MAJUSCULE':'UPPER', 'MINUSCULE':'LOWER', 'RACINE':'SQRT',
    'PUISSANCE':'POWER', 'ARRONDI':'ROUND', 'PRODUIT':'PRODUCT', 'NBVAL':'COUNTA',
    'MOYENNE':'AVERAGE', 'SOMME':'SUM', 'NB':'COUNT', 'SI':'IF',
    'ET':'AND', 'OU':'OR', 'NON':'NOT', 'NB.VIDE':'COUNTBLANK', 'MEDIANE':'MEDIAN',
    'ARRONDI.SUP':'ROUNDUP', 'ARRONDI.INF':'ROUNDDOWN', 'ENT':'INT', 'SIERREUR':'IFERROR',
    'JOINDRE.TEXTE':'TEXTJOIN', 'SOMMEPROD':'SUMPRODUCT', 'NB.SI.ENS':'COUNTIFS', 'SOMME.SI.ENS':'SUMIFS',
    'MOYENNE.SI.ENS':'AVERAGEIFS', 'SUBSTITUE':'SUBSTITUTE', 'SUPPRESPACE':'TRIM', 'CHERCHE':'SEARCH', 'TROUVE':'FIND',
    'ESTNUM':'ISNUMBER', 'ESTVIDE':'ISBLANK', 'TEXTE':'TEXT', 'GRANDE.VALEUR':'LARGE', 'PETITE.VALEUR':'SMALL',
    'PLANCHER':'FLOOR', 'PLAFOND':'CEILING', 'ARRONDI.AU.MULTIPLE':'MROUND',
    'AUJOURDHUI':'TODAY', 'MAINTENANT':'NOW', 'ANNEE':'YEAR', 'MOIS':'MONTH', 'JOUR':'DAY', 'JOURSEM':'WEEKDAY',
    'DATE':'DATE', 'VALEUR':'VALUE', 'ESTTEXTE':'ISTEXT', 'ESTLOGIQUE':'ISLOGICAL', 'ESTERREUR':'ISERROR',
    'LOG':'LOG', 'LN':'LN', 'EXP':'EXP', 'SOMME.CARRES':'SUMSQ', 'RANG.EQ':'RANK', 'RANG':'RANK', 'SI.MULTIPLE':'SWITCH'
  };
  let out = '', index = 0, inString = false;
  while (index < formula.length) {
    const char = formula[index];
    if (char === '"') {
      out += char;
      if (inString && formula[index + 1] === '"') { out += '"'; index += 2; continue; }
      inString = !inString; index++; continue;
    }
    if (!inString && /[A-Za-z_]/.test(char)) {
      const match = formula.slice(index).match(/^[A-Za-z_][A-Za-z0-9_.$]*/);
      if (match) {
        const token = match[0], key = token.toLocaleUpperCase('en-US');
        let look = index + token.length;
        while (/\s/.test(formula[look] || '')) look++;
        out += formula[look] === '(' ? (aliases[key] || token) : token;
        index += token.length; continue;
      }
    }
    if (!inString && char === ';') out += ',';
    else out += char;
    index++;
  }
  return out;
}
