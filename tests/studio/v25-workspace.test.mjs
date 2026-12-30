import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V25_VERSION,
  JACOPO_V25_CACHE,
  JACOPO_V25_FORMULA_GUIDE,
  V25_MAX_RANGE_CELLS,
  V25_MAX_ARGUMENTS,
  V25_MAX_COMPARISONS,
  evaluateJacopoFormulaV25,
  jacopoFormulaToExcelV25
} from '../../studio/modules/v25-workspace.js';
import { evaluateJacopoFormulaV20, jacopoFormulaToExcelV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19, jacopoFormulaToExcelV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';
import { jacopoFormulaToExcelV21 } from '../../studio/modules/v21-workspace.js';
import { jacopoFormulaToExcelV22 } from '../../studio/modules/v22-workspace.js';
import { jacopoFormulaToExcelV23 } from '../../studio/modules/v23-workspace.js';
import { jacopoFormulaToExcelV24 } from '../../studio/modules/v24-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV25(
  formula,
  grid,
  evaluateJacopoFormulaV20,
  evaluateJacopoFormulaV19,
  evaluateJacopoFormulaV15
);
const format = formula => jacopoFormulaToExcelV25(formula, value => jacopoFormulaToExcelV24(
  value,
  source => jacopoFormulaToExcelV23(source, input => jacopoFormulaToExcelV22(
    input,
    nested => jacopoFormulaToExcelV21(nested, expression => jacopoFormulaToExcelV20(
      expression,
      inner => jacopoFormulaToExcelV19(inner, jacopoFormulaToExcelV15)
    ))
  ))
));
const grid = [
  [5, 'Validé', 100],
  [12, 'Validé', 200],
  [18, 'En attente', 300],
  [25, 'Validé', 400],
  [32, 'Refusé', 500],
  [42, 'Validé', 600],
  [55, 'Validé', 700]
];

test('V25 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V25_VERSION, '25.0.0');
  assert.equal(JACOPO_V25_CACHE, 'jacopo-os-v25-shell');
  assert.equal(V25_MAX_RANGE_CELLS, 250000);
  assert.equal(V25_MAX_ARGUMENTS, 255);
  assert.equal(V25_MAX_COMPARISONS, 2000000);
  assert.equal(JACOPO_V25_FORMULA_GUIDE.length, 55);
  assert.deepEqual(JACOPO_V25_FORMULA_GUIDE.slice(-3).map(item => item.name), ['NB.SI.ENS', 'SOMME.SI.ENS', 'MOYENNE.SI.ENS']);
});

test('NB.SI.ENS : compte avec plusieurs critères simultanés', () => {
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;">=10";B1:B7;"Validé")', grid), 4);
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;">=20";A1:A7;"<=42")', grid), 3);
  assert.equal(evaluate('=COUNTIFS(A1:A7,">=10",B1:B7,"Validé")', grid), 4);
});

test('NB.SI.ENS : accepte un seul couple et les comparateurs numériques', () => {
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;">25")', grid), 3);
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;"<25")', grid), 3);
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;"<>25")', grid), 6);
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;"=25")', grid), 1);
});

test('NB.SI.ENS : compare les textes sans distinction de casse', () => {
  assert.equal(evaluate('=NB.SI.ENS(B1:B7;"validé")', grid), 5);
  assert.equal(evaluate('=NB.SI.ENS(B1:B7;"<>Validé")', grid), 2);
});

test('NB.SI.ENS : prend en charge les jokers * et ?', () => {
  const data = [['Alpha'], ['Alpine'], ['Beta'], ['A1'], ['A?'], ['']];
  assert.equal(evaluate('=NB.SI.ENS(A1:A6;"Al*")', data), 2);
  assert.equal(evaluate('=NB.SI.ENS(A1:A6;"A?")', data), 2);
  assert.equal(evaluate('=NB.SI.ENS(A1:A6;"A*";A1:A6;"<>Alpha")', data), 3);
});

test('NB.SI.ENS : le tilde échappe les jokers', () => {
  const data = [['A*'], ['AB'], ['A?'], ['A~'], ['']];
  assert.equal(evaluate('=NB.SI.ENS(A1:A5;"A~*")', data), 1);
  assert.equal(evaluate('=NB.SI.ENS(A1:A5;"A~?")', data), 1);
  assert.equal(evaluate('=NB.SI.ENS(A1:A5;"A~~")', data), 1);
});

test('NB.SI.ENS : reconnaît les critères vides et non vides', () => {
  const data = [[1, ''], [2, 'x'], [3, ''], [4, 'y']];
  assert.equal(evaluate('=NB.SI.ENS(B1:B4;"")', data), 2);
  assert.equal(evaluate('=NB.SI.ENS(B1:B4;"<>")', data), 2);
});

test('NB.SI.ENS : critères numériques fournis sans texte', () => {
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;25)', grid), 1);
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;42)', grid), 1);
});

test('SOMME.SI.ENS : additionne uniquement les lignes correspondant à tous les critères', () => {
  assert.equal(evaluate('=SOMME.SI.ENS(C1:C7;A1:A7;">=10";B1:B7;"Validé")', grid), 1900);
  assert.equal(evaluate('=SUMIFS(C1:C7;B1:B7;"Validé";A1:A7;">=25")', grid), 1700);
});

test('SOMME.SI.ENS : ignore les valeurs textuelles et vides de la plage de somme', () => {
  const data = [[1, 'oui'], ['texte', 'oui'], ['', 'oui'], [4, 'non'], [6, 'oui']];
  assert.equal(evaluate('=SOMME.SI.ENS(A1:A5;B1:B5;"oui")', data), 7);
});

test('MOYENNE.SI.ENS : calcule la moyenne sur les seules lignes correspondantes', () => {
  assert.equal(evaluate('=MOYENNE.SI.ENS(C1:C7;A1:A7;">=10";B1:B7;"Validé")', grid), 475);
  assert.equal(evaluate('=AVERAGEIFS(C1:C7;B1:B7;"Validé")', grid), 400);
});

test('MOYENNE.SI.ENS : ignore les cellules non numériques de la plage moyenne', () => {
  const data = [[10, 'oui'], ['texte', 'oui'], ['', 'oui'], [30, 'oui']];
  assert.equal(evaluate('=MOYENNE.SI.ENS(A1:A4;B1:B4;"oui")', data), 20);
});

test('fonctions conditionnelles : résultats définis lorsqu’aucune ligne ne correspond', () => {
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;">100")', grid), 0);
  assert.equal(evaluate('=SOMME.SI.ENS(C1:C7;A1:A7;">100")', grid), 0);
  assert.equal(evaluate('=MOYENNE.SI.ENS(C1:C7;A1:A7;">100")', grid), '#DIV/0!');
});

test('fonctions conditionnelles : valident la forme et les dimensions des plages', () => {
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;">0";B1:B6;"Validé")', grid), '#VALUE!');
  assert.equal(evaluate('=SOMME.SI.ENS(C1:C7;A1:A6;">0")', grid), '#VALUE!');
  assert.equal(evaluate('=MOYENNE.SI.ENS(C1:C7;A1:A7;">0";B1:B6;"Validé")', grid), '#VALUE!');
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;">0";B1:B7)', grid), '#N/A');
});

test('fonctions conditionnelles : refusent les plages invalides et trop grandes', () => {
  assert.equal(evaluate('=NB.SI.ENS(A0:A7;">0")', grid), '#REF!');
  assert.equal(evaluate('=NB.SI.ENS(A1:GR10000;">0")', grid), '#NOMBRE!');
});

test('fonctions conditionnelles : bornent le coût de comparaison multi-critères', () => {
  const pairs = Array.from({ length: 9 }, () => 'A1:AX5000;1').join(';');
  assert.equal(evaluate(`=NB.SI.ENS(${pairs})`, [['']]), '#NOMBRE!');
});

test('fonctions conditionnelles : propagent les erreurs dans les plages évaluées', () => {
  assert.equal(evaluate('=NB.SI.ENS(A1:A3;">0")', [[1], ['#REF!'], [3]]), '#REF!');
  assert.equal(evaluate('=SOMME.SI.ENS(B1:B3;A1:A3;">0")', [[1, 10], [2, '#DIV/0!'], [3, 30]]), '#DIV/0!');
});

test('SOMME.SI.ENS et MOYENNE.SI.ENS ignorent une erreur de somme sur une ligne non sélectionnée', () => {
  const data = [[1, 10], [2, '#DIV/0!'], [3, 30]];
  assert.equal(evaluate('=SOMME.SI.ENS(B1:B3;A1:A3;">2")', data), 30);
  assert.equal(evaluate('=MOYENNE.SI.ENS(B1:B3;A1:A3;">2")', data), 30);
});

test('fonctions conditionnelles : erreurs de cellules calculées propagées', () => {
  const data = [[1, '=1+2'], [2, '=1/0'], [3, '=4+5']];
  assert.equal(evaluate('=NB.SI.ENS(B1:B3;">0")', data), '#DIV/0!');
});

test('fonctions conditionnelles : gèrent les cellules calculées sans boucle', () => {
  const data = [[1, '=A1*10'], [2, '=A2*10'], [3, '=A3*10']];
  assert.equal(evaluate('=SOMME.SI.ENS(B1:B3;A1:A3;">1")', data), 50);
});

test('fonctions conditionnelles : détectent les références circulaires', () => {
  const data = [['=NB.SI.ENS(A1:A2;">0")'], [1]];
  assert.equal(evaluate('=A1', data), '#CYCLE!');
});

test('V25 : les fonctions historiques peuvent sommer une plage contenant des formules V25', () => {
  const data = [[1, '=NB.SI.ENS(A1:A3;">0")'], [2, '=NB.SI.ENS(A1:A3;">1")'], [3, '=NB.SI.ENS(A1:A3;">2")']];
  assert.equal(evaluate('=SOMME(B1:B3)', data), 6);
});

test('V25 : imbrique les fonctions conditionnelles entre elles', () => {
  const withCriterionCell = [...grid.map(row => [...row, '']),];
  withCriterionCell[0][3] = '>=10';
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;D1)', withCriterionCell), 6);
  assert.equal(evaluate('=SOMME.SI.ENS(C1:C7;A1:A7;">=10";B1:B7;"Validé")+NB.SI.ENS(B1:B7;"Refusé")', grid), 1901);
});

test('V25 : reste compatible avec les moteurs et fonctions antérieurs', () => {
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A7;1)+NB.SI.ENS(B1:B7;"Validé")', grid), 60);
  assert.equal(evaluate('=SOMME(A1:A7)+SOMME.SI.ENS(C1:C7;B1:B7;"Validé")', grid), 2189);
});

test('V25 : les fonctions de critères multiples sont converties en Excel', () => {
  assert.equal(format('=NB.SI.ENS(A1:A7;">=10";B1:B7;"Validé")'), '=COUNTIFS(A1:A7,">=10",B1:B7,"Validé")');
  assert.equal(format('=SOMME.SI.ENS(C1:C7;A1:A7;">=10")'), '=SUMIFS(C1:C7,A1:A7,">=10")');
  assert.equal(format('=MOYENNE.SI.ENS(C1:C7;B1:B7;"MOYENNE.SI.ENS")'), '=AVERAGEIFS(C1:C7,B1:B7,"MOYENNE.SI.ENS")');
});

test('V25 : conserve les formules anciennes et les textes littéraux à l’export', () => {
  assert.equal(format('=SOMME(A1:A2)+NB.SI.ENS(B1:B2;"VPM NB.SI.ENS")'), '=SUM(A1:A2)+COUNTIFS(B1:B2,"VPM NB.SI.ENS")');
  assert.equal(format('=1+2'), '=1+2');
});

test('V25 : rejette les listes d’arguments au-delà de la limite', () => {
  const args = Array.from({ length: 128 }, () => 'A1;1').join(';');
  assert.equal(evaluate(`=NB.SI.ENS(${args})`, [[1]]), '#N/A');
});
