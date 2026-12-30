import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeJacopoWorkbookProjectV14,
  workbookProjectToLegacyV14,
  encodeJacopoSheetMetadataV14,
  decodeJacopoSheetMetadataV14,
  mergeSheetMetadataV14,
  parseDelimitedTextV14,
  serializeDelimitedTextV14,
  detectDelimitedTextV14
} from '../../studio/modules/v14-workspace.js';
import { evaluateJacopoFormulaV13, jacopoFormulaToExcelV13 } from '../../studio/modules/v13-workspace.js';

test('projet V14 conserve validations, styles, conditions et volets par feuille', () => {
  const project = normalizeJacopoWorkbookProjectV14({
    format: 'jacopo-workbook', version: 1, name: 'Budget', activeSheet: 1,
    sheets: [{ name: 'Achats', data: [[10, 20]] }, { name: 'Ventes', data: [[30, 40]] }],
    sheetMetadata: [
      { validations: { '0:0': { kind: 'nombre', min: 0, max: 100 } }, condition: { operator: 'gte', value: 15 }, cellStyles: { '0:1': { bold: true, background: '#112233' } }, frozenRows: 1 },
      { validations: { '0:1': { kind: 'liste', values: ['Oui', 'Non'] } }, condition: { operator: 'contains', text: 'ok' }, frozenColumns: 1 }
    ]
  });
  assert.equal(project.version, 2);
  assert.equal(project.activeSheet, 1);
  assert.equal(project.sheetMetadata[0].validations['0:0'].min, 0);
  assert.equal(project.sheetMetadata[0].condition.value, 15);
  assert.equal(project.sheetMetadata[0].cellStyles['0:1'].bold, true);
  assert.equal(project.sheetMetadata[0].frozenRows, 1);
  assert.equal(project.sheetMetadata[1].validations['0:1'].kind, 'liste');
  assert.equal(project.sheetMetadata[1].frozenColumns, 1);
});

test('projet V13 historique est migré sans perdre données et métadonnées', () => {
  const project = normalizeJacopoWorkbookProjectV14({
    format: 'jacopo-workbook', version: 1, name: 'Ancien',
    sheets: [{ name: 'A', data: [[1]] }, { name: 'B', data: [[2]] }],
    metadata: {
      validations: { '1:0:0': { kind: 'nombre', min: 1 } },
      conditions: { '1': { operator: 'gte', value: 2 } },
      cellStyles: { '1:0:0': { bold: true } }, frozenColumns: 1
    }
  });
  assert.equal(project.sheetMetadata[1].validations['0:0'].min, 1);
  assert.equal(project.sheetMetadata[1].condition.value, 2);
  assert.equal(project.sheetMetadata[1].cellStyles['0:0'].bold, true);
});

test('conversion V14 vers structure historique reste lisible par l’API V13', () => {
  const project = normalizeJacopoWorkbookProjectV14({
    format: 'jacopo-workbook', name: 'Compat', sheets: [{ name: 'A', data: [['x']] }],
    sheetMetadata: [{ validations: { '1:2': { kind: 'date' } }, frozenRows: 1 }]
  });
  const old = workbookProjectToLegacyV14(project);
  assert.equal(old.version, 1);
  assert.equal(old.metadata.validations['0:1:2'].kind, 'date');
  assert.equal(old.metadata.frozenRows, 1);
});

test('métadonnées XLSX V14 encodent et restaurent plusieurs feuilles', () => {
  const raw = encodeJacopoSheetMetadataV14({ sheetMetadata: [
    { validations: { '0:0': { kind: 'nombre', min: 0 } }, frozenRows: 1 },
    { condition: { operator: 'lte', value: 9 }, frozenColumns: 1 }
  ] }, 2);
  const decoded = decodeJacopoSheetMetadataV14(raw, 2);
  assert.equal(decoded.version, 3);
  assert.equal(decoded.sheetMetadata[0].validations['0:0'].min, 0);
  assert.equal(decoded.sheetMetadata[0].frozenRows, 1);
  assert.equal(decoded.sheetMetadata[1].frozenColumns, 1);
  assert.deepEqual(decoded.frozenRowsBySheet, [1, 0]);
  assert.deepEqual(decoded.frozenColumnsBySheet, [0, 1]);
  assert.equal(decoded.sheetMetadata[1].condition.value, 9);
  assert.equal(decoded.conditions['1'].value, 9);
});

test('métadonnées V12/V13 anciennes restent décodables', () => {
  const decoded = decodeJacopoSheetMetadataV14(JSON.stringify({
    version: 2, validations: { '0:1:2': { kind: 'liste', values: ['a', 'b'] } },
    conditions: { '0': { operator: 'gte', value: 5 } }, frozenColumns: 1
  }), 1);
  assert.equal(decoded.sheetMetadata[0].validations['1:2'].kind, 'liste');
  assert.equal(decoded.sheetMetadata[0].condition.value, 5);
  assert.equal(decoded.sheetMetadata[0].frozenColumns, 1);
});

test('fusion feuille métadonnées n’écrase pas les indices de cellules', () => {
  const result = mergeSheetMetadataV14([
    { validations: { '2:3': { kind: 'date' } }, cellStyles: { '2:3': { bold: true } } },
    { validations: { '2:3': { kind: 'nombre', min: 4 } } }
  ]);
  assert.equal(result.validations['0:2:3'].kind, 'date');
  assert.equal(result.validations['1:2:3'].min, 4);
  assert.equal(result.cellStyles['0:2:3'].bold, true);
});

test('détection du séparateur ignore les séparateurs dans les champs cités', () => {
  assert.equal(detectDelimitedTextV14('Nom;Note\r\u000A"A,B";ok', [',', ';']), ';');
  assert.equal(detectDelimitedTextV14('Nom,Note\u000A"A;B",ok', [',', ';']), ',');
});

test('CSV lit guillemets, séparateurs, lignes multilignes, BOM et CRLF', () => {
  const rows = parseDelimitedTextV14('\uFEFFnom;note\r\u000A"A; B";"ligne 1\r\u000Aligne 2"\r\u000A"Il dit ""oui""";ok');
  assert.deepEqual(rows, [['nom', 'note'], ['A; B', 'ligne 1\r\u000Aligne 2'], ['Il dit "oui"', 'ok']]);
});

test('CSV rejette les chaînes de guillemets incomplètes et les colonnes excessives', () => {
  assert.throws(() => parseDelimitedTextV14('a;"non fermé'), /non terminé/);
  assert.throws(() => parseDelimitedTextV14('a;b;c', ';', { maxColumns: 2 }), /colonnes/);
});


test('CSV rejette les guillemets inattendus et le texte après un champ cité', () => {
  assert.throws(() => parseDelimitedTextV14('ab"cd;ef'), /Guillemet inattendu/);
  assert.throws(() => parseDelimitedTextV14('"ok"reste;1'), /texte après/);
});

test('CSV exporte toutes les valeurs en UTF-8 BOM et protège des formules injectées', () => {
  const csv = serializeDelimitedTextV14([['Nom', 'Valeur'], ['Jacopo', '=HYPERLINK("x")'], ['Prix', -12]], ';', { bom: true, safeForSpreadsheet: true });
  assert.ok(csv.startsWith('\uFEFF'));
  assert.match(csv, /"'=HYPERLINK\(""x""\)"/);
  assert.match(csv, /"-12"/);
  assert.deepEqual(parseDelimitedTextV14(csv), [['Nom', 'Valeur'], ['Jacopo', "'=HYPERLINK(\"x\")"], ['Prix', '-12']]);
});

test('formules V14 : NB.VIDE, MEDIANE, SIERREUR, ARRONDI.SUP/INF', () => {
  const grid = [[1], [2], [''], [4]];
  assert.equal(evaluateJacopoFormulaV13('=NB.VIDE(A1:A4)', grid), 1);
  assert.equal(evaluateJacopoFormulaV13('=MEDIANE(A1:A4)', grid), 2);
  assert.equal(evaluateJacopoFormulaV13('=SIERREUR(1/0;42)', grid), 42);
  assert.equal(evaluateJacopoFormulaV13('=ARRONDI.SUP(1.234;2)', grid), 1.24);
  assert.equal(evaluateJacopoFormulaV13('=ARRONDI.INF(-1.239;2)', grid), -1.23);
});

test('formules V14 : SOMMEPROD, MOD, ENT, JOINDRE.TEXTE et PI', () => {
  const grid = [[2, 10, 'A'], [3, 20, ''], [4, 30, 'C']];
  assert.equal(evaluateJacopoFormulaV13('=SOMMEPROD(A1:A3;B1:B3)', grid), 200);
  assert.equal(evaluateJacopoFormulaV13('=MOD(-5;3)', grid), 1);
  assert.equal(evaluateJacopoFormulaV13('=ENT(-1.2)', grid), -2);
  assert.equal(evaluateJacopoFormulaV13('=JOINDRE.TEXTE("-";VRAI;C1:C3)', grid), 'A-C');
  assert.equal(evaluateJacopoFormulaV13('=PI()', grid), Math.PI);
});

test('conversion formules V14 vers noms XLSX', () => {
  assert.equal(jacopoFormulaToExcelV13('=SIERREUR(NB.VIDE(A1:A4);0)'), '=IFERROR(COUNTBLANK(A1:A4),0)');
  assert.equal(jacopoFormulaToExcelV13('=SOMMEPROD(A1:A3;B1:B3)'), '=SUMPRODUCT(A1:A3,B1:B3)');
});
