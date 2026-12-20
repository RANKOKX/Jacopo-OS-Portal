/* Jacopo OS Portal V35 — outils de plage du Tableur. */
export const JACOPO_V35_VERSION = '35.0.0';
export const JACOPO_V35_CACHE = 'jacopo-os-v35-shell';
export const V35_MAX_RANGE_CELLS = 200000;

function columnNumberV35(label) {
  let value = 0;
  for (const character of String(label || '').toUpperCase()) {
    const code = character.charCodeAt(0);
    if (code < 65 || code > 90) return 0;
    value = value * 26 + code - 64;
  }
  return value;
}

function columnLabelV35(value) {
  let number = Number(value) + 1;
  if (!Number.isInteger(number) || number < 1 || number > 200) return null;
  let label = '';
  while (number > 0) {
    const remainder = (number - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    number = Math.floor((number - 1) / 26);
  }
  return label;
}

export function parseCellAddressV35(address) {
  const match = /^\s*\$?([A-Z]{1,3})\$?([1-9]\d{0,4})\s*$/i.exec(String(address ?? ''));
  if (!match) return null;
  const row = Number(match[2]);
  const column = columnNumberV35(match[1]);
  if (!column || column > 200 || row < 1 || row > 10000) return null;
  return Object.freeze({ row: row - 1, column: column - 1 });
}

export function formatCellAddressV35(row, column) {
  const rowNumber = Number(row), columnIndex = Number(column);
  const label = columnLabelV35(columnIndex);
  if (!label || !Number.isInteger(rowNumber) || rowNumber < 0 || rowNumber >= 10000) return null;
  return `${label}${rowNumber + 1}`;
}

export function normalizeRangeV35(startAddress, endAddress, options = {}) {
  const start = parseCellAddressV35(startAddress);
  const end = parseCellAddressV35(endAddress);
  if (!start || !end) return { error: 'Adresse de cellule invalide.' };
  const allowReverse = options.allowReverse === true;
  if (!allowReverse && (end.row < start.row || end.column < start.column)) {
    return { error: 'La cellule finale doit se trouver en bas et à droite de la cellule de départ.' };
  }
  const top = Math.min(start.row, end.row), bottom = Math.max(start.row, end.row);
  const left = Math.min(start.column, end.column), right = Math.max(start.column, end.column);
  const cells = (bottom - top + 1) * (right - left + 1);
  const limit = Number.isInteger(options.maxCells) ? options.maxCells : V35_MAX_RANGE_CELLS;
  if (cells > limit) return { error: `La plage dépasse la limite de ${limit.toLocaleString('fr-FR')} cellules.` };
  return Object.freeze({ start, end, top, bottom, left, right, rows: bottom - top + 1, columns: right - left + 1, cells });
}

export function extractRangeMatrixV35(grid, startAddress, endAddress, options = {}) {
  const range = normalizeRangeV35(startAddress, endAddress, options);
  if (range.error) return range;
  if (!Array.isArray(grid)) return { error: 'Aucune grille de données disponible.' };
  const matrix = [];
  for (let row = range.top; row <= range.bottom; row++) {
    const sourceRow = Array.isArray(grid[row]) ? grid[row] : [];
    const values = [];
    for (let column = range.left; column <= range.right; column++) {
      const value = sourceRow[column];
      values.push(value === null || value === undefined ? '' : String(value));
    }
    matrix.push(values);
  }
  return { ...range, matrix };
}

export function serializeTsvV35(matrix) {
  if (!Array.isArray(matrix)) throw new TypeError('La matrice doit être un tableau de lignes.');
  const tab = String.fromCharCode(9);
  const newline = String.fromCharCode(13, 10);
  const carriageReturn = String.fromCharCode(13);
  const lineFeed = String.fromCharCode(10);
  return matrix.map(row => {
    if (!Array.isArray(row)) throw new TypeError('Chaque ligne doit être un tableau.');
    return row.map(value => {
      const text = value === null || value === undefined ? '' : String(value);
      if (text.includes(tab) || text.includes(carriageReturn) || text.includes(lineFeed) || text.includes('"')) {
        return `"${text.replace(/"/g, '""')}"`;
      }
      return text;
    }).join(tab);
  }).join(newline);
}
