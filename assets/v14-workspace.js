/* Jacopo OS Portal V14 — formats de travail versionnés et CSV robuste. */
import {
  normalizeJacopoWorkbookProjectV13,
  encodeJacopoSheetMetadataV13,
  decodeJacopoSheetMetadataV13
} from './v13-workspace.js?v=19.0';

const MAX_PROJECT_BYTES = 8 * 1024 * 1024;
const MAX_METADATA_BYTES = 60000;
const MAX_CSV_BYTES = 12 * 1024 * 1024;
const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const jsonSize = value => new TextEncoder().encode(JSON.stringify(value)).length;

function cleanSheetMeta(input = {}) {
  const source = isObject(input) ? input : {};
  const prefixKeys = entries => Object.fromEntries(Object.entries(isObject(entries) ? entries : {}).map(([key, value]) => [
    /^\d{1,3}:\d{1,5}:\d{1,3}$/.test(key) ? key : `0:${key}`,
    value
  ]));
  const conditions = isObject(source.conditions)
    ? source.conditions
    : (isObject(source.condition) ? { 0: source.condition } : {});
  const safe = decodeJacopoSheetMetadataV13(JSON.stringify({
    validations: prefixKeys(source.validations),
    conditions,
    cellStyles: prefixKeys(source.cellStyles),
    frozenColumns: Math.max(0, Math.min(1, Number(source.frozenColumns) || 0))
  }));
  return {
    validations: Object.fromEntries(Object.entries(safe.validations).map(([key, value]) => [key.replace(/^0:/, ''), value])),
    condition: safe.conditions['0'] || null,
    cellStyles: Object.fromEntries(Object.entries(safe.cellStyles).map(([key, value]) => [key.replace(/^0:/, ''), value])),
    frozenRows: Math.max(0, Math.min(5, Number(source.frozenRows) || 0)),
    frozenColumns: Math.max(0, Math.min(1, Number(source.frozenColumns) || 0))
  };
}

function partitionLegacyMetadata(metadata = {}, sheetCount = 1) {
  const result = Array.from({ length: sheetCount }, () => ({ validations: {}, condition: null, cellStyles: {}, frozenRows: 0, frozenColumns: 0 }));
  const source = isObject(metadata) ? metadata : {};
  for (const [key, value] of Object.entries(isObject(source.validations) ? source.validations : {})) {
    const match = /^(\d{1,3}):(\d{1,5}):(\d{1,3})$/.exec(key);
    if (!match) continue;
    const index = Number(match[1]);
    if (result[index]) result[index].validations[`${match[2]}:${match[3]}`] = value;
  }
  for (const [key, value] of Object.entries(isObject(source.conditions) ? source.conditions : {})) {
    const index = Number(key);
    if (Number.isInteger(index) && result[index]) result[index].condition = value;
  }
  for (const [key, value] of Object.entries(isObject(source.cellStyles) ? source.cellStyles : {})) {
    const match = /^(\d{1,3}):(\d{1,5}):(\d{1,3})$/.exec(key);
    if (!match) continue;
    const index = Number(match[1]);
    if (result[index]) result[index].cellStyles[`${match[2]}:${match[3]}`] = value;
  }
  result.forEach((entry, index) => {
    const rows = Array.isArray(source.frozenRowsBySheet) ? source.frozenRowsBySheet[index] : (index === 0 ? source.frozenRows : 0);
    const columns = Array.isArray(source.frozenColumnsBySheet) ? source.frozenColumnsBySheet[index] : (index === 0 ? source.frozenColumns : 0);
    entry.frozenRows = Math.max(0, Math.min(5, Number(rows) || 0));
    entry.frozenColumns = Math.max(0, Math.min(1, Number(columns) || 0));
  });
  return result.map(cleanSheetMeta);
}

export function mergeSheetMetadataV14(sheetMetadata = []) {
  const validations = {}, conditions = {}, cellStyles = {};
  let frozenRows = 0, frozenColumns = 0;
  const frozenRowsBySheet = [], frozenColumnsBySheet = [];
  sheetMetadata.forEach((raw, index) => {
    const meta = cleanSheetMeta(raw);
    for (const [key, value] of Object.entries(meta.validations)) validations[`${index}:${key}`] = value;
    if (meta.condition) conditions[String(index)] = meta.condition;
    for (const [key, value] of Object.entries(meta.cellStyles)) cellStyles[`${index}:${key}`] = value;
    frozenRowsBySheet[index] = meta.frozenRows;
    frozenColumnsBySheet[index] = meta.frozenColumns;
    if (index === 0) {
      frozenRows = meta.frozenRows;
      frozenColumns = meta.frozenColumns;
    }
  });
  return { version: 3, validations, conditions, cellStyles, frozenRows, frozenColumns, frozenRowsBySheet, frozenColumnsBySheet };
}

export function normalizeJacopoWorkbookProjectV14(project) {
  if (!isObject(project) || project.format !== 'jacopo-workbook') throw new TypeError('Ce fichier n’est pas un classeur Jacopo reconnu.');
  const legacy = normalizeJacopoWorkbookProjectV13(project);
  const rawPerSheet = Array.isArray(project.sheetMetadata)
    ? project.sheetMetadata
    : (Array.isArray(project.metadataBySheet) ? project.metadataBySheet : null);
  const sheetMetadata = rawPerSheet
    ? legacy.sheets.map((_, index) => cleanSheetMeta(rawPerSheet[index] || {}))
    : partitionLegacyMetadata(project.metadata || legacy.metadata, legacy.sheets.length);
  const merged = mergeSheetMetadataV14(sheetMetadata);
  const result = {
    format: 'jacopo-workbook',
    version: 2,
    name: legacy.name,
    updatedAt: legacy.updatedAt,
    activeSheet: legacy.activeSheet,
    sheets: legacy.sheets,
    metadata: merged,
    sheetMetadata
  };
  if (jsonSize(result) > MAX_PROJECT_BYTES) throw new RangeError('Le projet Jacopo dépasse la limite de 8 Mo.');
  return result;
}

export function workbookProjectToLegacyV14(project) {
  const clean = normalizeJacopoWorkbookProjectV14(project);
  return {
    format: 'jacopo-workbook',
    version: 1,
    name: clean.name,
    updatedAt: clean.updatedAt,
    activeSheet: clean.activeSheet,
    sheets: clean.sheets,
    metadata: mergeSheetMetadataV14(clean.sheetMetadata)
  };
}

export function encodeJacopoSheetMetadataV14(metadata = {}, sheetCount = 1) {
  const source = isObject(metadata) ? metadata : {};
  // Les cartes globales sont la source de vérité pendant l'édition : les anciennes
  // versions V11/V13 les modifient directement. On les re-partitionne à chaque sauvegarde.
  const hasLegacyMaps = Object.keys(isObject(source.validations) ? source.validations : {}).length
    || Object.keys(isObject(source.conditions) ? source.conditions : {}).length
    || Object.keys(isObject(source.cellStyles) ? source.cellStyles : {}).length
    || Number(source.frozenRows) || Number(source.frozenColumns);
  const sheetMetadata = Array.isArray(source.sheetMetadata) && !hasLegacyMaps
    ? Array.from({ length: Math.max(1, Math.min(60, Number(sheetCount) || 1)) }, (_, index) => cleanSheetMeta(source.sheetMetadata[index] || {}))
    : partitionLegacyMetadata(source, sheetCount);
  const merged = mergeSheetMetadataV14(sheetMetadata);
  const payload = {
    version: 3,
    validations: merged.validations,
    conditions: merged.conditions,
    cellStyles: merged.cellStyles,
    frozenRows: merged.frozenRows,
    frozenColumns: merged.frozenColumns,
    frozenRowsBySheet: merged.frozenRowsBySheet,
    frozenColumnsBySheet: merged.frozenColumnsBySheet,
    sheetMetadata
  };
  if (jsonSize(payload) > MAX_METADATA_BYTES) throw new RangeError('Les règles et styles Jacopo dépassent la limite intégrée au classeur (60 Ko).');
  return JSON.stringify(payload);
}

export function decodeJacopoSheetMetadataV14(raw, sheetCount = 1) {
  const fallbackCount = Math.max(1, Math.min(60, Number(sheetCount) || 1));
  const fallbackSheets = Array.from({ length: fallbackCount }, () => cleanSheetMeta());
  const fallback = { version: 3, validations: {}, conditions: {}, cellStyles: {}, frozenRows: 0, frozenColumns: 0, frozenRowsBySheet: fallbackSheets.map(() => 0), frozenColumnsBySheet: fallbackSheets.map(() => 0), sheetMetadata: fallbackSheets };
  if (raw === null || raw === undefined || raw === '') return fallback;
  try {
    const text = String(raw);
    if (new TextEncoder().encode(text).length > MAX_METADATA_BYTES) return fallback;
    const parsed = JSON.parse(text);
    if (!isObject(parsed)) return fallback;
    const count = Math.max(1, Math.min(60, Number(sheetCount) || 1));
    const sheetMetadata = Array.isArray(parsed.sheetMetadata)
      ? Array.from({ length: count }, (_, index) => cleanSheetMeta(parsed.sheetMetadata[index] || {}))
      : partitionLegacyMetadata(parsed, count);
    const merged = mergeSheetMetadataV14(sheetMetadata);
    return { ...merged, sheetMetadata };
  } catch {
    return fallback;
  }
}

export function detectDelimitedTextV14(input, candidates = [',', ';', '\t']) {
  const text = String(input ?? '').replace(/^\uFEFF/, '');
  const choices = candidates.map(value => String(value).slice(0, 1)).filter(value => value && !['"', '\r', '\u000A'].includes(value));
  const counts = new Map(choices.map(value => [value, 0]));
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { index++; continue; }
      quoted = !quoted;
    } else if (!quoted && (char === '\u000A' || char === '\r')) break;
    else if (!quoted && counts.has(char)) counts.set(char, counts.get(char) + 1);
  }
  return choices.sort((a, b) => counts.get(b) - counts.get(a) || [ ';', ',', '\t' ].indexOf(a) - [ ';', ',', '\t' ].indexOf(b))[0] || ';';
}

export function parseDelimitedTextV14(input, delimiter = ';', options = {}) {
  const text = String(input ?? '').replace(/^\uFEFF/, '');
  if (new TextEncoder().encode(text).length > MAX_CSV_BYTES) throw new RangeError('Le fichier CSV dépasse 12 Mo.');
  const separator = String(delimiter || ';').slice(0, 1);
  if (!separator || separator === '"' || separator === '\r' || separator === '\u000A') throw new TypeError('Séparateur CSV invalide.');
  const maxRows = Math.max(1, Math.min(10000, Number(options.maxRows) || 10000));
  const maxColumns = Math.max(1, Math.min(200, Number(options.maxColumns) || 200));
  const rows = [];
  let row = [], field = '', quoted = false, quoteClosed = false;
  const pushField = () => { row.push(field); field = ''; quoteClosed = false; };
  const pushRow = () => {
    pushField();
    if (row.length > maxColumns) throw new RangeError(`Une ligne dépasse ${maxColumns} colonnes.`);
    rows.push(row); row = [];
    if (rows.length > maxRows) throw new RangeError(`Le fichier dépasse ${maxRows} lignes.`);
  };
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') { field += '"'; index++; }
      else if (char === '"') { quoted = false; quoteClosed = true; }
      else field += char;
      continue;
    }
    if (quoteClosed) {
      if (char === separator) { pushField(); continue; }
      if (char === '\u000A' || char === '\r') {
        if (char === '\r' && text[index + 1] === '\u000A') index++;
        pushRow(); continue;
      }
      throw new SyntaxError('Le fichier CSV contient du texte après un champ entre guillemets.');
    }
    if (char === '"') {
      if (field.length !== 0) throw new SyntaxError('Guillemet inattendu dans un champ CSV non entre guillemets.');
      quoted = true;
    } else if (char === separator) pushField();
    else if (char === '\u000A' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\u000A') index++;
      pushRow();
    } else field += char;
  }
  if (quoted) throw new SyntaxError('Le fichier CSV contient un champ entre guillemets non terminé.');
  if (field.length || row.length || quoteClosed) {
    pushField();
    if (row.length > maxColumns) throw new RangeError(`Une ligne dépasse ${maxColumns} colonnes.`);
    if (rows.length >= maxRows) throw new RangeError(`Le fichier dépasse ${maxRows} lignes.`);
    rows.push(row);
  }
  const cells = rows.reduce((sum, current) => sum + current.length, 0);
  if (cells > 500000) throw new RangeError('Le fichier dépasse 500 000 cellules.');
  return rows;
}

export function serializeDelimitedTextV14(rows, delimiter = ';', options = {}) {
  const separator = String(delimiter || ';').slice(0, 1);
  const safeRows = Array.isArray(rows) ? rows : [];
  const lines = safeRows.map(row => (Array.isArray(row) ? row : []).map(value => {
    let text = value === null || value === undefined ? '' : String(value);
    if (options.safeForSpreadsheet) {
      const numericLiteral = /^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text);
      if (/^[\t\r\u000A ]*[=+\-@]/.test(text) && !numericLiteral) text = `'${text}`;
    }
    return `"${text.replace(/"/g, '""')}"`;
  }).join(separator));
  return `${options.bom ? '\uFEFF' : ''}${lines.join('\r\u000A')}`;
}

export function buildSheetMetadataV14FromLegacy(meta, sheetIndex, sheetCount) {
  const perSheet = partitionLegacyMetadata(meta, sheetCount);
  return perSheet[Math.max(0, Math.min(sheetCount - 1, Number(sheetIndex) || 0))] || cleanSheetMeta();
}
