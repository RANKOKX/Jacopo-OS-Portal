import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeWorkspaceRecentsV16,
  recordWorkspaceRecentV16,
  searchWorkspaceItemsV16,
  parseCellAddressV16,
  translateFormulaReferencesV16,
  evaluateJacopoFormulaV16,
  jacopoFormulaToExcelV16
} from '../../studio/modules/v16-workspace.js';

test('récents V16 : valeurs nettoyées, dédoublonnées, triées et limitées', () => {
  const value = normalizeWorkspaceRecentsV16([
    { id: 'a', name: 'Budget.xlsx', app: 'jacopo-sheet', type: 'file', openedAt: 10 },
    { id: 'a', name: 'Doublon', openedAt: 8 },
    { id: 'b', name: 'Note', app: 'notes', type: 'note', openedAt: 20 },
    { id: '', name: 'Sans ID', openedAt: 30 },
    { id: 'c', name: 'Date invalide', openedAt: 'demain' }
  ]);
  assert.deepEqual(value.map(item => item.id), ['b', 'a']);
  assert.equal(value[0].type, 'note');
  assert.equal(value[1].app, 'jacopo-sheet');
  const limited = normalizeWorkspaceRecentsV16(Array.from({ length: 20 }, (_, i) => ({ id: `i${i}`, name: `F${i}`, openedAt: i })), 5);
  assert.equal(limited.length, 5);
  assert.equal(limited[0].id, 'i19');
});

test('un document ouvert remonte dans les récents sans stocker son contenu', () => {
  const existing = [{ id: 'old', name: 'Ancien', app: 'notes', type: 'note', openedAt: 1 }];
  const result = recordWorkspaceRecentV16(existing, { id: 'doc-1', name: 'Rapport.docx', type: 'file', content: 'NE PAS STOCKER' }, 'jacopo-text', 12345);
  assert.equal(result[0].id, 'doc-1');
  assert.equal(result[0].openedAt, 12345);
  assert.equal(result[0].app, 'jacopo-text');
  assert.equal(Object.hasOwn(result[0], 'content'), false);
  assert.equal(recordWorkspaceRecentV16(result, null).length, 2);
});

test('recherche V16 sur le nom des fichiers, sans éléments supprimés', () => {
  const items = [
    { id: '1', name: 'Budget annuel.xlsx', type: 'file' },
    { id: '2', name: 'Budget brouillon', type: 'note' },
    { id: '3', name: 'Budget supprimé', deleted: true }
  ];
  assert.deepEqual(searchWorkspaceItemsV16(items, 'budget', 8).map(item => item.id), ['1', '2']);
  assert.deepEqual(searchWorkspaceItemsV16(items, ''), []);
});

test('analyse des adresses de cellules V16 et limites du classeur', () => {
  assert.deepEqual(parseCellAddressV16('$AB$12'), { row: 11, column: 27, absoluteColumn: true, absoluteRow: true });
  assert.equal(parseCellAddressV16('GR10000').column, 199);
  assert.equal(parseCellAddressV16('GS1'), null);
  assert.equal(parseCellAddressV16('A10001'), null);
  assert.equal(parseCellAddressV16('bad'), null);
});

test('remplissage de formules V16 : références relatives, absolues et chaînes respectées', () => {
  assert.equal(translateFormulaReferencesV16('=SOMME(A1:A5)+B1', 1, 0), '=SOMME(A2:A6)+B2');
  assert.equal(translateFormulaReferencesV16('=$A1+B$2+$C$3', 1, 2), '=$A2+D$2+$C$3');
  assert.equal(translateFormulaReferencesV16('="A1"&A1', 2, 1), '="A1"&B3');
  assert.equal(translateFormulaReferencesV16('=A1', -1, 0), '=#REF!');
  assert.equal(translateFormulaReferencesV16('=A1', 0, 200), '=#REF!');
  assert.equal(translateFormulaReferencesV16('texte sans formule', 1, 1), 'texte sans formule');
});

test('formules V16 : fonctions de date et jour de semaine Excel', () => {
  assert.equal(evaluateJacopoFormulaV16('=JOUR(DATE(2024;2;29))', []), 29);
  assert.equal(evaluateJacopoFormulaV16('=MOIS(DATE(2024;2;29))', []), 2);
  assert.equal(evaluateJacopoFormulaV16('=ANNEE(DATE(2024;2;29))', []), 2024);
  assert.equal(evaluateJacopoFormulaV16('=JOURSEM(DATE(2024;2;29);2)', []), 4);
  assert.equal(evaluateJacopoFormulaV16('=JOURSEM(DATE(2024;2;29);9)', []), '#NOMBRE!');
  assert.equal(Number.isInteger(evaluateJacopoFormulaV16('=AUJOURDHUI()', [])), true);
  assert.equal(evaluateJacopoFormulaV16('=MAINTENANT()>AUJOURDHUI()', []), true);
});

test('formules V16 : statistiques, conversion numérique et fonctions de type', () => {
  const grid = [[3], [1], [4], [2]];
  assert.equal(evaluateJacopoFormulaV16('=SOMME.CARRES(2;3)', []), 13);
  assert.equal(evaluateJacopoFormulaV16('=RANG.EQ(3;A1:A4)', grid), 2);
  assert.equal(evaluateJacopoFormulaV16('=RANG.EQ(3;A1:A4;1)', grid), 3);
  assert.equal(evaluateJacopoFormulaV16('=VALEUR("1 234,50")', []), 1234.5);
  assert.equal(evaluateJacopoFormulaV16('=ESTTEXTE("Jacopo")', []), true);
  assert.equal(evaluateJacopoFormulaV16('=ESTLOGIQUE(VRAI)', []), true);
  assert.equal(evaluateJacopoFormulaV16('=ESTERREUR(1/0)', []), true);
  assert.equal(evaluateJacopoFormulaV16('=LOG(100)', []), 2);
  assert.equal(evaluateJacopoFormulaV16('=LN(EXP(2))', []), 2);
  assert.equal(evaluateJacopoFormulaV16('=SI.MULTIPLE(2;1;"un";2;"deux";"autre")', []), 'deux');
});

test('traduction des fonctions V16 vers les noms Excel et séparateurs attendus', () => {
  assert.equal(jacopoFormulaToExcelV16('=AUJOURDHUI()+DATE(2024;2;29)'), '=TODAY()+DATE(2024,2,29)');
  assert.equal(jacopoFormulaToExcelV16('=SOMME.CARRES(A1:A4)'), '=SUMSQ(A1:A4)');
  assert.equal(jacopoFormulaToExcelV16('=SI.MULTIPLE(A1;1;"oui";"non")'), '=SWITCH(A1,1,"oui","non")');
});
