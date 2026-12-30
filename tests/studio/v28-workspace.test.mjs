import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V28_VERSION,
  JACOPO_V28_CACHE,
  JACOPO_V28_FORMULA_GUIDE,
  V28_MAX_RANGE_CELLS,
  V28_MAX_RESOLVED_CELLS,
  evaluateJacopoFormulaV28,
  jacopoFormulaToExcelV28
} from '../../studio/modules/v28-workspace.js';
import { evaluateJacopoFormulaV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV28(
  formula, grid, evaluateJacopoFormulaV20, evaluateJacopoFormulaV19, evaluateJacopoFormulaV15
);
const grid = [
  ['A-01', 'Stylo', 12],
  ['A-02', 'Cahier', 24],
  ['A-03', 'Classeur', 36],
  ['A-04', 'Règle', 48],
  ['A-05', 'Gomme', 60]
];

test('V28 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V28_VERSION, '28.0.0');
  assert.equal(JACOPO_V28_CACHE, 'jacopo-os-v28-shell');
  assert.equal(V28_MAX_RANGE_CELLS, 250000);
  assert.equal(V28_MAX_RESOLVED_CELLS, 250000);
  assert.equal(JACOPO_V28_FORMULA_GUIDE.length, 64);
  assert.equal(JACOPO_V28_FORMULA_GUIDE.at(-1).name, 'RECHERCHEX');
  assert.equal(JACOPO_V28_FORMULA_GUIDE.at(-1).excel, 'XLOOKUP');
});

test('RECHERCHEX : correspondance exacte sur une colonne', () => {
  assert.equal(evaluate('=RECHERCHEX("A-03";A1:A5;B1:B5)', grid), 'Classeur');
  assert.equal(evaluate('=XLOOKUP("A-04";A1:A5;C1:C5)', grid), 48);
});

test('RECHERCHEX : correspondance exacte sur une ligne', () => {
  const data = [['A', 'B', 'C'], [10, 20, 30]];
  assert.equal(evaluate('=RECHERCHEX("B";A1:C1;A2:C2)', data), 20);
});

test('RECHERCHEX : recherche insensible à la casse', () => {
  assert.equal(evaluate('=RECHERCHEX("styLO";B1:B5;C1:C5)', grid), 12);
});

test('RECHERCHEX : valeur introuvable renvoie #N/A par défaut', () => {
  assert.equal(evaluate('=RECHERCHEX("A-99";A1:A5;B1:B5)', grid), '#N/A');
});

test('RECHERCHEX : valeur introuvable utilise le quatrième argument', () => {
  assert.equal(evaluate('=RECHERCHEX("A-99";A1:A5;B1:B5;"Absent")', grid), 'Absent');
});

test('RECHERCHEX : argument si_non_trouvé est évalué paresseusement', () => {
  assert.equal(evaluate('=RECHERCHEX("A-01";A1:A5;C1:C5;1/0)', grid), 12);
  assert.equal(evaluate('=RECHERCHEX("A-99";A1:A5;C1:C5;1/0)', grid), '#DIV/0!');
});

test('RECHERCHEX : correspondance exacte ou valeur immédiatement inférieure', () => {
  const data = [[10, 'Dix'], [20, 'Vingt'], [30, 'Trente'], [40, 'Quarante']];
  assert.equal(evaluate('=RECHERCHEX(25;A1:A4;B1:B4;"Absent";-1)', data), 'Vingt');
  assert.equal(evaluate('=RECHERCHEX(30;A1:A4;B1:B4;"Absent";-1)', data), 'Trente');
});

test('RECHERCHEX : correspondance exacte ou valeur immédiatement supérieure', () => {
  const data = [[10, 'Dix'], [20, 'Vingt'], [30, 'Trente'], [40, 'Quarante']];
  assert.equal(evaluate('=RECHERCHEX(25;A1:A4;B1:B4;"Absent";1)', data), 'Trente');
  assert.equal(evaluate('=RECHERCHEX(5;A1:A4;B1:B4;"Absent";1)', data), 'Dix');
});

test('RECHERCHEX : mode joker prend en charge * et ?', () => {
  assert.equal(evaluate('=RECHERCHEX("Cah*";B1:B5;C1:C5;"Absent";2)', grid), 24);
  assert.equal(evaluate('=RECHERCHEX("A-0?";A1:A5;B1:B5;"Absent";2)', grid), 'Stylo');
});

test('RECHERCHEX : joker échappé avec ~', () => {
  const data = [['A*'], ['AB']];
  assert.equal(evaluate('=RECHERCHEX("A~*";A1:A2;A1:A2;"Absent";2)', data), 'A*');
});

test('RECHERCHEX : recherche inversée renvoie la dernière occurrence', () => {
  const data = [['x', 1], ['y', 2], ['x', 3]];
  assert.equal(evaluate('=RECHERCHEX("x";A1:A3;B1:B3;"Absent";0;-1)', data), 3);
});

test('RECHERCHEX : recherche inversée accepte la recherche approximative', () => {
  const data = [[10, 'Dix'], [20, 'Vingt'], [30, 'Trente'], [40, 'Quarante']];
  assert.equal(evaluate('=RECHERCHEX(25;A1:A4;B1:B4;"Absent";-1;-1)', data), 'Vingt');
});

test('RECHERCHEX : permet une plage de retour dans une autre orientation', () => {
  const data = [['A', 'B', 'C'], [10, 20, 30], [100, 200, 300]];
  assert.equal(evaluate('=RECHERCHEX("B";A1:C1;B2:B4)', data), 200);
});

test('RECHERCHEX : dimensions différentes renvoient #VALUE!', () => {
  assert.equal(evaluate('=RECHERCHEX("A";A1:A3;B1:B2)', [[1, 2], [2, 3], [3, 4]]), '#VALUE!');
});

test('RECHERCHEX : une plage de recherche ou de retour bidimensionnelle est refusée', () => {
  const data = [[1, 2], [3, 4]];
  assert.equal(evaluate('=RECHERCHEX(1;A1:B2;A1:A2)', data), '#VALUE!');
  assert.equal(evaluate('=RECHERCHEX(1;A1:A2;A1:B2)', data), '#VALUE!');
});

test('RECHERCHEX : les modes invalides renvoient #VALUE!', () => {
  assert.equal(evaluate('=RECHERCHEX("A";A1:A2;B1:B2;"ND";3)', [[1, 2], [2, 3]]), '#VALUE!');
  assert.equal(evaluate('=RECHERCHEX("A";A1:A2;B1:B2;"ND";0;2)', [[1, 2], [2, 3]]), '#VALUE!');
  assert.equal(evaluate('=RECHERCHEX("A";A1:A2;B1:B2;"ND";0;-2)', [[1, 2], [2, 3]]), '#VALUE!');
});

test('RECHERCHEX : accepte une cellule unique comme vecteur', () => {
  assert.equal(evaluate('=RECHERCHEX("Stylo";B1;C1)', grid), 12);
});

test('RECHERCHEX : lit les valeurs calculées dans les plages de recherche et de retour', () => {
  const data = [
    ['A', '=1+1', '=10+2'],
    ['B', '=2+1', '=20+2'],
    ['C', '=3+1', '=30+2']
  ];
  assert.equal(evaluate('=RECHERCHEX(3;B1:B3;C1:C3)', data), 22);
});

test('RECHERCHEX : les cellules de formule V28 sont disponibles dans une formule héritée', () => {
  const data = [
    ['A', 10, '=RECHERCHEX("A";A1:A2;B1:B2)'],
    ['B', 20, '=RECHERCHEX("B";A1:A2;B1:B2)']
  ];
  assert.equal(evaluate('=SOMME(C1:C2)', data), 30);
});

test('RECHERCHEX : une formule héritée peut utiliser une cellule calculée par V28', () => {
  const data = [
    ['A', 10],
    ['B', 20],
    ['A', '=RECHERCHEX("A";A1:A2;B1:B2)*2']
  ];
  assert.equal(evaluate('=SOMME(B1:B3)', data), 50);
});

test('RECHERCHEX : les formules imbriquées sont évaluées', () => {
  assert.equal(evaluate('=SOMME(RECHERCHEX("A-01";A1:A5;C1:C5);RECHERCHEX("A-02";A1:A5;C1:C5))', grid), 36);
});

test('RECHERCHEX : les références absolues sont acceptées', () => {
  assert.equal(evaluate('=RECHERCHEX("A-02";$A$1:$A$5;$C$1:$C$5)', grid), 24);
});

test('RECHERCHEX : propage une erreur rencontrée dans le tableau de recherche', () => {
  const data = [['#REF!', 10], ['A', 20]];
  assert.equal(evaluate('=RECHERCHEX("B";A1:A2;B1:B2)', data), '#REF!');
});

test('RECHERCHEX : propage une erreur dans la valeur de retour sélectionnée', () => {
  const data = [['A', '#DIV/0!'], ['B', 20]];
  assert.equal(evaluate('=RECHERCHEX("A";A1:A2;B1:B2)', data), '#DIV/0!');
});

test('RECHERCHEX : une erreur dans une ligne non parcourue après une correspondance n’est pas propagée', () => {
  const data = [['A', 10], ['#REF!', 20]];
  assert.equal(evaluate('=RECHERCHEX("A";A1:A2;B1:B2)', data), 10);
});

test('RECHERCHEX : renvoie une chaîne vide depuis une cellule de retour vide', () => {
  const data = [['A', ''], ['B', 20]];
  assert.equal(evaluate('=RECHERCHEX("A";A1:A2;B1:B2)', data), '');
});

test('RECHERCHEX : les textes contenant un nom de fonction restent des littéraux', () => {
  assert.equal(evaluate('=RECHERCHEX("XLOOKUP";A1:A2;B1:B2)', [['XLOOKUP', 'RECHERCHEX("A";A1:A2;B1:B2)'], ['A', 2]]), 'RECHERCHEX("A";A1:A2;B1:B2)');
});

test('RECHERCHEX : les cycles de références sont détectés', () => {
  const data = [['=RECHERCHEX("A";A1:A1;A1:A1)']];
  assert.equal(evaluate('=RECHERCHEX("A";A1:A1;A1:A1)', data), '#CYCLE!');
});

test('RECHERCHEX : les références invalides sont refusées', () => {
  assert.equal(evaluate('=RECHERCHEX("A";A0:A2;B1:B3)', grid), '#REF!');
  assert.equal(evaluate('=RECHERCHEX("A";A1:GR10000;B1:GR10000)', [['A']]), '#NOMBRE!');
});

test('RECHERCHEX : un texte de mode non numérique est refusé', () => {
  assert.equal(evaluate('=RECHERCHEX("A";A1:A2;B1:B2;"ND";"exact")', [[1, 2], [2, 3]]), '#VALUE!');
});

test('RECHERCHEX : l’export Excel convertit le nom sans modifier les chaînes', () => {
  assert.equal(
    jacopoFormulaToExcelV28('=RECHERCHEX("RECHERCHEX";A1:A2;RECHERCHEX(B1;C1:C2;D1:D2))'),
    '=XLOOKUP("RECHERCHEX",A1:A2,XLOOKUP(B1,C1:C2,D1:D2))'
  );
});

test('V28 : les fonctions V27 et antérieures restent disponibles', () => {
  assert.equal(evaluate('=MAX.SI.ENS(C1:C5;A1:A5;">0")', grid), 60);
  assert.equal(evaluate('=SOMMEPROD(A1:A2;B1:B2)', [[2, 3], [4, 5]]), 26);
  assert.equal(evaluate('=NB.SI(A1:A5;">0")', [[1], [2], [3], [4], [5]]), 5);
});

test('V28 : les entrées non formulaires restent inchangées', () => {
  assert.equal(evaluate('Texte normal', grid), 'Texte normal');
});

test('V28 : les fonctions de base et V27 gardent leurs conversions XLSX', () => {
  assert.equal(jacopoFormulaToExcelV28('=NB.SI(A1:A4;">0")'), '=COUNTIF(A1:A4,">0")');
  assert.equal(jacopoFormulaToExcelV28('=RECHERCHEX(A1;B1:B4;C1:C4)'), '=XLOOKUP(A1,B1:B4,C1:C4)');
});

test('V28 : le convertisseur ne remplace pas un nom contenant RECHERCHEX comme sous-chaîne', () => {
  assert.equal(jacopoFormulaToExcelV28('=PREFIXRECHERCHEX(A1)'), '=PREFIXRECHERCHEX(A1)');
});
