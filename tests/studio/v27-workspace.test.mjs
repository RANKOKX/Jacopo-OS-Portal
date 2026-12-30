import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V27_VERSION,
  JACOPO_V27_CACHE,
  JACOPO_V27_FORMULA_GUIDE,
  V27_MAX_RANGE_CELLS,
  V27_MAX_ARGUMENTS,
  V27_MAX_COMPARISONS,
  evaluateJacopoFormulaV27,
  jacopoFormulaToExcelV27
} from '../../studio/modules/v27-workspace.js';
import { evaluateJacopoFormulaV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV27(
  formula, grid, evaluateJacopoFormulaV20, evaluateJacopoFormulaV19, evaluateJacopoFormulaV15
);
const grid = [
  [5, 'Validé', 100],
  [12, 'Validé', 200],
  [18, 'En attente', 300],
  [25, 'Validé', 400],
  [32, 'Refusé', 500],
  [42, 'Validé', 600],
  [55, 'Validé', 700]
];

test('V27 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V27_VERSION, '27.0.0');
  assert.equal(JACOPO_V27_CACHE, 'jacopo-os-v27-shell');
  assert.equal(V27_MAX_RANGE_CELLS, 250000);
  assert.equal(V27_MAX_ARGUMENTS, 255);
  assert.equal(V27_MAX_COMPARISONS, 2000000);
  assert.equal(JACOPO_V27_FORMULA_GUIDE.length, 63);
  assert.deepEqual(JACOPO_V27_FORMULA_GUIDE.slice(-4).map(item => item.name), ['MAX.SI.ENS', 'MIN.SI.ENS', 'NBVAL', 'NB.VIDE']);
});

test('MAX.SI.ENS : calcule le maximum selon un critère numérique', () => {
  assert.equal(evaluate('=MAX.SI.ENS(C1:C7;A1:A7;">=18")', grid), 700);
  assert.equal(evaluate('=MAXIFS(C1:C7,A1:A7,">=18")', grid), 700);
});

test('MIN.SI.ENS : calcule le minimum selon un critère numérique', () => {
  assert.equal(evaluate('=MIN.SI.ENS(C1:C7;A1:A7;">=18")', grid), 300);
  assert.equal(evaluate('=MINIFS(C1:C7,A1:A7,">=18")', grid), 300);
});

test('MAX.SI.ENS et MIN.SI.ENS : combinent plusieurs critères', () => {
  assert.equal(evaluate('=MAX.SI.ENS(C1:C7;A1:A7;">=10";B1:B7;"Validé")', grid), 700);
  assert.equal(evaluate('=MIN.SI.ENS(C1:C7;A1:A7;">=10";B1:B7;"Validé")', grid), 200);
});

test('MAX.SI.ENS et MIN.SI.ENS : gèrent les jokers et la casse', () => {
  const data = [[10, 'Alpha', 4], [20, 'Alpine', 8], [30, 'Beta', 3]];
  assert.equal(evaluate('=MAX.SI.ENS(C1:C3;B1:B3;"al*")', data), 8);
  assert.equal(evaluate('=MIN.SI.ENS(C1:C3;B1:B3;"AL?ha")', data), 4);
});

test('MAX.SI.ENS et MIN.SI.ENS : aucun résultat numérique renvoie zéro', () => {
  assert.equal(evaluate('=MAX.SI.ENS(C1:C7;A1:A7;">100")', grid), 0);
  assert.equal(evaluate('=MIN.SI.ENS(C1:C7;A1:A7;">100")', grid), 0);
});

test('MAX.SI.ENS et MIN.SI.ENS : ignorent le texte et les cellules vides de la plage cible', () => {
  const data = [['texte', 1], ['', 2], [12, 3], [0, 4], [false, 5]];
  assert.equal(evaluate('=MAX.SI.ENS(A1:A5;B1:B5;">0")', data), 12);
  assert.equal(evaluate('=MIN.SI.ENS(A1:A5;B1:B5;">0")', data), 0);
});

test('MAX.SI.ENS : propage une erreur seulement si la ligne correspond', () => {
  const data = [[1, 10], [2, '#DIV/0!'], [3, 30]];
  assert.equal(evaluate('=MAX.SI.ENS(B1:B3;A1:A3;">2")', data), 30);
  assert.equal(evaluate('=MAX.SI.ENS(B1:B3;A1:A3;">1")', data), '#DIV/0!');
});

test('MAX.SI.ENS et MIN.SI.ENS : propagent les erreurs des plages de critères', () => {
  const data = [[1, 10], ['#REF!', 20], [3, 30]];
  assert.equal(evaluate('=MAX.SI.ENS(B1:B3;A1:A3;">0")', data), '#REF!');
  assert.equal(evaluate('=MIN.SI.ENS(B1:B3;A1:A3;">0")', data), '#REF!');
});

test('MAX.SI.ENS et MIN.SI.ENS : valident les arguments et les dimensions', () => {
  assert.equal(evaluate('=MAX.SI.ENS(A1:A3)', [[1], [2], [3]]), '#N/A');
  assert.equal(evaluate('=MIN.SI.ENS(A1:A3;B1:B3)', [[1, 1], [2, 2], [3, 3]]), '#N/A');
  assert.equal(evaluate('=MAX.SI.ENS(A1:A3;B1:B3;1;C1:C2;2)', [[1, 1, 1], [2, 2, 2], [3, 3, 3]]), '#VALUE!');
  assert.equal(evaluate('=MAX.SI.ENS(A1:A3;B1:B3;1)', [[1, 1], [2, 2], [3, 3]]), 1);
});

test('MAX.SI.ENS et MIN.SI.ENS : refusent les plages invalides et trop grandes', () => {
  assert.equal(evaluate('=MAX.SI.ENS(A0:A3;B1:B4;1)', [[1, 1], [2, 2], [3, 3]]), '#REF!');
  assert.equal(evaluate('=MIN.SI.ENS(A1:GR10000;B1:GR10000;1)', [['']]), '#NOMBRE!');
});

test('MAX.SI.ENS et MIN.SI.ENS : bornent le coût de comparaison', () => {
  const huge = Array.from({ length: 2001 }, () => Array(200).fill(1));
  assert.equal(evaluate('=MAX.SI.ENS(A1:GR2001;A1:GR2001;1)', huge), '#NOMBRE!');
});

test('MAX.SI.ENS : accepte les critères calculés et les formules imbriquées', () => {
  const data = [[5, '>=10'], [12, '>=10'], [18, '>=10'], [25, '<20']];
  assert.equal(evaluate('=MAX.SI.ENS(A1:A3;A1:A3;B2)', data), 18);
  assert.equal(evaluate('=SOMME(MAX.SI.ENS(A1:A3;A1:A3;">10");MIN.SI.ENS(A1:A3;A1:A3;">10"))', data), 30);
});

test('NBVAL : compte les cellules non vides de plages rectangulaires', () => {
  const data = [[1, 'x', ''], [0, '', true], [null, 'z', 3]];
  assert.equal(evaluate('=NBVAL(A1:C3)', data), 6);
  assert.equal(evaluate('=COUNTA(A1:C3)', data), 6);
});

test('NBVAL : compte les cellules contenant une formule même si elle renvoie du texte vide', () => {
  const data = [[1, '=""'], ['', '=1+1'], ['texte', '']];
  assert.equal(evaluate('=NBVAL(A1:B3)', data), 4);
});

test('NBVAL : compte les erreurs comme des valeurs présentes', () => {
  const data = [[1, '#DIV/0!'], ['#REF!', '']];
  assert.equal(evaluate('=NBVAL(A1:B2)', data), 3);
});

test('NBVAL : accepte les références simples et plusieurs arguments', () => {
  const data = [[12, '', 3]];
  assert.equal(evaluate('=NBVAL(A1;B1;C1;"texte";0)', data), 4);
});

test('NBVAL : gère les cellules calculées dans les expressions', () => {
  const data = [['=1+2', '=""', '=NBVAL(A1:B1)']];
  assert.equal(evaluate('=NBVAL(A1:C1)', data), 3);
  assert.equal(evaluate('=NBVAL(NBVAL(A1:B1);A1)', data), 2);
});

test('NBVAL : valide le nombre d’arguments et les références', () => {
  assert.equal(evaluate('=NBVAL()', [[1]]), '#N/A');
  assert.equal(evaluate('=NBVAL(A0)', [[1]]), '#REF!');
  assert.equal(evaluate(`=NBVAL(${Array(256).fill('1').join(';')})`, [[1]]), '#N/A');
});

test('NB.VIDE : compte les cellules réellement vides', () => {
  const data = [[1, ''], [null, 'x'], [undefined, 0]];
  assert.equal(evaluate('=NB.VIDE(A1:C2)', data), 4);
  assert.equal(evaluate('=COUNTBLANK(A1:C2)', data), 4);
});

test('NB.VIDE : compte les formules qui renvoient un texte vide', () => {
  const data = [[1, '=""'], ['=SI(1=1;"";"x")', 'texte'], ['=1+1', '']];
  assert.equal(evaluate('=NB.VIDE(A1:B3)', data), 3);
});

test('NB.VIDE : une cellule contenant une erreur n’est pas vide', () => {
  assert.equal(evaluate('=NB.VIDE(A1:A3)', [[''], ['#DIV/0!'], ['=""']]), 2);
});

test('NB.VIDE : exige exactement une référence de plage', () => {
  assert.equal(evaluate('=NB.VIDE(A1)', [['']]), 1);
  assert.equal(evaluate('=NB.VIDE(A1;B1)', [['', '']]), '#N/A');
  assert.equal(evaluate('=NB.VIDE("texte")', [['']]), '#VALUE!');
});

test('NB.VIDE : rejette les références invalides et les plages trop grandes', () => {
  assert.equal(evaluate('=NB.VIDE(A0:A3)', [['']]), '#REF!');
  assert.equal(evaluate('=NB.VIDE(A1:GR10000)', [['']]), '#NOMBRE!');
});

test('V27 : les formules des cellules calculées sont évaluées sans perdre les dépendances', () => {
  const data = [[2, '=A1*3', 'OK'], [4, '=A2*3', 'OK'], [5, '=A3*3', 'NO']];
  assert.equal(evaluate('=MAX.SI.ENS(B1:B3;C1:C3;"OK")', data), 12);
  assert.equal(evaluate('=NBVAL(B1:B3)', data), 3);
  assert.equal(evaluate('=NB.VIDE(B1:B3)', data), 0);
});

test('V27 : une formule arithmétique historique peut lire une cellule contenant une fonction V27', () => {
  const data = [['=NBVAL(C1:E1)', '=A1+2', 1, 2, 3]];
  assert.equal(evaluate('=B1', data), 5);
});

test('V27 : les agrégats historiques matérialisent les plages contenant des formules V27', () => {
  const data = [
    ['=NBVAL(C1:C3)', '=MAX.SI.ENS(D1:D3;C1:C3;">0")', 1, 8],
    ['', '', 2, 12],
    ['', '', 3, 5]
  ];
  assert.equal(evaluate('=SOMME(A1:B1)', data), 15);
  assert.equal(evaluate('=MOYENNE(A1:B1)', data), 7.5);
});

test('V27 : détecte les références circulaires dans les agrégats', () => {
  const data = [['=MAX.SI.ENS(A1:A2;B1:B2;">0")', 1], [2, 1]];
  assert.equal(evaluate('=A1', data), '#CYCLE!');
});

test('V27 : les fonctions peuvent être imbriquées dans les formules historiques', () => {
  const data = [[1, 10], [2, 20], [3, 30]];
  assert.equal(evaluate('=SOMME.SI(A1:A3;">1";B1:B3)+MAX.SI.ENS(B1:B3;A1:A3;">1")', data), 80);
});

test('V27 : la syntaxe anglaise reste disponible', () => {
  const data = [[1, 10], [2, 20], [3, 30]];
  assert.equal(evaluate('=MAXIFS(B1:B3,A1:A3,">1")', data), 30);
  assert.equal(evaluate('=MINIFS(B1:B3,A1:A3,">1")', data), 20);
  assert.equal(evaluate('=COUNTA(A1:B3)', data), 6);
  assert.equal(evaluate('=COUNTBLANK(A1:B3)', data), 0);
});

test('V27 : la conversion XLSX traduit les noms français en anglais', () => {
  assert.equal(jacopoFormulaToExcelV27('=MAX.SI.ENS(C1:C8;A1:A8;">0")'), '=MAXIFS(C1:C8,A1:A8,">0")');
  assert.equal(jacopoFormulaToExcelV27('=MIN.SI.ENS(C1:C8;A1:A8;">0")'), '=MINIFS(C1:C8,A1:A8,">0")');
  assert.equal(jacopoFormulaToExcelV27('=NBVAL(A1:C8)'), '=COUNTA(A1:C8)');
  assert.equal(jacopoFormulaToExcelV27('=NB.VIDE(A1:A8)'), '=COUNTBLANK(A1:A8)');
});

test('V27 : les textes littéraux restent inchangés à l’export', () => {
  assert.equal(jacopoFormulaToExcelV27('=SI(A1="MAX.SI.ENS";NBVAL(B1:B3);0)'), '=IF(A1="MAX.SI.ENS",COUNTA(B1:B3),0)');
});

test('V27 : conserve les fonctions historiques et convertit toute la chaîne XLSX', () => {
  assert.equal(evaluate('=NB.SI.ENS(A1:A7;">10";B1:B7;"Validé")', grid), 4);
  assert.equal(evaluate('=SOMMEPROD(A1:A3;B1:B3)', [[2, 3], [4, 5], [6, 7]]), 68);
  assert.equal(jacopoFormulaToExcelV27('=VPM(0.05/12;36;10000)+MAX.SI.ENS(C1:C3;A1:A3;">0")'), '=PMT(0.05/12,36,10000)+MAXIFS(C1:C3,A1:A3,">0")');
});

test('V27 : les fonctions non reconnues et les formules hostiles ne sont jamais exécutées', () => {
  assert.equal(evaluate('=MAX.SI.ENS(A1:A2;A1:A2;">0")+(()=>1)()', [[1], [2]]), '#FORMULE?');
  assert.equal(evaluate('=NBVAL(A1:A2);globalThis.process.exit()', [[1], [2]]), '#FORMULE?');
});

test('V27 : les calculs imbriqués respectent la profondeur maximale', () => {
  let nested = '1';
  for (let index = 0; index < 70; index++) nested = `MAX.SI.ENS(A1:A1;A1:A1;${nested})`;
  assert.equal(evaluate(`=${nested}`, [[1]]), '#NOMBRE!');
});
