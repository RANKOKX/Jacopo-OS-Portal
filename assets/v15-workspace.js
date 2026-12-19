/* Jacopo OS Portal V15 — métadonnées étendues, règles multiples et formats stables. */
import {
  normalizeJacopoWorkbookProjectV14,
  encodeJacopoSheetMetadataV14,
  decodeJacopoSheetMetadataV14
} from './v14-workspace.js?v=17.0';
import {
  normalizeJacopoDeckProjectV13,
  normalizeJacopoCaptionProjectV13,
  evaluateJacopoFormulaV13,
  jacopoFormulaToExcelV13
} from './v13-workspace.js?v=17.0';

const MAX_WORKBOOK_BYTES = 8 * 1024 * 1024;
const MAX_METADATA_BYTES = 60000;
const MAX_RULES_PER_SHEET = 8;
const isRecord = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const byteLength = value => new TextEncoder().encode(String(value)).length;

export function sanitizeConditionalRulesV15(value, sheetCount = 1) {
  const count = Math.max(1, Math.min(60, Math.trunc(Number(sheetCount) || 1)));
  return Array.from({ length: count }, (_, sheetIndex) => {
    const source = Array.isArray(value?.[sheetIndex]) ? value[sheetIndex] : [];
    return source.slice(0, MAX_RULES_PER_SHEET).flatMap(rule => {
      if (!isRecord(rule)) return [];
      const operator = String(rule.operator || '').toLowerCase();
      if (!['gte', 'lte', 'contains', 'equals', 'notempty'].includes(operator)) return [];
      const color = /^#[0-9a-f]{6}$/i.test(String(rule.color || '')) ? String(rule.color).toLowerCase() : '#dceaff';
      if (operator === 'gte' || operator === 'lte') {
        const number = Number(rule.value);
        if (!Number.isFinite(number) || Math.abs(number) > 1e15) return [];
        return [{ operator, value: number, color }];
      }
      if (operator === 'contains' || operator === 'equals') {
        const text = String(rule.text ?? '').slice(0, 120);
        if (!text) return [];
        return [{ operator, text, color }];
      }
      return [{ operator: 'notEmpty', color }];
    });
  });
}

export function evaluateConditionalRuleV15(value, rule) {
  if (!isRecord(rule)) return false;
  const text = String(value ?? '').trim();
  switch (rule.operator) {
    case 'gte': {
      const number = Number(text.replace(',', '.'));
      return text !== '' && Number.isFinite(number) && number >= Number(rule.value);
    }
    case 'lte': {
      const number = Number(text.replace(',', '.'));
      return text !== '' && Number.isFinite(number) && number <= Number(rule.value);
    }
    case 'contains': return text.toLocaleLowerCase('fr').includes(String(rule.text || '').toLocaleLowerCase('fr'));
    case 'equals': return text.toLocaleLowerCase('fr') === String(rule.text || '').toLocaleLowerCase('fr');
    case 'notEmpty': return text.length > 0;
    default: return false;
  }
}

export function normalizeJacopoWorkbookProjectV15(project) {
  const base = normalizeJacopoWorkbookProjectV14(project);
  const source = isRecord(project.metadataV15) ? project.metadataV15 : {};
  const metadataV15 = {
    version: 1,
    conditionalRulesBySheet: sanitizeConditionalRulesV15(source.conditionalRulesBySheet, base.sheets.length),
    updatedAt: typeof source.updatedAt === 'string' && !Number.isNaN(Date.parse(source.updatedAt))
      ? source.updatedAt
      : (base.updatedAt || new Date(0).toISOString())
  };
  const result = { ...base, version: 3, metadataV15 };
  if (byteLength(JSON.stringify(result)) > MAX_WORKBOOK_BYTES) throw new RangeError('Le projet Jacopo V15 dépasse la limite de 8 Mo.');
  return result;
}

export function workbookProjectToLegacyV15(project) {
  const clean = normalizeJacopoWorkbookProjectV15(project);
  return {
    format: 'jacopo-workbook',
    version: 2,
    name: clean.name,
    updatedAt: clean.updatedAt,
    activeSheet: clean.activeSheet,
    sheets: clean.sheets,
    metadata: clean.metadata,
    metadataV15: clean.metadataV15
  };
}

export function encodeJacopoSheetMetadataV15(metadata = {}, sheetCount = 1) {
  const base = JSON.parse(encodeJacopoSheetMetadataV14(metadata, sheetCount));
  const rules = sanitizeConditionalRulesV15(metadata.v15ConditionalRulesBySheet, sheetCount);
  base.v15 = { version: 1, conditionalRulesBySheet: rules };
  const encoded = JSON.stringify(base);
  if (byteLength(encoded) > MAX_METADATA_BYTES) throw new RangeError('Les métadonnées Jacopo V15 dépassent la limite intégrée au classeur (60 Ko).');
  return encoded;
}

export function decodeJacopoSheetMetadataV15(raw, sheetCount = 1) {
  const base = decodeJacopoSheetMetadataV14(raw, sheetCount);
  let extension = {};
  try {
    if (raw && byteLength(raw) <= MAX_METADATA_BYTES) {
      const parsed = JSON.parse(String(raw));
      if (isRecord(parsed?.v15) && parsed.v15.version === 1) extension = parsed.v15;
    }
  } catch { /* retour sûr aux métadonnées V14 */ }
  return {
    ...base,
    v15ConditionalRulesBySheet: sanitizeConditionalRulesV15(extension.conditionalRulesBySheet, sheetCount)
  };
}

export function normalizeJacopoDeckProjectV15(project) {
  const base = normalizeJacopoDeckProjectV13(project);
  return { ...base, version: 4, metadataV15: { version: 1, editor: 'Jacopo OS Portal V15' } };
}

export function normalizeJacopoCaptionProjectV15(value) {
  const base = normalizeJacopoCaptionProjectV13(value);
  return {
    ...base,
    entries: base.entries.slice(0, 100).map((entry, index) => ({
      id: String(entry.id || `caption-${index}`).slice(0, 100),
      start: Number(entry.start),
      end: Number(entry.end),
      text: String(entry.text || '').slice(0, 500)
    }))
  };
}

export function evaluateJacopoFormulaV15(input, grid, options = {}) {
  return evaluateJacopoFormulaV13(input, grid, options);
}

export function jacopoFormulaToExcelV15(formula) {
  return jacopoFormulaToExcelV13(formula);
}
