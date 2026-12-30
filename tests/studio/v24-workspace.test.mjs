import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V24_VERSION,
  JACOPO_V24_CACHE,
  JACOPO_V24_FORMULA_GUIDE,
  V24_MAX_RANGE_CELLS,
  V24_MAX_ARGUMENTS,
  evaluateJacopoFormulaV24,
  jacopoFormulaToExcelV24
} from '../../studio/modules/v24-workspace.js';
import { evaluateJacopoFormulaV20, jacopoFormulaToExcelV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19, jacopoFormulaToExcelV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';
import { jacopoFormulaToExcelV21 } from '../../studio/modules/v21-workspace.js';
import { jacopoFormulaToExcelV22 } from '../../studio/modules/v22-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV24(
  formula,
  grid,
  evaluateJacopoFormulaV20,
  evaluateJacopoFormulaV19,
  evaluateJacopoFormulaV15
);
const format = formula => jacopoFormulaToExcelV24(
  formula,
  value => jacopoFormulaToExcelV22(
    value,
    source => jacopoFormulaToExcelV21(
      source,
      input => jacopoFormulaToExcelV20(input, inner => jacopoFormulaToExcelV19(inner, jacopoFormulaToExcelV15))
    )
  )
);
const sample = [[10], [20], [20], [30], [40], [50]];

test('V24 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V24_VERSION, '24.0.0');
  assert.equal(JACOPO_V24_CACHE, 'jacopo-os-v24-shell');
  assert.equal(V24_MAX_RANGE_CELLS, 250000);
  assert.equal(V24_MAX_ARGUMENTS, 255);
  assert.equal(JACOPO_V24_FORMULA_GUIDE.length, 52);
  assert.deepEqual(JACOPO_V24_FORMULA_GUIDE.slice(-5).map(item => item.name), [
    'GRANDE.VALEUR', 'PETITE.VALEUR', 'RANG.EQ', 'RANG.MOYEN', 'MOYENNE.REDUITE'
  ]);
});

test('GRANDE.VALEUR : sélectionne les valeurs par ordre décroissant', () => {
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6;1)', sample), 50);
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6;2)', sample), 40);
  assert.equal(evaluate('=LARGE(A1:A6;3)', sample), 30);
});

test('PETITE.VALEUR : sélectionne les valeurs par ordre croissant', () => {
  assert.equal(evaluate('=PETITE.VALEUR(A1:A6;1)', sample), 10);
  assert.equal(evaluate('=PETITE.VALEUR(A1:A6;2)', sample), 20);
  assert.equal(evaluate('=SMALL(A1:A6;3)', sample), 20);
});

test('GRANDE.VALEUR et PETITE.VALEUR : valident k et la présence de données', () => {
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6;0)', sample), '#NOMBRE!');
  assert.equal(evaluate('=PETITE.VALEUR(A1:A6;7)', sample), '#NOMBRE!');
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6;1.5)', sample), '#NOMBRE!');
  assert.equal(evaluate('=PETITE.VALEUR(A1:A2;1)', [['texte'], ['']]), '#NOMBRE!');
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6)', sample), '#N/A');
});

test('RANG.EQ : classement décroissant par défaut et gestion des ex æquo', () => {
  assert.equal(evaluate('=RANG.EQ(50;A1:A6)', sample), 1);
  assert.equal(evaluate('=RANG.EQ(20;A1:A6)', sample), 4);
  assert.equal(evaluate('=RANK.EQ(30;A1:A6;0)', sample), 3);
});

test('RANG.MOYEN : renvoie la moyenne des rangs occupés par les ex æquo', () => {
  assert.equal(evaluate('=RANG.MOYEN(20;A1:A6;0)', sample), 4.5);
  assert.equal(evaluate('=RANG.MOYEN(20;A1:A6;1)', sample), 2.5);
  assert.equal(evaluate('=RANK.AVG(20;A1:A6;1)', sample), 2.5);
});

test('RANG.EQ et RANG.MOYEN : ordre croissant et valeur absente', () => {
  assert.equal(evaluate('=RANG.EQ(10;A1:A6;1)', sample), 1);
  assert.equal(evaluate('=RANG.EQ(50;A1:A6;1)', sample), 6);
  assert.equal(evaluate('=RANG.EQ(99;A1:A6)', sample), '#N/A');
});

test('MOYENNE.REDUITE : retire symétriquement le nombre de valeurs extrêmes arrondi à un nombre pair', () => {
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A5;0.4)', [[1], [2], [3], [4], [100]]), 3);
  assert.equal(evaluate('=TRIMMEAN(A1:A6;0.5)', sample), 27.5);
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A6;0)', sample), 28.333333333333332);
});

test('MOYENNE.REDUITE : vérifie pourcentage et plage numérique', () => {
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A5;-0.1)', [[1], [2], [3], [4], [5]]), '#NOMBRE!');
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A5;1.1)', [[1], [2], [3], [4], [5]]), '#NOMBRE!');
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A3;1)', [[1], [2], [3]]), 2);
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A3;"x")', [[1], [2], [3]]), '#VALUE!');
});

test('V24 : ignore les cellules textuelles et vides des plages', () => {
  const grid = [[10], ['texte'], [20], [''], [30], [40]];
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6;2)', grid), 30);
  assert.equal(evaluate('=PETITE.VALEUR(A1:A6;2)', grid), 20);
  assert.equal(evaluate('=RANG.EQ(30;A1:A6)', grid), 2);
});

test('V24 : propage les erreurs des cellules référencées', () => {
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A3;1)', [[1], ['#REF!'], [3]]), '#REF!');
  assert.equal(evaluate('=RANG.EQ(2;A1:A3)', [[1], ['#DIV/0!'], [3]]), '#DIV/0!');
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A3;0.2)', [[1], [2], ['#N/A']]), '#N/A');
});

test('V24 : contrôle les arguments numériques et les arités', () => {
  assert.equal(evaluate('=RANG.EQ("2";A1:A6)', sample), '#VALUE!');
  assert.equal(evaluate('=RANG.EQ(2;A1:A6;"asc")', sample), '#VALUE!');
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6;1;2)', sample), '#N/A');
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A6)', sample), '#N/A');
});

test('V24 : fonctions imbriquées dans une expression arithmétique', () => {
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A6;1)+PETITE.VALEUR(A1:A6;1)', sample), 60);
  assert.equal(evaluate('=RANG.EQ(20;A1:A6)+RANG.MOYEN(20;A1:A6)', sample), 8.5);
  assert.equal(evaluate('=MOYENNE.REDUITE(A1:A6;0.2)+RANG.EQ(50;A1:A6)', sample), 29.333333333333332);
});

test('V24 : fonctions héritées et V24 dans une formule mixte', () => {
  assert.equal(evaluate('=SOMME(A1:A6)+GRANDE.VALEUR(A1:A6;1)', sample), 220);
  assert.equal(evaluate('=MOYENNE(GRANDE.VALEUR(A1:A6;1);PETITE.VALEUR(A1:A6;1))', sample), 30);
  assert.ok(Math.abs(evaluate('=CORREL(A1:A6;B1:B6)+RANG.EQ(20;A1:A6)', sample.map((row, i) => [row[0], i + 1])) - (0.9804686029234598 + 4)) < 1e-10);
});

test('V24 : les cellules contenant des formules V24 peuvent être référencées', () => {
  const grid = sample.map(row => [...row]);
  grid.push(['=GRANDE.VALEUR(A1:A6;2)']);
  grid.push(['=A7+PETITE.VALEUR(A1:A6;1)']);
  assert.equal(evaluate('=A7', grid), 40);
  assert.equal(evaluate('=A8', grid), 50);
  assert.equal(evaluate('=A7+1', grid), 41);
});

test('V24 : les cellules calculées sont utilisables dans les plages de classement', () => {
  const grid = [[10], [20], [30], ['=GRANDE.VALEUR(A1:A3;2)'], ['=PETITE.VALEUR(A1:A4;2)']];
  assert.equal(evaluate('=RANG.EQ(20;A1:A5)', grid), 2);
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A5;1)', grid), 30);
});

test('V24 : références circulaires détectées dans les formules classées', () => {
  assert.equal(evaluate('=GRANDE.VALEUR(A1:A2;1)', [['=GRANDE.VALEUR(A1:A2;1)'], [2]]), '#CYCLE!');
  assert.equal(evaluate('=A1+1', [['=A1+1']]), '#CYCLE!');
});

test('V24 : bornes de plages et adresses absolues', () => {
  assert.equal(evaluate('=GRANDE.VALEUR($A$1:$A$6;2)', sample), 40);
  assert.equal(evaluate('=PETITE.VALEUR(A1:GR10000;1)', sample), '#REF!');
  assert.equal(evaluate('=RANG.EQ(20;A1:A6)', sample), 4);
});

test('V24 : rejette les noms inconnus et expressions exécutables', () => {
  assert.equal(evaluate('=FONCTION_INCONNUE(A1:A6;1)', sample), '#NOM?');
  assert.equal(evaluate('=globalThis.alert(1)', sample), '#NOM?');
});

test('Export XLSX : convertit les cinq noms français et les séparateurs', () => {
  assert.equal(format('=GRANDE.VALEUR(A1:A6;2)'), '=LARGE(A1:A6,2)');
  assert.equal(format('=PETITE.VALEUR(A1:A6;2)'), '=SMALL(A1:A6,2)');
  assert.equal(format('=RANG.EQ(A1;A1:A6;0)'), '=RANK.EQ(A1,A1:A6,0)');
  assert.equal(format('=RANG.MOYEN(A1;A1:A6;1)'), '=RANK.AVG(A1,A1:A6,1)');
  assert.equal(format('=MOYENNE.REDUITE(A1:A6;0.2)'), '=TRIMMEAN(A1:A6,0.2)');
});

test('Export XLSX : les textes littéraux contenant des noms de fonctions restent inchangés', () => {
  assert.equal(format('="GRANDE.VALEUR RANG.EQ"&GRANDE.VALEUR(A1:A6;2)'), '="GRANDE.VALEUR RANG.EQ"&LARGE(A1:A6,2)');
});

test('Export XLSX : chaque entrée du guide V24 possède un nom exportable', () => {
  const expected = {
    'GRANDE.VALEUR': 'LARGE', 'PETITE.VALEUR': 'SMALL', 'RANG.EQ': 'RANK.EQ',
    'RANG.MOYEN': 'RANK.AVG', 'MOYENNE.REDUITE': 'TRIMMEAN'
  };
  for (const [name, excel] of Object.entries(expected)) {
    const item = JACOPO_V24_FORMULA_GUIDE.find(entry => entry.name === name);
    assert.ok(item, `Guide manquant : ${name}`);
    assert.equal(item.excel, excel);
    assert.match(format(`=${name}(A1:A6;2)`), new RegExp(`^=${excel.replace('.', '\\.')}\\(`));
  }
});

test('Guide V24 : tous les exemples de classement sont calculables', () => {
  const grid = [[1], [2], [3], [4], [5], [6]];
  for (const item of JACOPO_V24_FORMULA_GUIDE.slice(-5)) {
    const value = evaluate(item.example, grid);
    assert.ok(typeof value === 'number' && Number.isFinite(value), `${item.name}: ${value}`);
  }
});

test('V24 : les versions V13 à V23 restent fonctionnelles', () => {
  assert.equal(evaluate('=SOMME(A1:A5)', [[1], [2], [3], [4], [5]]), 15);
  assert.equal(evaluate('=RECHERCHEV("B";A1:B2;2;FAUX)', [['A', 10], ['B', 20]]), 20);
  assert.ok(Math.abs(evaluate('=VA(0.05/12;36;-300)', [['']]) - 10009.710385122211) < 1e-8);
  assert.ok(Math.abs(evaluate('=VAR.P(A1:A5)', [[1], [2], [2], [4], [5]]) - 2.16) < 1e-12);
  assert.ok(Math.abs(evaluate('=CORREL(A1:A5;B1:B5)', [[1, 2], [2, 3], [3, 5], [4, 4], [5, 6]]) - 0.9) < 1e-12);
});
