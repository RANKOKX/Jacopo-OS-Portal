/* Jacopo OS Portal V20 — fonctions supplémentaires du Tableur et aide de formules. */
export const JACOPO_V20_VERSION = '20.0.0';
export const JACOPO_V20_CACHE = 'jacopo-os-v20-shell';
export const V20_MAX_RANGE_CELLS = 250000;
export const V20_MAX_TEXT_LENGTH = 32767;

export const JACOPO_V20_FORMULA_GUIDE = Object.freeze([
  { name: 'NOMPROPRE', excel: 'PROPER', syntax: '=NOMPROPRE(texte)', category: 'Texte', description: 'Met une majuscule au début de chaque mot.', example: '=NOMPROPRE("jacopo os portal")' },
  { name: 'EXACT', excel: 'EXACT', syntax: '=EXACT(texte1;texte2)', category: 'Texte', description: 'Compare deux textes en respectant la casse.', example: '=EXACT("Bonjour";"bonjour")' },
  { name: 'REMPLACER', excel: 'REPLACE', syntax: '=REMPLACER(ancien;départ;nb_caractères;nouveau)', category: 'Texte', description: 'Remplace une partie d’un texte à partir d’une position.', example: '=REMPLACER("ABCD";2;2;"xy")' },
  { name: 'REPETER', excel: 'REPT', syntax: '=REPETER(texte;nombre)', category: 'Texte', description: 'Répète un texte un nombre de fois défini.', example: '=REPETER("—";5)' },
  { name: 'EPURAGE', excel: 'CLEAN', syntax: '=EPURAGE(texte)', category: 'Texte', description: 'Supprime les caractères de contrôle non imprimables.', example: '=EPURAGE(A2)' },
  { name: 'CAR', excel: 'CHAR', syntax: '=CAR(nombre)', category: 'Texte', description: 'Renvoie le caractère correspondant à un code de 1 à 255.', example: '=CAR(65)' },
  { name: 'CODE', excel: 'CODE', syntax: '=CODE(texte)', category: 'Texte', description: 'Renvoie le code du premier caractère.', example: '=CODE("A")' },
  { name: 'SIGNE', excel: 'SIGN', syntax: '=SIGNE(nombre)', category: 'Maths', description: 'Renvoie -1, 0 ou 1 selon le signe du nombre.', example: '=SIGNE(-12)' },
  { name: 'TRONQUE', excel: 'TRUNC', syntax: '=TRONQUE(nombre;décimales)', category: 'Maths', description: 'Coupe les décimales sans arrondir.', example: '=TRONQUE(12.987;2)' },
  { name: 'FACT', excel: 'FACT', syntax: '=FACT(nombre)', category: 'Maths', description: 'Calcule la factorielle d’un entier de 0 à 170.', example: '=FACT(5)' },
  { name: 'COMBIN', excel: 'COMBIN', syntax: '=COMBIN(n;k)', category: 'Maths', description: 'Calcule le nombre de combinaisons de k éléments parmi n.', example: '=COMBIN(5;2)' },
  { name: 'PGCD', excel: 'GCD', syntax: '=PGCD(nombre1;nombre2;...)', category: 'Maths', description: 'Calcule le plus grand commun diviseur.', example: '=PGCD(24;18)' },
  { name: 'PPCM', excel: 'LCM', syntax: '=PPCM(nombre1;nombre2;...)', category: 'Maths', description: 'Calcule le plus petit commun multiple.', example: '=PPCM(4;6)' },
  { name: 'DEGRES', excel: 'DEGREES', syntax: '=DEGRES(angle)', category: 'Trigonométrie', description: 'Convertit des radians en degrés.', example: '=DEGRES(PI())' },
  { name: 'RADIANS', excel: 'RADIANS', syntax: '=RADIANS(angle)', category: 'Trigonométrie', description: 'Convertit des degrés en radians.', example: '=RADIANS(180)' },
  { name: 'SIN', excel: 'SIN', syntax: '=SIN(angle)', category: 'Trigonométrie', description: 'Calcule le sinus d’un angle en radians.', example: '=SIN(RADIANS(30))' },
  { name: 'COS', excel: 'COS', syntax: '=COS(angle)', category: 'Trigonométrie', description: 'Calcule le cosinus d’un angle en radians.', example: '=COS(0)' },
  { name: 'TAN', excel: 'TAN', syntax: '=TAN(angle)', category: 'Trigonométrie', description: 'Calcule la tangente d’un angle en radians.', example: '=TAN(RADIANS(45))' },
  { name: 'ASIN', excel: 'ASIN', syntax: '=ASIN(nombre)', category: 'Trigonométrie', description: 'Calcule l’arc sinus.', example: '=DEGRES(ASIN(1))' },
  { name: 'ACOS', excel: 'ACOS', syntax: '=ACOS(nombre)', category: 'Trigonométrie', description: 'Calcule l’arc cosinus.', example: '=DEGRES(ACOS(0))' },
  { name: 'ATAN', excel: 'ATAN', syntax: '=ATAN(nombre)', category: 'Trigonométrie', description: 'Calcule l’arc tangente.', example: '=DEGRES(ATAN(1))' },
  { name: 'ATAN2', excel: 'ATAN2', syntax: '=ATAN2(x;y)', category: 'Trigonométrie', description: 'Calcule l’angle à partir des coordonnées x et y.', example: '=DEGRES(ATAN2(1;1))' },
  { name: 'LOG10', excel: 'LOG10', syntax: '=LOG10(nombre)', category: 'Maths', description: 'Calcule le logarithme décimal.', example: '=LOG10(1000)' }
]);

const ALIASES = Object.freeze({
  NOMPROPRE: 'PROPER', PROPER: 'PROPER',
  EXACT: 'EXACT',
  REMPLACER: 'REPLACE', REPLACE: 'REPLACE',
  REPETER: 'REPT', REPT: 'REPT',
  EPURAGE: 'CLEAN', CLEAN: 'CLEAN',
  CAR: 'CHAR', CHAR: 'CHAR',
  CODE: 'CODE',
  SIGNE: 'SIGN', SIGN: 'SIGN',
  TRONQUE: 'TRUNC', TRUNC: 'TRUNC',
  FACT: 'FACT',
  COMBIN: 'COMBIN',
  PGCD: 'GCD', GCD: 'GCD',
  PPCM: 'LCM', LCM: 'LCM',
  DEGRES: 'DEGREES', DEGREES: 'DEGREES',
  RADIANS: 'RADIANS',
  SIN: 'SIN', COS: 'COS', TAN: 'TAN',
  ASIN: 'ASIN', ACOS: 'ACOS', ATAN: 'ATAN', ATAN2: 'ATAN2',
  LOG10: 'LOG10'
});

const EXCEL_ALIASES = Object.freeze({
  NOMPROPRE: 'PROPER', REMPLACER: 'REPLACE', REPETER: 'REPT',
  EPURAGE: 'CLEAN', CAR: 'CHAR', SIGNE: 'SIGN', TRONQUE: 'TRUNC',
  PGCD: 'GCD', PPCM: 'LCM', DEGRES: 'DEGREES'
});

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
      if (depth < 0) return null;
    }
    current += character;
  }
  if (quoted || depth !== 0) return null;
  if (current.trim() || source.trim()) args.push(current.trim());
  return args;
}

function parseCall(source) {
  const match = /^([A-Z0-9_.]+)\s*\(([\s\S]*)\)$/i.exec(String(source || '').trim());
  if (!match) return null;
  const args = splitArguments(match[2]);
  return args ? { name: match[1].toLocaleUpperCase('fr-FR'), args } : null;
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
  const parts = String(address || '').split(':');
  if (parts.length > 2) return null;
  const start = parseCellAddress(parts[0]);
  const end = parseCellAddress(parts[1] || parts[0]);
  if (!start || !end) return null;
  const rowStart = Math.min(start.row, end.row), rowEnd = Math.max(start.row, end.row);
  const columnStart = Math.min(start.column, end.column), columnEnd = Math.max(start.column, end.column);
  if ((rowEnd - rowStart + 1) * (columnEnd - columnStart + 1) > V20_MAX_RANGE_CELLS) return null;
  return { rowStart, rowEnd, columnStart, columnEnd };
}

function numeric(value) {
  if (value === '' || value === null || value === undefined || typeof value === 'boolean') return NaN;
  const result = Number(value);
  return Number.isFinite(result) ? result : NaN;
}

function integer(value) {
  const result = numeric(value);
  return Number.isInteger(result) ? result : NaN;
}

function gcdPair(a, b) {
  let left = Math.abs(a), right = Math.abs(b);
  while (right) [left, right] = [right, left % right];
  return left;
}

function properCase(value) {
  return String(value ?? '').toLocaleLowerCase('fr-FR').replace(/(^|[\s\-’'])\p{L}/gu, part => part.toLocaleUpperCase('fr-FR'));
}

const WINDOWS_1252 = Object.freeze([
  0x20AC, 0x0081, 0x201A, 0x0192, 0x201E, 0x2026, 0x2020, 0x2021,
  0x02C6, 0x2030, 0x0160, 0x2039, 0x0152, 0x008D, 0x017D, 0x008F,
  0x0090, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2013, 0x2014,
  0x02DC, 0x2122, 0x0161, 0x203A, 0x0153, 0x009D, 0x017E, 0x0178
]);

function charFromCode(code) {
  return String.fromCodePoint(code >= 128 && code <= 159 ? WINDOWS_1252[code - 128] : code);
}

function codeFromText(value) {
  const point = String(value).codePointAt(0);
  const extended = WINDOWS_1252.indexOf(point);
  return extended >= 0 ? extended + 128 : point;
}

function evaluateFunction(name, args) {
  const propagatedError = args.find(value => typeof value === 'string' && /^#(?:CYCLE|REF|DIV\/0|VALUE|NOM|FORMULE|NOMBRE|N\/A)/.test(value));
  if (propagatedError) return propagatedError;
  const text = index => String(args[index] ?? '');
  const number = index => numeric(args[index]);
  const count = args.length;
  switch (name) {
    case 'PROPER':
      return count === 1 ? properCase(args[0]) : '#N/A';
    case 'EXACT':
      return count === 2 ? text(0) === text(1) : '#N/A';
    case 'REPLACE': {
      if (count !== 4) return '#N/A';
      const start = integer(args[1]), length = integer(args[2]);
      if (!Number.isInteger(start) || !Number.isInteger(length) || start < 1 || length < 0) return '#VALUE!';
      const source = text(0), replacement = text(3);
      return source.slice(0, start - 1) + replacement + source.slice(start - 1 + length);
    }
    case 'REPT': {
      if (count !== 2) return '#N/A';
      const repeats = integer(args[1]), source = text(0);
      if (!Number.isInteger(repeats) || repeats < 0 || repeats > V20_MAX_TEXT_LENGTH || source.length * repeats > V20_MAX_TEXT_LENGTH) return '#VALUE!';
      return source.repeat(repeats);
    }
    case 'CLEAN':
      return count === 1 ? text(0).replace(/[\u0000-\u001F\u007F]/g, '') : '#N/A';
    case 'CHAR': {
      const code = integer(args[0]);
      return count === 1 && code >= 1 && code <= 255 ? charFromCode(code) : '#VALUE!';
    }
    case 'CODE': {
      const source = text(0);
      return count === 1 && source.length ? codeFromText(source) : '#VALUE!';
    }
    case 'SIGN': {
      const value = number(0);
      return count === 1 && Number.isFinite(value) ? Math.sign(value) : '#VALUE!';
    }
    case 'TRUNC': {
      if (count < 1 || count > 2) return '#N/A';
      const value = number(0), digits = count === 1 ? 0 : integer(args[1]);
      if (!Number.isFinite(value) || !Number.isInteger(digits) || digits < -12 || digits > 12) return '#VALUE!';
      const factor = 10 ** digits;
      return Math.trunc(value * factor) / factor;
    }
    case 'FACT': {
      const value = integer(args[0]);
      if (count !== 1 || !Number.isInteger(value) || value < 0 || value > 170) return '#NOMBRE!';
      let result = 1;
      for (let factor = 2; factor <= value; factor++) result *= factor;
      return result;
    }
    case 'COMBIN': {
      const n = integer(args[0]), k = integer(args[1]);
      if (count !== 2 || !Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n || n > 170) return '#NOMBRE!';
      const steps = Math.min(k, n - k);
      let result = 1;
      for (let index = 1; index <= steps; index++) result = result * (n - steps + index) / index;
      return Math.round(result);
    }
    case 'GCD':
    case 'LCM': {
      if (!count || count > 30) return '#N/A';
      const values = args.map(integer);
      if (values.some(value => !Number.isSafeInteger(value))) return '#NOMBRE!';
      let result = name === 'GCD' ? 0 : 1;
      for (const value of values) {
        const absolute = Math.abs(value);
        if (name === 'GCD') result = gcdPair(result, absolute);
        else {
          if (result === 0 || absolute === 0) result = 0;
          else result = Math.abs(result / gcdPair(result, absolute) * absolute);
        }
        if (!Number.isSafeInteger(result)) return '#NOMBRE!';
      }
      return result;
    }
    case 'DEGREES':
    case 'RADIANS':
    case 'SIN':
    case 'COS':
    case 'TAN':
    case 'ASIN':
    case 'ACOS':
    case 'ATAN': {
      const value = number(0);
      if (count !== 1 || !Number.isFinite(value)) return '#VALUE!';
      if (name === 'DEGREES') return value * 180 / Math.PI;
      if (name === 'RADIANS') return value * Math.PI / 180;
      if (name === 'SIN') return Math.sin(value);
      if (name === 'COS') return Math.cos(value);
      if (name === 'TAN') return Math.tan(value);
      if (name === 'ASIN') return Math.abs(value) > 1 ? '#NOMBRE!' : Math.asin(value);
      if (name === 'ACOS') return Math.abs(value) > 1 ? '#NOMBRE!' : Math.acos(value);
      return Math.atan(value);
    }
    case 'ATAN2': {
      const x = number(0), y = number(1);
      return count === 2 && Number.isFinite(x) && Number.isFinite(y) && (x !== 0 || y !== 0) ? Math.atan2(y, x) : '#DIV/0!';
    }
    case 'LOG10': {
      const value = number(0);
      return count === 1 && value > 0 ? Math.log10(value) : '#NOMBRE!';
    }
    default:
      return null;
  }
}

/**
 * Évalue le sous-ensemble de fonctions V20. Les fonctions historiques sont déléguées au moteur V19.
 * Les références et plages sont bornées ; aucune formule n'est exécutée comme du JavaScript.
 */
export function evaluateJacopoFormulaV20(input, grid, baseEvaluatorV19, baseEvaluatorV15, options = {}) {
  if (typeof baseEvaluatorV19 !== 'function' || typeof baseEvaluatorV15 !== 'function') return '#ERREUR!';
  const source = String(input ?? '').trim();
  if (!source.startsWith('=')) return source;
  const activeRefs = options.activeRefs instanceof Set ? options.activeRefs : new Set();

  const evaluateFormula = (formula, depth = 0) => {
    if (depth > 32) return '#CYCLE!';
    const body = String(formula ?? '').trim().replace(/^=/, '');
    const call = parseCall(body);
    if (!call) return baseEvaluatorV19(`=${body}`, grid, baseEvaluatorV15, { activeRefs });
    const name = ALIASES[call.name];
    if (!name) return baseEvaluatorV19(`=${body}`, grid, baseEvaluatorV15, { activeRefs });

    const evaluateCell = (row, column) => {
      if (row < 0 || column < 0 || row >= 10000 || column >= 200) return '#REF!';
      const key = `${row}:${column}`;
      if (activeRefs.has(key)) return '#CYCLE!';
      const raw = grid?.[row]?.[column] ?? '';
      if (typeof raw !== 'string' || !raw.startsWith('=')) return raw;
      activeRefs.add(key);
      const result = evaluateFormula(raw, depth + 1);
      activeRefs.delete(key);
      return result;
    };

    const evaluateAtom = argument => {
      const value = String(argument ?? '').trim();
      if (!value) return '';
      if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) return value.slice(1, -1).replace(/""/g, '"');
      if (/^(VRAI|TRUE)$/i.test(value)) return true;
      if (/^(FAUX|FALSE)$/i.test(value)) return false;
      const cell = parseCellAddress(value);
      if (cell) return evaluateCell(cell.row, cell.column);
      if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:E[+-]?\d+)?$/i.test(value)) return Number(value);
      if (/^[A-Z0-9_.]+\s*\(/i.test(value)) return evaluateFormula(`=${value}`, depth + 1);
      return baseEvaluatorV19(`=${value}`, grid, baseEvaluatorV15, { activeRefs });
    };

    const args = call.args.map(evaluateAtom);
    const result = evaluateFunction(name, args);
    if (result === null) return baseEvaluatorV19(`=${body}`, grid, baseEvaluatorV15, { activeRefs });
    return result;
  };

  return evaluateFormula(source);
}

export function jacopoFormulaToExcelV20(formula, baseFormatterV19) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  const base = typeof baseFormatterV19 === 'function' ? baseFormatterV19(formula) : formula;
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
        output += EXCEL_ALIASES[key] && base[look] === '(' ? EXCEL_ALIASES[key] : token;
        index += token.length;
        continue;
      }
    }
    output += !quoted && character === ';' ? ',' : character;
    index++;
  }
  return output;
}
