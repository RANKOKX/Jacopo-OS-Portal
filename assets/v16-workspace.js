/* Jacopo OS Portal V16 — fonctions de calcul, références relatives et récents sûrs. */
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from './v15-workspace.js?v=18.0';

const MAX_RECENTS = 12;
const MAX_ROWS = 10000;
const MAX_COLUMNS = 200;
const isRecord = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export function normalizeWorkspaceRecentsV16(value, limit = MAX_RECENTS) {
  const max = Math.max(1, Math.min(MAX_RECENTS, Math.trunc(Number(limit) || MAX_RECENTS)));
  const source = Array.isArray(value) ? value : [];
  const seen = new Set();
  const clean = [];
  for (const entry of source) {
    if (!isRecord(entry)) continue;
    const id = String(entry.id || '').trim().slice(0, 180);
    if (!id || seen.has(id)) continue;
    const openedAt = Number(entry.openedAt);
    const name = String(entry.name || 'Document sans titre').trim().slice(0, 180) || 'Document sans titre';
    const app = /^[a-z0-9-]{1,64}$/i.test(String(entry.app || '')) ? String(entry.app) : '';
    const type = ['note', 'file', 'project'].includes(entry.type) ? entry.type : 'file';
    if (!Number.isFinite(openedAt) || openedAt < 0) continue;
    seen.add(id);
    clean.push({ id, name, app, type, openedAt: Math.trunc(openedAt) });
  }
  return clean.sort((a, b) => b.openedAt - a.openedAt).slice(0, max);
}

export function recordWorkspaceRecentV16(existing, item, app = '', now = Date.now()) {
  if (!isRecord(item) || !String(item.id || '').trim()) return normalizeWorkspaceRecentsV16(existing);
  const entry = {
    id: String(item.id).trim().slice(0, 180),
    name: String(item.name || 'Document sans titre').trim().slice(0, 180) || 'Document sans titre',
    app: /^[a-z0-9-]{1,64}$/i.test(String(app || '')) ? String(app) : '',
    type: item.type === 'note' ? 'note' : (/\.(jbook|jdeck)\.json$/i.test(String(item.name || '')) ? 'project' : 'file'),
    openedAt: Math.max(0, Math.trunc(Number(now) || Date.now()))
  };
  return normalizeWorkspaceRecentsV16([entry, ...(Array.isArray(existing) ? existing : [])]);
}

export function searchWorkspaceItemsV16(items, query, limit = 8) {
  const term = String(query || '').trim().toLocaleLowerCase('fr');
  if (!term) return [];
  const max = Math.max(1, Math.min(20, Math.trunc(Number(limit) || 8)));
  return (Array.isArray(items) ? items : [])
    .filter(item => isRecord(item) && !item.deleted && item.id && String(item.name || '').toLocaleLowerCase('fr').includes(term))
    .sort((a, b) => {
      const aName = String(a.name || '').toLocaleLowerCase('fr');
      const bName = String(b.name || '').toLocaleLowerCase('fr');
      return Number(bName.startsWith(term)) - Number(aName.startsWith(term)) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    })
    .slice(0, max)
    .map(item => ({ id: String(item.id).slice(0, 180), name: String(item.name || 'Document').slice(0, 180), type: item.type === 'note' ? 'note' : 'file' }));
}

export function parseCellAddressV16(value) {
  const match = /^(\$?)([A-Z]{1,3})(\$?)(\d{1,7})$/i.exec(String(value || '').trim());
  if (!match) return null;
  let column = 0;
  for (const letter of match[2].toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64;
  const row = Number(match[4]);
  if (row < 1 || row > MAX_ROWS || column < 1 || column > MAX_COLUMNS) return null;
  return { row: row - 1, column: column - 1, absoluteColumn: Boolean(match[1]), absoluteRow: Boolean(match[3]) };
}

function columnNameV16(index) {
  let number = index + 1;
  let output = '';
  while (number > 0) {
    const remainder = (number - 1) % 26;
    output = String.fromCharCode(65 + remainder) + output;
    number = Math.floor((number - 1) / 26);
  }
  return output;
}

export function translateFormulaReferencesV16(formula, rowOffset = 0, columnOffset = 0) {
  const source = String(formula ?? '');
  if (!source.startsWith('=')) return source;
  const rowDelta = Math.trunc(Number(rowOffset) || 0);
  const columnDelta = Math.trunc(Number(columnOffset) || 0);
  let output = '';
  let index = 0;
  let quoted = false;
  while (index < source.length) {
    const char = source[index];
    if (char === '"') {
      output += char;
      if (quoted && source[index + 1] === '"') { output += '"'; index += 2; continue; }
      quoted = !quoted;
      index++;
      continue;
    }
    if (!quoted) {
      const match = /^(\$?)([A-Z]{1,3})(\$?)(\d{1,7})/i.exec(source.slice(index));
      if (match) {
        const previous = source[index - 1] || '';
        const next = source[index + match[0].length] || '';
        const bounded = !/[A-Z0-9_.]/i.test(previous) && !/[A-Z0-9_]/i.test(next);
        if (bounded) {
          const parsed = parseCellAddressV16(match[0]);
          if (parsed) {
            const row = parsed.row + (parsed.absoluteRow ? 0 : rowDelta);
            const column = parsed.column + (parsed.absoluteColumn ? 0 : columnDelta);
            if (row < 0 || row >= MAX_ROWS || column < 0 || column >= MAX_COLUMNS) output += '#REF!';
            else output += `${parsed.absoluteColumn ? '$' : ''}${columnNameV16(column)}${parsed.absoluteRow ? '$' : ''}${row + 1}`;
            index += match[0].length;
            continue;
          }
        }
      }
    }
    output += char;
    index++;
  }
  return output;
}

export function evaluateJacopoFormulaV16(input, grid, options = {}) {
  return evaluateJacopoFormulaV15(input, grid, options);
}

export function jacopoFormulaToExcelV16(formula) {
  return jacopoFormulaToExcelV15(formula);
}
