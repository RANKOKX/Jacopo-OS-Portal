/* Jacopo OS Portal V37 — tri hiérarchique à plusieurs niveaux pour le Tableur. */
import { parseSortNumberV36, parseSortDateV36, inspectSortRowsV36 } from './v36-workspace.js?v=36.0';

export const JACOPO_V37_VERSION = '37.0.0';
export const JACOPO_V37_CACHE = 'jacopo-os-v37-shell';
export const V37_MAX_SORT_LEVELS = 3;
export const V37_MAX_SORT_ROWS = 10000;
export const V37_MAX_SORT_COLUMNS = 200;

function v37Blank(value) {
  return value === null || value === undefined || String(value).trim() === '';
}

function v37Text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function v37CompareText(left, right) {
  return String(left).localeCompare(String(right), 'fr-FR', { numeric: true, sensitivity: 'base' });
}

function v37ResolveMode(values, requested) {
  if (['text', 'number', 'date'].includes(requested)) return requested;
  const nonBlank = values.filter(value => !v37Blank(value));
  if (nonBlank.length && nonBlank.every(value => parseSortNumberV36(value) !== null)) return 'number';
  if (nonBlank.length && nonBlank.every(value => parseSortDateV36(value) !== null)) return 'date';
  return 'text';
}

function v37NormalizeLevels(options) {
  const settings = options && typeof options === 'object' ? options : {};
  const source = Array.isArray(settings.levels)
    ? settings.levels
    : [{ columnIndex: settings.columnIndex, direction: settings.direction, mode: settings.mode }];
  if (source.length > V37_MAX_SORT_LEVELS) return { error: `Le tri accepte au maximum ${V37_MAX_SORT_LEVELS} niveaux.` };
  if (!source.length) return { error: 'Ajoutez au moins un niveau de tri.' };
  const seen = new Set();
  const levels = [];
  for (const [index, raw] of source.entries()) {
    const columnIndex = Number(raw?.columnIndex);
    if (!Number.isInteger(columnIndex) || columnIndex < 0 || columnIndex >= V37_MAX_SORT_COLUMNS) {
      return { error: `La colonne du niveau ${index + 1} est invalide.` };
    }
    if (seen.has(columnIndex)) return { error: 'Chaque niveau doit utiliser une colonne différente.' };
    seen.add(columnIndex);
    const direction = raw?.direction === 'desc' ? 'desc' : raw?.direction === 'asc' || raw?.direction === undefined ? 'asc' : null;
    if (!direction) return { error: `L’ordre du niveau ${index + 1} est invalide.` };
    const mode = raw?.mode === undefined ? 'auto' : ['auto', 'text', 'number', 'date'].includes(raw.mode) ? raw.mode : null;
    if (!mode) return { error: `Le type du niveau ${index + 1} est invalide.` };
    levels.push({ columnIndex, direction, requestedMode: mode });
  }
  return { levels };
}

function v37ValueKey(value, mode) {
  if (mode === 'number') return parseSortNumberV36(value);
  if (mode === 'date') return parseSortDateV36(value);
  return v37Text(value);
}

function v37CompareLevel(left, right, level) {
  const leftBlank = v37Blank(left.value);
  const rightBlank = v37Blank(right.value);
  if (leftBlank !== rightBlank) return leftBlank ? 1 : -1;
  if (leftBlank && rightBlank) return 0;
  if (level.mode !== 'text') {
    const leftInvalid = left.key === null;
    const rightInvalid = right.key === null;
    if (leftInvalid !== rightInvalid) return leftInvalid ? 1 : -1;
    if (leftInvalid && rightInvalid) {
      const invalidComparison = v37CompareText(left.value, right.value);
      return level.direction === 'desc' ? -invalidComparison : invalidComparison;
    }
  }
  let result = 0;
  if (level.mode === 'text') result = v37CompareText(left.key, right.key);
  else result = left.key < right.key ? -1 : left.key > right.key ? 1 : 0;
  return level.direction === 'desc' ? -result : result;
}

/** Trie les lignes complètes selon un à trois critères hiérarchiques sans muter la matrice source. */
export function sortMatrixRowsV37(matrix, options = {}, valueGetter = value => value) {
  options = options && typeof options === 'object' ? options : {};
  if (!Array.isArray(matrix)) return { error: 'La feuille doit être une matrice de lignes.' };
  if (matrix.length > V37_MAX_SORT_ROWS) return { error: `La feuille dépasse ${V37_MAX_SORT_ROWS.toLocaleString('fr-FR')} lignes.` };
  if (matrix.some(row => Array.isArray(row) && row.length > V37_MAX_SORT_COLUMNS)) return { error: `La feuille dépasse ${V37_MAX_SORT_COLUMNS} colonnes.` };
  const normalized = v37NormalizeLevels(options);
  if (normalized.error) return normalized;
  const hasHeader = options.hasHeader !== false;
  const info = inspectSortRowsV36(matrix, hasHeader);
  if (info.error) return info;
  const levels = normalized.levels.map(level => {
    const values = [];
    for (let row = info.startRow; row <= info.endRow; row++) {
      const raw = Array.isArray(matrix[row]) ? matrix[row][level.columnIndex] : '';
      let display = raw;
      try { display = valueGetter(raw, row, level.columnIndex); } catch { display = raw; }
      values.push(display);
    }
    const mode = v37ResolveMode(values, level.requestedMode);
    return { ...level, mode };
  });
  const copy = matrix.map(row => Array.isArray(row) ? row.slice() : []);
  if (info.count < 2) {
    return { matrix: copy, sourceRows: [], ...info, levels, count: info.count, changed: false };
  }
  const entries = [];
  for (let row = info.startRow; row <= info.endRow; row++) {
    const values = levels.map(level => {
      const raw = Array.isArray(matrix[row]) ? matrix[row][level.columnIndex] : '';
      let display = raw;
      try { display = valueGetter(raw, row, level.columnIndex); } catch { display = raw; }
      return { value: display, key: v37ValueKey(display, level.mode) };
    });
    entries.push({ row, values, original: entries.length });
  }
  entries.sort((left, right) => {
    for (let index = 0; index < levels.length; index++) {
      const comparison = v37CompareLevel(left.values[index], right.values[index], levels[index]);
      if (comparison) return comparison;
    }
    return left.original - right.original;
  });
  const sourceRows = entries.map(entry => entry.row);
  entries.forEach((entry, offset) => {
    const sourceRow = matrix[entry.row];
    copy[info.startRow + offset] = Array.isArray(sourceRow) ? sourceRow.slice() : [];
  });
  return {
    matrix: copy,
    sourceRows,
    ...info,
    levels,
    count: info.count,
    changed: sourceRows.some((row, index) => row !== info.startRow + index)
  };
}
