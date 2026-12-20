/* Jacopo OS Portal V38 — filtres avancés non destructifs pour le Tableur. */
import { parseSortNumberV36, parseSortDateV36 } from './v36-workspace.js?v=36.0';

export const JACOPO_V38_VERSION = '38.0.0';
export const JACOPO_V38_CACHE = 'jacopo-os-v38-shell';
export const V38_MAX_FILTER_RULES = 8;
export const V38_MAX_FILTER_ROWS = 10000;
export const V38_MAX_FILTER_COLUMNS = 200;

const V38_OPERATORS = new Set(['contains','not-contains','equals','not-equals','starts-with','ends-with','gt','gte','lt','lte','between','empty','not-empty']);
const V38_MODES = new Set(['auto','text','number','date']);
const v38Blank = value => value === null || value === undefined || String(value).trim() === '';
const v38Text = value => String(value ?? '').trim();
const v38Fold = value => v38Text(value).toLocaleLowerCase('fr-FR');
const v38CompareText = (left,right) => String(left).localeCompare(String(right),'fr-FR',{numeric:true,sensitivity:'base'});

function v38ResolveMode(values, requested='auto') {
  if (requested !== 'auto') return requested;
  const nonBlank = values.filter(value => !v38Blank(value));
  if (nonBlank.length && nonBlank.every(value => parseSortNumberV36(value) !== null)) return 'number';
  if (nonBlank.length && nonBlank.every(value => parseSortDateV36(value) !== null)) return 'date';
  return 'text';
}

function v38Comparable(value, mode) {
  if (mode === 'number') return parseSortNumberV36(value);
  if (mode === 'date') return parseSortDateV36(value);
  return v38Fold(value);
}

export function normalizeFilterConfigV38(config={}, columnCount=V38_MAX_FILTER_COLUMNS) {
  const source = config && typeof config === 'object' ? config : {};
  if (!Number.isInteger(columnCount) || columnCount < 1 || columnCount > V38_MAX_FILTER_COLUMNS) return { error: 'Le nombre de colonnes est invalide.' };
  const rules = Array.isArray(source.filters) ? source.filters : [];
  if (rules.length > V38_MAX_FILTER_RULES) return { error: `Le filtre accepte au maximum ${V38_MAX_FILTER_RULES} critères.` };
  const seen = new Set();
  const filters = [];
  for (const [index, raw] of rules.entries()) {
    const columnIndex = Number(raw?.columnIndex);
    if (!Number.isInteger(columnIndex) || columnIndex < 0 || columnIndex >= columnCount) return { error: `La colonne du critère ${index+1} est invalide.` };
    if (seen.has(columnIndex)) return { error: 'Chaque critère doit utiliser une colonne différente.' };
    seen.add(columnIndex);
    const operator = String(raw?.operator || 'contains');
    if (!V38_OPERATORS.has(operator)) return { error: `L’opérateur du critère ${index+1} est invalide.` };
    const mode = String(raw?.mode || 'auto');
    if (!V38_MODES.has(mode)) return { error: `Le type du critère ${index+1} est invalide.` };
    const value = String(raw?.value ?? '').slice(0,500);
    const value2 = String(raw?.value2 ?? '').slice(0,500);
    if (!['empty','not-empty'].includes(operator) && !value.trim()) return { error: `Saisissez une valeur pour le critère ${index+1}.` };
    if (operator === 'between' && !value2.trim()) return { error: `Saisissez la seconde limite du critère ${index+1}.` };
    filters.push({ columnIndex, operator, mode, value, value2 });
  }
  return { filters, logic: source.logic === 'or' ? 'or' : 'and', hasHeader: source.hasHeader !== false };
}

function v38RuleMatches(value, rule, mode) {
  const operator = rule.operator;
  const blank = v38Blank(value);
  if (operator === 'empty') return blank;
  if (operator === 'not-empty') return !blank;
  if (blank) return false;
  const actualText = v38Fold(value);
  const expectedText = v38Fold(rule.value);
  if (operator === 'contains') return actualText.includes(expectedText);
  if (operator === 'not-contains') return !actualText.includes(expectedText);
  if (operator === 'starts-with') return actualText.startsWith(expectedText);
  if (operator === 'ends-with') return actualText.endsWith(expectedText);
  const actual = v38Comparable(value, mode);
  const expected = v38Comparable(rule.value, mode);
  if (operator === 'equals') return actual !== null && expected !== null ? actual === expected : actualText === expectedText;
  if (operator === 'not-equals') return actual !== null && expected !== null ? actual !== expected : actualText !== expectedText;
  if (['gt','gte','lt','lte','between'].includes(operator)) {
    if (actual === null || expected === null) return false;
    if (operator === 'gt') return actual > expected;
    if (operator === 'gte') return actual >= expected;
    if (operator === 'lt') return actual < expected;
    if (operator === 'lte') return actual <= expected;
    const upper = v38Comparable(rule.value2, mode);
    if (upper === null) return false;
    const min = expected < upper ? expected : upper;
    const max = expected < upper ? upper : expected;
    return actual >= min && actual <= max;
  }
  return false;
}

/** Filtre les lignes à l’affichage uniquement : la matrice source n’est jamais mutée. */
export function filterMatrixRowsV38(matrix, config={}, valueGetter=value=>value) {
  if (!Array.isArray(matrix)) return { error: 'La feuille doit être une matrice de lignes.' };
  if (matrix.length > V38_MAX_FILTER_ROWS) return { error: `La feuille dépasse ${V38_MAX_FILTER_ROWS.toLocaleString('fr-FR')} lignes.` };
  if (matrix.some(row => Array.isArray(row) && row.length > V38_MAX_FILTER_COLUMNS)) return { error: `La feuille dépasse ${V38_MAX_FILTER_COLUMNS} colonnes.` };
  const columnCount = Math.max(1,...matrix.map(row => Array.isArray(row) ? row.length : 0));
  const normalized = normalizeFilterConfigV38(config,columnCount);
  if (normalized.error) return normalized;
  const hasHeader = normalized.hasHeader;
  const startRow = hasHeader ? 1 : 0;
  const filters = normalized.filters;
  const allRows = matrix.map((_,index)=>index);
  if (!filters.length) return { visibleRows:allRows, matchedRows:allRows.slice(startRow), totalRows:Math.max(0,matrix.length-startRow), matchedCount:Math.max(0,matrix.length-startRow), hiddenCount:0, filters, logic:normalized.logic, hasHeader };
  const resolved = filters.map(rule => {
    const values=[];
    for(let row=startRow;row<matrix.length;row++) {
      let value=Array.isArray(matrix[row])?matrix[row][rule.columnIndex]:'';
      try { value=valueGetter(value,row,rule.columnIndex); } catch { /* La valeur brute reste exploitable. */ }
      values.push(value);
    }
    return { ...rule, resolvedMode:v38ResolveMode(values,rule.mode) };
  });
  const matchedRows=[];
  for(let row=startRow;row<matrix.length;row++) {
    const checks=resolved.map(rule=>{
      let value=Array.isArray(matrix[row])?matrix[row][rule.columnIndex]:'';
      try { value=valueGetter(value,row,rule.columnIndex); } catch { /* La valeur brute reste exploitable. */ }
      return v38RuleMatches(value,rule,rule.resolvedMode);
    });
    const matches=normalized.logic==='or'?checks.some(Boolean):checks.every(Boolean);
    if(matches)matchedRows.push(row);
  }
  const visibleRows=hasHeader&&matrix.length?[0,...matchedRows]:matchedRows;
  return { visibleRows, matchedRows, totalRows:Math.max(0,matrix.length-startRow), matchedCount:matchedRows.length, hiddenCount:Math.max(0,matrix.length-startRow-matchedRows.length), filters:resolved, logic:normalized.logic, hasHeader };
}
