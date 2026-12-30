import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V26_VERSION,
  JACOPO_V26_CACHE,
  JACOPO_V26_FORMULA_GUIDE,
  V26_MAX_RANGE_CELLS,
  V26_MAX_ARGUMENTS,
  V26_MAX_OPERATIONS,
  evaluateJacopoFormulaV26,
  jacopoFormulaToExcelV26
} from '../../studio/modules/v26-workspace.js';
import { evaluateJacopoFormulaV20, jacopoFormulaToExcelV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19, jacopoFormulaToExcelV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';
import { jacopoFormulaToExcelV21 } from '../../studio/modules/v21-workspace.js';
import { jacopoFormulaToExcelV22 } from '../../studio/modules/v22-workspace.js';
import { jacopoFormulaToExcelV23 } from '../../studio/modules/v23-workspace.js';
import { jacopoFormulaToExcelV24 } from '../../studio/modules/v24-workspace.js';
import { jacopoFormulaToExcelV25 } from '../../studio/modules/v25-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV26(
  formula,
  grid,
  evaluateJacopoFormulaV20,
  evaluateJacopoFormulaV19,
  evaluateJacopoFormulaV15
);
const formatV25 = formula => jacopoFormulaToExcelV25(formula, value => jacopoFormulaToExcelV24(
  value,
  source => jacopoFormulaToExcelV23(source, input => jacopoFormulaToExcelV22(
    input,
    nested => jacopoFormulaToExcelV21(nested, expression => jacopoFormulaToExcelV20(
      expression,
      inner => jacopoFormulaToExcelV19(inner, jacopoFormulaToExcelV15)
    ))
  ))
));
const format = formula => jacopoFormulaToExcelV26(formula, formatV25);
const grid = [
  [5, 'Validé', 100],
  [12, 'Validé', 200],
  [18, 'En attente', 300],
  [25, 'Validé', 400],
  [32, 'Refusé', 500],
  [42, 'Validé', 600],
  [55, 'Validé', 700]
];

test('V26 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V26_VERSION, '26.0.0');
  assert.equal(JACOPO_V26_CACHE, 'jacopo-os-v26-shell');
  assert.equal(V26_MAX_RANGE_CELLS, 250000);
  assert.equal(V26_MAX_ARGUMENTS, 255);
  assert.equal(V26_MAX_OPERATIONS, 2000000);
  assert.equal(JACOPO_V26_FORMULA_GUIDE.length, 59);
  assert.deepEqual(JACOPO_V26_FORMULA_GUIDE.slice(-4).map(item => item.name), ['NB.SI', 'SOMME.SI', 'MOYENNE.SI', 'SOMMEPROD']);
});

test('NB.SI : compte les valeurs numériques par opérateur', () => {
  assert.equal(evaluate('=NB.SI(A1:A7;">=18")', grid), 5);
  assert.equal(evaluate('=NB.SI(A1:A7;"<25")', grid), 3);
  assert.equal(evaluate('=NB.SI(A1:A7;"<>25")', grid), 6);
  assert.equal(evaluate('=NB.SI(A1:A7;"=25")', grid), 1);
});

test('NB.SI : accepte la syntaxe Excel anglaise et les critères sans opérateur', () => {
  assert.equal(evaluate('=COUNTIF(A1:A7,">=32")', grid), 3);
  assert.equal(evaluate('=NB.SI(B1:B7;"Validé")', grid), 5);
  assert.equal(evaluate('=NB.SI(A1:A7;25)', grid), 1);
});

test('NB.SI : gère la casse, les jokers et leur échappement', () => {
  const data = [['Alpha'], ['Alpine'], ['Beta'], ['A1'], ['A?'], ['A*']];
  assert.equal(evaluate('=NB.SI(A1:A6;"al*")', data), 2);
  assert.equal(evaluate('=NB.SI(A1:A6;"A?")', data), 3);
  assert.equal(evaluate('=NB.SI(A1:A6;"A~*")', data), 1);
  assert.equal(evaluate('=NB.SI(A1:A6;"A~?")', data), 1);
});

test('NB.SI : gère les cellules vides et non vides', () => {
  const data = [[1, ''], [2, 'x'], [3, ''], [4, 'y']];
  assert.equal(evaluate('=NB.SI(B1:B4;"")', data), 2);
  assert.equal(evaluate('=NB.SI(B1:B4;"<>")', data), 2);
});

test('NB.SI : accepte un critère référencé dans une cellule calculée', () => {
  const data = [[5], [12], [18], ['=">=10"']];
  assert.equal(evaluate('=NB.SI(A1:A3;A4)', data), 2);
});

test('SOMME.SI : calcule la somme de la plage de critères par défaut', () => {
  assert.equal(evaluate('=SOMME.SI(A1:A7;">=25")', grid), 154);
  assert.equal(evaluate('=SUMIF(A1:A7,">=25")', grid), 154);
});

test('SOMME.SI : utilise une plage de somme distincte', () => {
  assert.equal(evaluate('=SOMME.SI(A1:A7;">=25";C1:C7)', grid), 2200);
  assert.equal(evaluate('=SUMIF(A1:A7,">=25",C1:C7)', grid), 2200);
});

test('SOMME.SI : ignore les valeurs non numériques de la plage de somme', () => {
  const data = [[1, 'oui'], ['texte', 'oui'], ['', 'oui'], [4, 'non'], [6, 'oui']];
  assert.equal(evaluate('=SOMME.SI(B1:B5;"oui";A1:A5)', data), 7);
});

test('MOYENNE.SI : calcule la moyenne sur les valeurs sélectionnées', () => {
  assert.equal(evaluate('=MOYENNE.SI(A1:A7;">=25";C1:C7)', grid), 550);
  assert.equal(evaluate('=AVERAGEIF(A1:A7,">=25",C1:C7)', grid), 550);
});

test('MOYENNE.SI : utilise la plage de critères sans plage moyenne séparée', () => {
  assert.equal(evaluate('=MOYENNE.SI(A1:A7;">=25")', grid), 38.5);
});

test('MOYENNE.SI : renvoie DIV/0 lorsqu’aucune valeur numérique ne correspond', () => {
  assert.equal(evaluate('=MOYENNE.SI(A1:A7;">100";C1:C7)', grid), '#DIV/0!');
});

test('fonctions à critère simple : valident le nombre d’arguments', () => {
  assert.equal(evaluate('=NB.SI(A1:A3)', [[1], [2], [3]]), '#N/A');
  assert.equal(evaluate('=SOMME.SI(A1:A3;1;B1:B3;C1:C3)', [[1, 2, 3]]), '#N/A');
  assert.equal(evaluate('=MOYENNE.SI(A1:A3;1;B1:B3;C1:C3)', [[1, 2, 3]]), '#N/A');
});

test('fonctions à critère simple : valident les plages et leurs dimensions', () => {
  assert.equal(evaluate('=NB.SI(A0:A3;">0")', [[1], [2], [3]]), '#REF!');
  assert.equal(evaluate('=SOMME.SI(A1:A3;">0";B1:B2)', [[1, 1], [2, 2], [3, 3]]), '#VALUE!');
  assert.equal(evaluate('=MOYENNE.SI(A1:A3;">0";B1:B2)', [[1, 1], [2, 2], [3, 3]]), '#VALUE!');
});

test('fonctions à critère simple : propagent les erreurs dans la plage évaluée', () => {
  assert.equal(evaluate('=NB.SI(A1:A3;">0")', [[1], ['#REF!'], [3]]), '#REF!');
  assert.equal(evaluate('=SOMME.SI(A1:A3;">0";B1:B3)', [[1, 10], [2, '#DIV/0!'], [3, 30]]), '#DIV/0!');
});

test('fonctions à critère simple : ignorent les erreurs sur les lignes non sélectionnées', () => {
  const data = [[1, 10], [2, '#DIV/0!'], [3, 30]];
  assert.equal(evaluate('=SOMME.SI(A1:A3;">2";B1:B3)', data), 30);
  assert.equal(evaluate('=MOYENNE.SI(A1:A3;">2";B1:B3)', data), 30);
});

test('SOMMEPROD : multiplie deux plages et additionne les produits', () => {
  const data = [[1, 10], [2, 20], [3, 30], [4, 40]];
  assert.equal(evaluate('=SOMMEPROD(A1:A4;B1:B4)', data), 300);
  assert.equal(evaluate('=SUMPRODUCT(A1:A4,B1:B4)', data), 300);
});

test('SOMMEPROD : prend en charge une seule plage', () => {
  assert.equal(evaluate('=SOMMEPROD(A1:A4)', [[1], [2], [3], [4]]), 10);
});

test('SOMMEPROD : diffuse un scalaire numérique sur une plage', () => {
  assert.equal(evaluate('=SOMMEPROD(A1:A4;2)', [[1], [2], [3], [4]]), 20);
  assert.equal(evaluate('=SOMMEPROD(2;3;4)'), 24);
});

test('SOMMEPROD : ignore les textes et cellules vides présents dans les plages', () => {
  const data = [[2, 3], ['texte', 5], ['', 8], [4, 2]];
  assert.equal(evaluate('=SOMMEPROD(A1:A4;B1:B4)', data), 14);
});

test('SOMMEPROD : accepte les cellules contenant des formules historiques', () => {
  const data = [[2, '=A1*3'], [4, '=A2*3'], [6, '=A3*3']];
  assert.equal(evaluate('=SOMMEPROD(A1:A3;B1:B3)', data), 168);
});

test('SOMMEPROD : accepte les formules V26 dans les plages', () => {
  const data = [[2, '=NB.SI(A1:A3;">1")'], [4, '=SOMME.SI(A1:A3;">2")'], [6, '=MOYENNE.SI(A1:A3;">0")']];
  assert.equal(evaluate('=SOMMEPROD(A1:A3;B1:B3)', data), 70);
});

test('SOMMEPROD : refuse les plages de dimensions différentes', () => {
  assert.equal(evaluate('=SOMMEPROD(A1:A3;B1:B2)', [[1, 2], [3, 4], [5, 6]]), '#VALUE!');
});

test('SOMMEPROD : propage les erreurs des cellules calculées', () => {
  assert.equal(evaluate('=SOMMEPROD(A1:A3;B1:B3)', [[1, 2], [2, '#DIV/0!'], [3, 4]]), '#DIV/0!');
});

test('SOMMEPROD : détecte les références circulaires', () => {
  const data = [['=SOMMEPROD(A1:A2)'], [1]];
  assert.equal(evaluate('=A1', data), '#CYCLE!');
});

test('SOMMEPROD : rejette les plages invalides, vides ou trop grandes', () => {
  assert.equal(evaluate('=SOMMEPROD(A0:A2)', [[1], [2]]), '#REF!');
  assert.equal(evaluate('=SOMMEPROD(A1:GR10000)', [['']]), '#NOMBRE!');
  assert.equal(evaluate('=SOMMEPROD()'), '#N/A');
});

test('SOMMEPROD : applique le plafond d’opérations avant matérialisation complète', () => {
  const ranges = Array.from({ length: 9 }, () => 'A1:GR1250').join(';');
  assert.equal(evaluate(`=SOMMEPROD(${ranges})`, [['']]), '#NOMBRE!');
});

test('V26 : imbrique les fonctions simples et les sommes de produits', () => {
  const data = [[1, 10], [2, 20], [3, 30], [4, 40]];
  assert.equal(evaluate('=SOMMEPROD(A1:A4;B1:B4)+NB.SI(A1:A4;">2")', data), 302);
  assert.equal(evaluate('=SOMME(SOMMEPROD(A1:A4;2);NB.SI(A1:A4;">2"))', data), 22);
});

test('V26 : les fonctions historiques restent disponibles', () => {
  const data = [[1, 10], [2, 20], [3, 30]];
  assert.equal(evaluate('=SOMMEPROD(A1:A3;B1:B3)+SOMME.SI(A1:A3;">1";B1:B3)', data), 190);
  assert.equal(evaluate('=NB.SI.ENS(A1:A3;">1")', data), 2);
  assert.equal(evaluate('=CORREL(A1:A3;B1:B3)', data), 1);
});

test('V26 : convertit les nouvelles fonctions en noms Excel', () => {
  assert.equal(format('=NB.SI(A1:A5;">0")'), '=COUNTIF(A1:A5,">0")');
  assert.equal(format('=SOMME.SI(A1:A5;">0";B1:B5)'), '=SUMIF(A1:A5,">0",B1:B5)');
  assert.equal(format('=MOYENNE.SI(A1:A5;">0")'), '=AVERAGEIF(A1:A5,">0")');
  assert.equal(format('=SOMMEPROD(A1:A5;B1:B5)'), '=SUMPRODUCT(A1:A5,B1:B5)');
});

test('V26 : protège les textes littéraux lors de la conversion XLSX', () => {
  assert.equal(format('=NB.SI(A1:A5;"NB.SI SOMME.SI SOMMEPROD")'), '=COUNTIF(A1:A5,"NB.SI SOMME.SI SOMMEPROD")');
  assert.equal(format('=SOMMEPROD(A1:A5;2)+1'), '=SUMPRODUCT(A1:A5,2)+1');
});

test('V26 : conserve les formules non concernées', () => {
  assert.equal(format('=SOMME(A1:A3)+1'), '=SUM(A1:A3)+1');
  assert.equal(evaluate('=1+2*3'), 7);
});

test('V26 : le convertisseur XLSX par défaut conserve toute la chaîne des versions précédentes', () => {
  assert.equal(jacopoFormulaToExcelV26('=VPM(0.05/12;36;10000)+SOMMEPROD(A1:A5;B1:B5)'), '=PMT(0.05/12,36,10000)+SUMPRODUCT(A1:A5,B1:B5)');
  assert.equal(jacopoFormulaToExcelV26('=SOMME.SI(A1:A5;">0";B1:B5)+ECARTYPE.P(C1:C5)'), '=SUMIF(A1:A5,">0",B1:B5)+STDEV.P(C1:C5)');
});


test('SOMMEPROD : gère des matrices rectangulaires de mêmes dimensions', () => {
  const data = [[1, 2, 10, 20], [3, 4, 30, 40]];
  assert.equal(evaluate('=SOMMEPROD(A1:B2;A1:B2)', data), 30);
  assert.equal(evaluate('=SOMMEPROD(A1:B2;C1:D2)', data), 300);
});

test('SOMMEPROD : refuse plus de 255 arguments et les dépassements numériques', () => {
  const tooMany = Array.from({ length: 256 }, () => '1').join(';');
  assert.equal(evaluate(`=SOMMEPROD(${tooMany})`), '#N/A');
  assert.equal(evaluate('=SOMMEPROD(A1:A1;A1:A1)', [[1e308]]), '#NOMBRE!');
});
