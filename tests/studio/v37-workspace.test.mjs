import test from 'node:test';
import assert from 'node:assert/strict';
import { sortMatrixRowsV37, JACOPO_V37_VERSION, JACOPO_V37_CACHE, V37_MAX_SORT_LEVELS } from '../../studio/modules/v37-workspace.js';
import { translateFormulaReferencesV16 } from '../../studio/modules/v16-workspace.js';
import { remapSortedFormulaReferencesV36 } from '../../studio/modules/v36-workspace.js';

test('V37 expose sa version, cache et limite de niveaux', () => {
  assert.equal(JACOPO_V37_VERSION, '37.0.0');
  assert.equal(JACOPO_V37_CACHE, 'jacopo-os-v37-shell');
  assert.equal(V37_MAX_SORT_LEVELS, 3);
});

test('tri hiérarchique : catégorie puis montant avec directions distinctes', () => {
  const matrix = [
    ['Catégorie', 'Montant', 'ID'],
    ['Bureau', '12', 'A'],
    ['Maison', '5', 'B'],
    ['Bureau', '30', 'C'],
    ['Maison', '20', 'D'],
    ['Bureau', '30', 'E']
  ];
  const result = sortMatrixRowsV37(matrix, { levels: [
    { columnIndex: 0, direction: 'asc', mode: 'text' },
    { columnIndex: 1, direction: 'desc', mode: 'number' }
  ] });
  assert.deepEqual(result.matrix, [
    ['Catégorie', 'Montant', 'ID'],
    ['Bureau', '30', 'C'],
    ['Bureau', '30', 'E'],
    ['Bureau', '12', 'A'],
    ['Maison', '20', 'D'],
    ['Maison', '5', 'B']
  ]);
  assert.deepEqual(result.sourceRows, [3, 5, 1, 4, 2]);
  assert.deepEqual(result.levels.map(level => level.mode), ['text', 'number']);
});

test('le troisième niveau départage les égalités des deux premiers', () => {
  const matrix = [['Groupe', 'Équipe', 'Nom'], ['A', 'X', 'Zoé'], ['A', 'X', 'Alice'], ['A', 'Y', 'Paul'], ['B', 'X', 'Léa']];
  const result = sortMatrixRowsV37(matrix, { levels: [
    { columnIndex: 0, direction: 'asc', mode: 'text' },
    { columnIndex: 1, direction: 'asc', mode: 'text' },
    { columnIndex: 2, direction: 'asc', mode: 'text' }
  ] });
  assert.deepEqual(result.matrix.slice(1).map(row => row[2]), ['Alice', 'Zoé', 'Paul', 'Léa']);
});

test('les cellules vides restent en bas à chaque niveau, y compris en décroissant', () => {
  const matrix = [['A', 'B'], ['x', ''], ['x', '2'], ['x', '10'], ['', '1']];
  const result = sortMatrixRowsV37(matrix, { levels: [
    { columnIndex: 0, direction: 'desc', mode: 'text' },
    { columnIndex: 1, direction: 'desc', mode: 'number' }
  ] });
  assert.deepEqual(result.matrix.slice(1).map(row => row.join(':')), ['x:10', 'x:2', 'x:', ':1']);
});

test('le tri multi-niveau détecte séparément les nombres français et les dates', () => {
  const matrix = [['Groupe', 'Date', 'Montant'], ['A', '02/01/2026', '1 200,50 €'], ['A', '31/12/2025', '15,2'], ['A', '01/01/2026', '300,00']];
  const result = sortMatrixRowsV37(matrix, { levels: [
    { columnIndex: 0, direction: 'asc', mode: 'auto' },
    { columnIndex: 1, direction: 'asc', mode: 'date' },
    { columnIndex: 2, direction: 'desc', mode: 'number' }
  ] });
  assert.deepEqual(result.matrix.slice(1).map(row => row[1]), ['31/12/2025', '01/01/2026', '02/01/2026']);
  assert.deepEqual(result.levels.map(level => level.mode), ['text', 'date', 'number']);
});

test('les valeurs de formule calculées servent de clé sans modifier la source', () => {
  const source = [['Nom', 'Total'], ['A', '=C2*2'], ['A', '=C3*2'], ['B', '=C4*2']];
  const calculated = { '=C2*2': 40, '=C3*2': 10, '=C4*2': 20 };
  const result = sortMatrixRowsV37(source, { levels: [
    { columnIndex: 0, direction: 'asc', mode: 'text' },
    { columnIndex: 1, direction: 'asc', mode: 'number' }
  ] }, value => calculated[value] ?? value);
  assert.deepEqual(result.matrix.slice(1).map(row => row[1]), ['=C3*2', '=C2*2', '=C4*2']);
  assert.equal(source[1][1], '=C2*2');
  const moved = remapSortedFormulaReferencesV36(result.matrix, result.sourceRows, result.startRow, translateFormulaReferencesV16);
  assert.deepEqual(moved.slice(1).map(row => row[1]), ['=C2*2', '=C3*2', '=C4*2']);
});

test('tri stable : égalités sur toutes les clés conservent l’ordre initial', () => {
  const source = [['A', 'B', 'ID'], ['x', '2', '1'], ['x', '2', '2'], ['x', '2', '3']];
  const result = sortMatrixRowsV37(source, { levels: [
    { columnIndex: 0, direction: 'asc', mode: 'text' },
    { columnIndex: 1, direction: 'asc', mode: 'number' }
  ] });
  assert.deepEqual(result.matrix.slice(1).map(row => row[2]), ['1', '2', '3']);
});

test('la ligne d’en-tête est conservée ou incluse selon l’option', () => {
  const source = [['B', 'entête'], ['A', '1'], ['C', '2']];
  const kept = sortMatrixRowsV37(source, { levels: [{ columnIndex: 0, direction: 'asc', mode: 'text' }], hasHeader: true });
  const included = sortMatrixRowsV37(source, { levels: [{ columnIndex: 0, direction: 'asc', mode: 'text' }], hasHeader: false });
  assert.equal(kept.matrix[0][0], 'B');
  assert.deepEqual(included.matrix.map(row => row[0]), ['A', 'B', 'C']);
});

test('compatibilité descendante avec les options mono-colonne V36', () => {
  const result = sortMatrixRowsV37([['N'], ['10'], ['2']], { columnIndex: 0, direction: 'asc', mode: 'number' });
  assert.deepEqual(result.matrix, [['N'], ['2'], ['10']]);
});

test('validation stricte : niveaux vides, doublons, colonnes et modes invalides', () => {
  const source = [['A', 'B'], ['1', '2']];
  assert.match(sortMatrixRowsV37(source, { levels: [] }).error, /au moins un/i);
  assert.match(sortMatrixRowsV37(source, { levels: Array.from({ length: 4 }, (_, columnIndex) => ({ columnIndex, direction: 'asc', mode: 'auto' })) }).error, /maximum/i);
  assert.match(sortMatrixRowsV37(source, { levels: [{ columnIndex: 0, direction: 'asc', mode: 'auto' }, { columnIndex: 0, direction: 'desc', mode: 'text' }] }).error, /différente/i);
  assert.match(sortMatrixRowsV37(source, { levels: [{ columnIndex: 200, direction: 'asc', mode: 'auto' }] }).error, /invalide/i);
  assert.match(sortMatrixRowsV37(source, { levels: [{ columnIndex: 0, direction: 'sideways', mode: 'auto' }] }).error, /ordre/i);
  assert.match(sortMatrixRowsV37(source, { levels: [{ columnIndex: 0, direction: 'asc', mode: 'weird' }] }).error, /type/i);
});

test('refuse les matrices et dimensions qui dépassent les limites du classeur', () => {
  assert.match(sortMatrixRowsV37(null, {}).error, /matrice/i);
  assert.match(sortMatrixRowsV37([Array(201).fill('x')], { columnIndex: 0 }).error, /colonnes/i);
  assert.match(sortMatrixRowsV37(Array.from({ length: 10001 }, () => ['x']), { columnIndex: 0 }).error, /lignes/i);
});

test('un tri sans changement retourne changed=false sans modifier la matrice source', () => {
  const source = [['Nom'], ['A'], ['B']];
  const result = sortMatrixRowsV37(source, { levels: [{ columnIndex: 0, direction: 'asc', mode: 'text' }] });
  assert.equal(result.changed, false);
  assert.deepEqual(source, [['Nom'], ['A'], ['B']]);
  assert.notEqual(result.matrix, source);
});

test('les colonnes de texte utilisent l’ordre naturel français et les accents', () => {
  const source = [['Nom'], ['Article 10'], ['Éclair'], ['article 2'], ['eclair']];
  const result = sortMatrixRowsV37(source, { levels: [{ columnIndex: 0, direction: 'asc', mode: 'text' }] });
  assert.deepEqual(result.matrix.slice(1).map(row => row[0]), ['article 2', 'Article 10', 'Éclair', 'eclair']);
});

test('les options historiques conservent les valeurs par défaut V36 et tolèrent un objet absent', () => {
  const result = sortMatrixRowsV37([['N'], ['10'], ['2']], { columnIndex: 0 });
  assert.deepEqual(result.matrix, [['N'], ['2'], ['10']]);
  assert.equal(sortMatrixRowsV37([['A'], ['x']], null).error !== undefined, true);
});
