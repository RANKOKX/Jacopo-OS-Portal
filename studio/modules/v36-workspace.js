/* Jacopo OS Portal V36 — tri avancé et stable pour le Tableur. */
export const JACOPO_V36_VERSION = '36.0.0';
export const JACOPO_V36_CACHE = 'jacopo-os-v36-shell';
export const V36_MAX_SORT_ROWS = 10000;
export const V36_MAX_SORT_COLUMNS = 200;

function v36Text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

export function parseSortNumberV36(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  let text = v36Text(value);
  if (!text) return null;
  let negative = false;
  if (/^\(.*\)$/.test(text)) {
    negative = true;
    text = text.slice(1, -1);
  }
  text = text.replace(/[\u00a0\u202f\s]/g, '').replace(/[€$£]/g, '');
  const percent = text.endsWith('%');
  if (percent) text = text.slice(0, -1);
  if (text.includes(',') && text.includes('.')) text = text.replace(/\./g, '').replace(',', '.');
  else if (text.includes(',')) text = text.replace(',', '.');
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
  const number = Number(text) * (negative ? -1 : 1);
  if (!Number.isFinite(number)) return null;
  return percent ? number / 100 : number;
}

export function parseSortDateV36(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (value < 0 || value > 2958465) return null;
    return Date.UTC(1899, 11, 30) + Math.round(value * 86400000);
  }
  const text = v36Text(value);
  if (!text) return null;
  const french = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(text);
  if (french) {
    const [, dayText, monthText, yearText, hourText = '0', minuteText = '0', secondText = '0'] = french;
    const day = Number(dayText), month = Number(monthText), year = Number(yearText);
    const hour = Number(hourText), minute = Number(minuteText), second = Number(secondText);
    const stamp = Date.UTC(year, month - 1, day, hour, minute, second);
    const date = new Date(stamp);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day || hour > 23 || minute > 59 || second > 59) return null;
    return stamp;
  }
  if (!/^\d{4}-\d{2}-\d{2}(?:[T ].*)?$/.test(text)) return null;
  const stamp = Date.parse(text);
  return Number.isNaN(stamp) ? null : stamp;
}

function v36CompareText(a, b) {
  return String(a).localeCompare(String(b), 'fr-FR', { numeric: true, sensitivity: 'base' });
}

function v36IsBlank(value) {
  return value === null || value === undefined || String(value).trim() === '';
}

function v36ResolveMode(values, requested) {
  if (['text', 'number', 'date'].includes(requested)) return requested;
  const nonBlank = values.filter(value => !v36IsBlank(value));
  if (nonBlank.length && nonBlank.every(value => parseSortNumberV36(value) !== null)) return 'number';
  if (nonBlank.length && nonBlank.every(value => parseSortDateV36(value) !== null)) return 'date';
  return 'text';
}

export function inspectSortRowsV36(matrix, hasHeader = true) {
  if (!Array.isArray(matrix)) return { error: 'La feuille doit être une matrice de lignes.' };
  if (matrix.length > V36_MAX_SORT_ROWS) return { error: `La feuille dépasse ${V36_MAX_SORT_ROWS.toLocaleString('fr-FR')} lignes.` };
  const startRow = hasHeader ? 1 : 0;
  let endRow = startRow - 1;
  for (let row = matrix.length - 1; row >= startRow; row--) {
    const values = Array.isArray(matrix[row]) ? matrix[row] : [];
    if (values.some(value => !v36IsBlank(value))) {
      endRow = row;
      break;
    }
  }
  return { startRow, endRow, count: Math.max(0, endRow - startRow + 1), hasHeader: !!hasHeader };
}

export function sortMatrixRowsV36(matrix, options = {}, valueGetter = value => value) {
  if (!Array.isArray(matrix)) return { error: 'La feuille doit être une matrice de lignes.' };
  if (matrix.length > V36_MAX_SORT_ROWS) return { error: `La feuille dépasse ${V36_MAX_SORT_ROWS.toLocaleString('fr-FR')} lignes.` };
  const columnIndex = Number(options.columnIndex);
  if (!Number.isInteger(columnIndex) || columnIndex < 0 || columnIndex >= V36_MAX_SORT_COLUMNS) return { error: 'La colonne sélectionnée est invalide.' };
  const direction = options.direction === 'desc' ? 'desc' : 'asc';
  const hasHeader = options.hasHeader !== false;
  const requestedMode = ['auto', 'text', 'number', 'date'].includes(options.mode) ? options.mode : 'auto';
  const info = inspectSortRowsV36(matrix, hasHeader);
  if (info.error) return info;
  const copy = matrix.map(row => Array.isArray(row) ? row.slice() : []);
  if (info.count < 2) return { matrix: copy, sourceRows: [], ...info, columnIndex, direction, mode: requestedMode, changed: false };
  const entries = [];
  for (let row = info.startRow; row <= info.endRow; row++) {
    const raw = Array.isArray(matrix[row]) ? matrix[row][columnIndex] : '';
    let display = raw;
    try { display = valueGetter(raw, row, columnIndex); } catch { display = raw; }
    entries.push({ row, raw, value: display, original: entries.length });
  }
  const mode = v36ResolveMode(entries.map(entry => entry.value), requestedMode);
  const keyOf = value => mode === 'number' ? parseSortNumberV36(value) : mode === 'date' ? parseSortDateV36(value) : v36Text(value);
  entries.forEach(entry => { entry.key = keyOf(entry.value); });
  entries.sort((a, b) => {
    const aBlank = v36IsBlank(a.value), bBlank = v36IsBlank(b.value);
    if (aBlank !== bBlank) return aBlank ? 1 : -1;
    if (mode !== 'text') {
      const aInvalid = a.key === null, bInvalid = b.key === null;
      if (aInvalid !== bInvalid) return aInvalid ? 1 : -1;
    }
    let comparison = 0;
    if (mode === 'text') comparison = v36CompareText(a.key, b.key);
    else if (a.key === null || b.key === null) comparison = v36CompareText(a.value, b.value);
    else comparison = a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    if (comparison && direction === 'desc') comparison *= -1;
    return comparison || a.original - b.original;
  });
  const sourceRows = entries.map(entry => entry.row);
  entries.forEach((entry, offset) => { copy[info.startRow + offset] = Array.isArray(matrix[entry.row]) ? matrix[entry.row].slice() : []; });
  return { matrix: copy, sourceRows, ...info, columnIndex, direction, mode, changed: sourceRows.some((row, index) => row !== info.startRow + index) };
}

export function remapSortedFormulaReferencesV36(matrix, sourceRows, startRow = 0, translateFormula = value => value) {
  if (!Array.isArray(matrix) || !Array.isArray(sourceRows) || typeof translateFormula !== 'function') throw new TypeError('Arguments de déplacement de formules invalides.');
  const output = matrix.map(row => Array.isArray(row) ? row.slice() : []);
  sourceRows.forEach((sourceRow, offset) => {
    const destinationRow = Number(startRow) + offset;
    const row = output[destinationRow];
    if (!Array.isArray(row)) return;
    const rowOffset = destinationRow - Number(sourceRow);
    if (!rowOffset) return;
    row.forEach((value, column) => {
      if (typeof value === 'string' && value.startsWith('=')) row[column] = translateFormula(value, rowOffset, 0);
    });
  });
  return output;
}
