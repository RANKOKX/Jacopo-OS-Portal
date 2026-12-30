import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V35_VERSION,
  JACOPO_V35_CACHE,
  V35_MAX_RANGE_CELLS,
  parseCellAddressV35,
  formatCellAddressV35,
  normalizeRangeV35,
  extractRangeMatrixV35,
  serializeTsvV35
} from '../../studio/modules/v35-workspace.js';

test('V35 expose sa version et la limite de sécurité des plages', () => {
  assert.equal(JACOPO_V35_VERSION, '35.0.0');
  assert.equal(JACOPO_V35_CACHE, 'jacopo-os-v35-shell');
  assert.equal(V35_MAX_RANGE_CELLS, 200000);
});

test('les adresses A1 prennent en charge les références absolues Excel', () => {
  assert.deepEqual(parseCellAddressV35('A1'), { row: 0, column: 0 });
  assert.deepEqual(parseCellAddressV35('$AB$42'), { row: 41, column: 27 });
  assert.deepEqual(parseCellAddressV35(' GR200 '), { row: 199, column: 199 });
  assert.equal(parseCellAddressV35('A0'), null);
  assert.equal(parseCellAddressV35('AAA1'), null);
  assert.equal(parseCellAddressV35('A10001'), null);
  assert.equal(parseCellAddressV35('A1:B2'), null);
});

test('les coordonnées zéro-indexées sont converties en adresses', () => {
  assert.equal(formatCellAddressV35(0, 0), 'A1');
  assert.equal(formatCellAddressV35(41, 27), 'AB42');
  assert.equal(formatCellAddressV35(9999, 199), 'GR10000');
  assert.equal(formatCellAddressV35(-1, 0), null);
  assert.equal(formatCellAddressV35(0, 200), null);
});

test('les plages sont inclusives et leur taille est bornée', () => {
  const range = normalizeRangeV35('B2', 'D4');
  assert.deepEqual({ rows: range.rows, columns: range.columns, cells: range.cells }, { rows: 3, columns: 3, cells: 9 });
  assert.equal(normalizeRangeV35('C5', 'A1').error, 'La cellule finale doit se trouver en bas et à droite de la cellule de départ.');
  assert.equal(normalizeRangeV35('A1', 'B2', { maxCells: 3 }).error.startsWith('La plage dépasse'), true);
  assert.equal(normalizeRangeV35('A1', 'B2', { allowReverse: true }).cells, 4);
});

test('l’extraction d’une plage conserve les formules et remplit les cellules absentes', () => {
  const grid = [['Nom', 'Total'], ['Jacopo', '=SOMME(B1:B2)'], ['OS']];
  const result = extractRangeMatrixV35(grid, 'A1', 'C3');
  assert.deepEqual(result.matrix, [
    ['Nom', 'Total', ''],
    ['Jacopo', '=SOMME(B1:B2)', ''],
    ['OS', '', '']
  ]);
  assert.equal(extractRangeMatrixV35(null, 'A1', 'A2').error, 'Aucune grille de données disponible.');
});

test('le sérialiseur produit une matrice TSV rectangulaire', () => {
  const result = serializeTsvV35([['Nom', 'Valeur'], ['Gabriel', '42']]);
  assert.equal(result, `Nom${String.fromCharCode(9)}Valeur${String.fromCharCode(13, 10)}Gabriel${String.fromCharCode(9)}42`);
});

test('le TSV échappe les guillemets, tabulations et retours de ligne dans une cellule', () => {
  const tab = String.fromCharCode(9), newline = String.fromCharCode(10);
  const result = serializeTsvV35([['a"b', `ligne 1${newline}ligne 2`, `col${tab}onne`]]);
  assert.equal(result, `"a""b"${tab}"ligne 1${newline}ligne 2"${tab}"col${tab}onne"`);
});

test('les entrées incorrectes ne sont pas silencieusement converties', () => {
  assert.throws(() => serializeTsvV35('pas une matrice'), TypeError);
  assert.throws(() => serializeTsvV35([null]), /ligne/i);
  assert.equal(extractRangeMatrixV35([['ok']], 'A1', 'GR10000').error.startsWith('La plage dépasse'), true);
});
