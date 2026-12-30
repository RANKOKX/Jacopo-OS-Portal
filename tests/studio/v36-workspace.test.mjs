import test from 'node:test';
import assert from 'node:assert/strict';
import { translateFormulaReferencesV16 } from '../../studio/modules/v16-workspace.js';
import {
  JACOPO_V36_VERSION,
  JACOPO_V36_CACHE,
  V36_MAX_SORT_ROWS,
  V36_MAX_SORT_COLUMNS,
  parseSortNumberV36,
  parseSortDateV36,
  inspectSortRowsV36,
  sortMatrixRowsV36,
  remapSortedFormulaReferencesV36
} from '../../studio/modules/v36-workspace.js';

test('V36 expose sa version, son cache et ses limites', () => {
  assert.equal(JACOPO_V36_VERSION, '36.0.0');
  assert.equal(JACOPO_V36_CACHE, 'jacopo-os-v36-shell');
  assert.equal(V36_MAX_SORT_ROWS, 10000);
  assert.equal(V36_MAX_SORT_COLUMNS, 200);
});

test('conversion numérique française : espaces, virgule, milliers, devise et pourcentage', () => {
  assert.equal(parseSortNumberV36('1 234,56'), 1234.56);
  assert.equal(parseSortNumberV36('1\u202f234,56 €'), 1234.56);
  assert.equal(parseSortNumberV36('1.234,56'), 1234.56);
  assert.equal(parseSortNumberV36('(42,5)'), -42.5);
  assert.equal(parseSortNumberV36('12,5%'), 0.125);
  assert.equal(parseSortNumberV36('abc'), null);
  assert.equal(parseSortNumberV36(''), null);
});

test('dates ISO, françaises et dates sérielles du classeur sont ordonnées correctement', () => {
  assert.equal(parseSortDateV36('31/12/2025'), Date.UTC(2025, 11, 31));
  assert.equal(parseSortDateV36('2026-01-02'), Date.UTC(2026, 0, 2));
  assert.equal(parseSortDateV36('31/02/2025'), null);
  assert.equal(parseSortDateV36(2), Date.UTC(1899, 11, 32));
});

test('inspection conserve l’en-tête et ignore les lignes vides finales', () => {
  const result = inspectSortRowsV36([['Nom'], ['A'], ['B'], [''], ['', '']]);
  assert.deepEqual(result, { startRow: 1, endRow: 2, count: 2, hasHeader: true });
  assert.deepEqual(inspectSortRowsV36([['B'], ['A']], false), { startRow: 0, endRow: 1, count: 2, hasHeader: false });
});

test('tri texte français croissant, stable et sans déplacer l’en-tête', () => {
  const source = [['Nom'], ['Éclair'], ['Article 10'], ['article 2'], ['Éclair']];
  const result = sortMatrixRowsV36(source, { columnIndex: 0, mode: 'text', hasHeader: true });
  assert.deepEqual(result.matrix, [['Nom'], ['article 2'], ['Article 10'], ['Éclair'], ['Éclair']]);
  assert.deepEqual(result.sourceRows, [3, 2, 1, 4]);
  assert.equal(result.mode, 'text');
  assert.equal(source[1][0], 'Éclair');
});

test('tri numérique auto-détecté et ordre décroissant', () => {
  const source = [['Valeur'], ['1 200,50'], ['15,2'], ['300'], ['']];
  const result = sortMatrixRowsV36(source, { columnIndex: 0, direction: 'desc', hasHeader: true });
  assert.deepEqual(result.matrix, [['Valeur'], ['1 200,50'], ['300'], ['15,2'], ['']]);
  assert.equal(result.mode, 'number');
});

test('cellules vides toujours à la fin en ordre décroissant', () => {
  const result = sortMatrixRowsV36([['N'], [''], ['4'], ['2']], { columnIndex: 0, direction: 'desc' });
  assert.deepEqual(result.matrix, [['N'], ['4'], ['2'], ['']]);
});

test('tri date utilise les valeurs calendaires et conserve les lignes complètes', () => {
  const source = [['Date', 'Référence'], ['02/01/2026', 'B'], ['31/12/2025', 'A'], ['01/01/2026', 'C']];
  const result = sortMatrixRowsV36(source, { columnIndex: 0, mode: 'date' });
  assert.deepEqual(result.matrix, [['Date', 'Référence'], ['31/12/2025', 'A'], ['01/01/2026', 'C'], ['02/01/2026', 'B']]);
  assert.deepEqual(result.sourceRows, [2, 3, 1]);
});

test('comparaison peut utiliser les valeurs calculées sans changer les formules source', () => {
  const source = [['Montant'], ['=B2*2'], ['=B3*2']];
  const calculated = { '=B2*2': 40, '=B3*2': 10 };
  const result = sortMatrixRowsV36(source, { columnIndex: 0, mode: 'number' }, value => calculated[value] ?? value);
  assert.deepEqual(result.matrix, [['Montant'], ['=B3*2'], ['=B2*2']]);
  assert.equal(source[1][0], '=B2*2');
});

test('tri sans en-tête et modes explicitement texte/nombre', () => {
  const source = [['10'], ['2'], ['1']];
  assert.deepEqual(sortMatrixRowsV36(source, { columnIndex: 0, hasHeader: false, mode: 'number' }).matrix, [['1'], ['2'], ['10']]);
  assert.deepEqual(sortMatrixRowsV36(source, { columnIndex: 0, hasHeader: false, mode: 'text' }).matrix, [['1'], ['2'], ['10']]);
});

test('validation refuse les matrices, colonnes et volumes hors limites', () => {
  assert.match(sortMatrixRowsV36(null, {}).error, /matrice/i);
  assert.match(sortMatrixRowsV36([['A']], { columnIndex: 200 }).error, /colonne/i);
  assert.match(sortMatrixRowsV36(Array.from({ length: 10001 }, () => ['x']), { columnIndex: 0 }).error, /lignes/);
});

test('les formules relatives suivent leurs lignes triées et les références absolues restent fixes', () => {
  const matrix = [['Nom', 'Formule'], ['B', '=A2+$A$1'], ['A', '=A3+$A$1']];
  const sorted = sortMatrixRowsV36(matrix, { columnIndex: 0, mode: 'text' });
  const moved = remapSortedFormulaReferencesV36(sorted.matrix, sorted.sourceRows, sorted.startRow, translateFormulaReferencesV16);
  assert.deepEqual(moved, [['Nom', 'Formule'], ['A', '=A2+$A$1'], ['B', '=A3+$A$1']]);
});

test('en mode numérique explicite les valeurs non numériques restent après les valeurs reconnues', () => {
  const result = sortMatrixRowsV36([['Valeur'], ['inconnu'], ['4'], ['2'], ['']], { columnIndex: 0, mode: 'number', direction: 'desc' });
  assert.deepEqual(result.matrix, [['Valeur'], ['4'], ['2'], ['inconnu'], ['']]);
});
