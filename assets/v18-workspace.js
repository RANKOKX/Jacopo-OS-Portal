/* Jacopo OS Portal V18 — recherche globale tolérante et grille paginée. */
import { normalizeWorkspaceCommandsV17 } from './v17-workspace.js?v=19.0';

export const JACOPO_V18_VERSION = '18.0.0';
export const JACOPO_V18_CACHE = 'jacopo-os-v18-shell';
export const V18_SHEET_MAX_ROWS = 10000;
export const V18_SHEET_MAX_COLUMNS = 200;
export const V18_SHEET_PAGE_ROWS = 100;
export const V18_SHEET_PAGE_COLUMNS = 26;

const clean = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').replace(/[^a-z0-9._-]+/g, ' ').trim();
const words = value => clean(value).split(/\s+/).filter(Boolean);

function withinOneEdit(left, right) {
  if (left === right) return true;
  if (Math.abs(left.length - right.length) > 1 || Math.min(left.length, right.length) < 4) return false;
  let a = 0, b = 0, edits = 0;
  while (a < left.length && b < right.length) {
    if (left[a] === right[b]) { a++; b++; continue; }
    if (++edits > 1) return false;
    if (left.length > right.length) a++;
    else if (right.length > left.length) b++;
    else { a++; b++; }
  }
  if (a < left.length || b < right.length) edits++;
  return edits <= 1;
}

export function searchWorkspaceCommandsV18(commands, query, limit = 14) {
  const normalized = normalizeWorkspaceCommandsV17(commands, 200);
  const terms = words(query);
  const max = Math.max(1, Math.min(50, Math.trunc(Number(limit) || 14)));
  if (!terms.length) return normalized.filter(entry => !entry.disabled).slice(0, max).map(entry => ({ ...entry, score: 0 }));
  const ranked = [];
  normalized.forEach((entry, order) => {
    if (entry.disabled) return;
    const titleWords = words(entry.title);
    const subtitleWords = words(entry.subtitle);
    const keywordWords = words(entry.keywords.join(' '));
    const typeWords = entry.type === 'app' ? ['ouvrir', 'lancer', 'application', 'logiciel'] : entry.type === 'document' ? ['ouvrir', 'fichier', 'document'] : ['action', 'commande'];
    const fields = [...titleWords, ...keywordWords, ...subtitleWords, ...typeWords, ...words(entry.id)];
    let score = 0, matched = 0;
    for (const term of terms) {
      let best = 0;
      if (titleWords.includes(term)) best = 1200;
      else if (titleWords.some(word => word.startsWith(term))) best = 950;
      else if (clean(entry.title).includes(term)) best = 760;
      else if (keywordWords.includes(term)) best = 650;
      else if (keywordWords.some(word => word.startsWith(term))) best = 530;
      else if (fields.some(word => word.startsWith(term))) best = 410;
      else if (fields.some(word => word.includes(term))) best = 280;
      else if (fields.some(word => withinOneEdit(word, term))) best = 170;
      if (best) { matched++; score += best; }
    }
    if (matched === terms.length) score += 240;
    else score -= (terms.length - matched) * 260;
    if (matched) ranked.push({ ...entry, score, _order: order });
  });
  return ranked.sort((a, b) => b.score - a.score || a._order - b._order).slice(0, max).map(({ _order, ...entry }) => entry);
}

export function sheetColumnLabelV18(index) {
  let number = Math.trunc(Number(index)) + 1;
  if (!Number.isFinite(number) || number < 1 || number > V18_SHEET_MAX_COLUMNS) return '';
  let label = '';
  while (number > 0) {
    const remainder = (number - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    number = Math.floor((number - 1) / 26);
  }
  return label;
}

function boundedInteger(value, fallback, min, max) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.trunc(number))) : fallback;
}

export function getSheetViewportV18(totalRows, totalColumns, rowPage = 0, columnPage = 0, options = {}) {
  const maxRows = boundedInteger(options.maxRows, V18_SHEET_MAX_ROWS, 1, V18_SHEET_MAX_ROWS);
  const maxColumns = boundedInteger(options.maxColumns, V18_SHEET_MAX_COLUMNS, 1, V18_SHEET_MAX_COLUMNS);
  const rowsPerPage = boundedInteger(options.rowsPerPage, V18_SHEET_PAGE_ROWS, 1, 500);
  const columnsPerPage = boundedInteger(options.columnsPerPage, V18_SHEET_PAGE_COLUMNS, 1, 50);
  const rows = boundedInteger(totalRows, 1, 0, maxRows);
  const columns = boundedInteger(totalColumns, 1, 0, maxColumns);
  const rowPages = Math.max(1, Math.ceil(rows / rowsPerPage));
  const columnPages = Math.max(1, Math.ceil(columns / columnsPerPage));
  const safeRowPage = boundedInteger(rowPage, 0, 0, rowPages - 1);
  const safeColumnPage = boundedInteger(columnPage, 0, 0, columnPages - 1);
  const rowStart = safeRowPage * rowsPerPage;
  const columnStart = safeColumnPage * columnsPerPage;
  return Object.freeze({
    rows, columns, rowsPerPage, columnsPerPage,
    rowPage: safeRowPage, columnPage: safeColumnPage,
    rowPages, columnPages,
    rowStart, rowEnd: Math.min(rows, rowStart + rowsPerPage),
    columnStart, columnEnd: Math.min(columns, columnStart + columnsPerPage),
    visibleRows: Math.max(0, Math.min(rowsPerPage, rows - rowStart)),
    visibleColumns: Math.max(0, Math.min(columnsPerPage, columns - columnStart))
  });
}

export function getSheetPageForCellV18(row, column, options = {}) {
  const safeRow = boundedInteger(row, 0, 0, V18_SHEET_MAX_ROWS - 1);
  const safeColumn = boundedInteger(column, 0, 0, V18_SHEET_MAX_COLUMNS - 1);
  const rowsPerPage = boundedInteger(options.rowsPerPage, V18_SHEET_PAGE_ROWS, 1, 500);
  const columnsPerPage = boundedInteger(options.columnsPerPage, V18_SHEET_PAGE_COLUMNS, 1, 50);
  return Object.freeze({ rowPage: Math.floor(safeRow / rowsPerPage), columnPage: Math.floor(safeColumn / columnsPerPage) });
}
