import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V22_VERSION,
  JACOPO_V22_CACHE,
  JACOPO_V22_FORMULA_GUIDE,
  V22_MAX_RANGE_CELLS,
  V22_MAX_ARGUMENTS,
  evaluateJacopoFormulaV22,
  jacopoFormulaToExcelV22
} from '../../studio/modules/v22-workspace.js';
import { evaluateJacopoFormulaV21, jacopoFormulaToExcelV21 } from '../../studio/modules/v21-workspace.js';
import { evaluateJacopoFormulaV20, jacopoFormulaToExcelV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19, jacopoFormulaToExcelV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV22(
  formula,
  grid,
  evaluateJacopoFormulaV20,
  evaluateJacopoFormulaV19,
  evaluateJacopoFormulaV15
);
const format = formula => jacopoFormulaToExcelV22(
  formula,
  value => jacopoFormulaToExcelV21(
    value,
    source => jacopoFormulaToExcelV20(source, input => jacopoFormulaToExcelV19(input, jacopoFormulaToExcelV15))
  )
);
const sample = [[1], [2], [2], [4], [5]];

test('V22 : version, cache, limites et catalogue hérités', () => {
  assert.equal(JACOPO_V22_VERSION, '22.0.0');
  assert.equal(JACOPO_V22_CACHE, 'jacopo-os-v22-shell');
  assert.equal(V22_MAX_RANGE_CELLS, 250000);
  assert.equal(V22_MAX_ARGUMENTS, 255);
  assert.equal(JACOPO_V22_FORMULA_GUIDE.length, 39);
  for (const name of ['ECARTYPE.P', 'ECARTYPE.STANDARD', 'VAR.P', 'VAR.S', 'QUARTILE.INCLURE', 'CENTILE.INCLURE', 'MODE.SIMPLE', 'MOYENNE.GEOMETRIQUE', 'MOYENNE.HARMONIQUE']) {
    assert.ok(JACOPO_V22_FORMULA_GUIDE.some(item => item.name === name), name);
  }
});

test('ECARTYPE.P et ECARTYPE.STANDARD : écart-type population et échantillon', () => {
  assert.ok(Math.abs(evaluate('=ECARTYPE.P(A1:A5)', sample) - Math.sqrt(2.16)) < 1e-12);
  assert.ok(Math.abs(evaluate('=ECARTYPE.STANDARD(A1:A5)', sample) - Math.sqrt(2.7)) < 1e-12);
  assert.equal(evaluate('=ECARTYPE.STANDARD(A1:A1)', [[4]]), '#DIV/0!');
  assert.equal(evaluate('=ECARTYPE.P(A1:A3)', [['texte'], [''], [true]]), '#DIV/0!');
});

test('VAR.P et VAR.S : variances population et échantillon', () => {
  assert.ok(Math.abs(evaluate('=VAR.P(A1:A5)', sample) - 2.16) < 1e-12);
  assert.ok(Math.abs(evaluate('=VAR.S(A1:A5)', sample) - 2.7) < 1e-12);
  assert.equal(evaluate('=VAR.S(A1:A1)', [[4]]), '#DIV/0!');
});

test('QUARTILE.INCLURE et CENTILE.INCLURE : interpolation inclusive', () => {
  assert.equal(evaluate('=QUARTILE.INCLURE(A1:A5;0)', sample), 1);
  assert.equal(evaluate('=QUARTILE.INCLURE(A1:A5;2)', sample), 2);
  assert.equal(evaluate('=QUARTILE.INCLURE(A1:A5;4)', sample), 5);
  assert.equal(evaluate('=CENTILE.INCLURE(A1:A5;0.6)', sample), 2.8);
  assert.equal(evaluate('=QUARTILE.INCLURE(A1:A5;2.5)', sample), '#NOMBRE!');
  assert.equal(evaluate('=CENTILE.INCLURE(A1:A5;1.1)', sample), '#NOMBRE!');
});

test('MODE.SIMPLE : mode, premier mode en cas d’égalité et absence de mode', () => {
  assert.equal(evaluate('=MODE.SIMPLE(A1:A5)', sample), 2);
  assert.equal(evaluate('=MODE.SIMPLE(A1:D1)', [[7, 7, 3, 3]]), 7);
  assert.equal(evaluate('=MODE.SIMPLE(A1:A3)', [[1], [2], [3]]), '#N/A');
});

test('MOYENNE.GEOMETRIQUE et MOYENNE.HARMONIQUE : valeurs positives', () => {
  assert.ok(Math.abs(evaluate('=MOYENNE.GEOMETRIQUE(A1:A5)', sample) - Math.pow(80, 0.2)) < 1e-12);
  assert.ok(Math.abs(evaluate('=MOYENNE.HARMONIQUE(A1:A5)', sample) - (5 / 2.45)) < 1e-12);
  assert.equal(evaluate('=MOYENNE.GEOMETRIQUE(A1:A2)', [[1], [0]]), '#NOMBRE!');
  assert.equal(evaluate('=MOYENNE.HARMONIQUE(A1:A2)', [[1], [-2]]), '#NOMBRE!');
});

test('V22 : accepte plusieurs plages et ignore le texte des plages', () => {
  const grid = [[1, 'texte'], [2, 4], [3, 6]];
  assert.ok(Math.abs(evaluate('=ECARTYPE.P(A1:A3;B2:B3)', grid) - Math.sqrt(2.96)) < 1e-12);
  assert.equal(evaluate('=VAR.P(A1:B3)', grid), 2.96);
});

test('V22 : fonctions statistiques imbriquées dans les expressions', () => {
  assert.ok(Math.abs(evaluate('=ECARTYPE.P(A1:A5)+VAR.P(A1:A5)', sample) - (Math.sqrt(2.16) + 2.16)) < 1e-12);
  assert.ok(Math.abs(evaluate('=MOYENNE(QUARTILE.INCLURE(A1:A5;1);QUARTILE.INCLURE(A1:A5;3))', sample) - 3) < 1e-12);
  assert.ok(Math.abs(evaluate('=RACINE(VAR.P(A1:A5))', sample) - Math.sqrt(2.16)) < 1e-12);
});

test('V22 : les cellules qui contiennent une formule V22 sont calculables', () => {
  const grid = [[1], [2], [2], [4], [5], ['=VAR.P(A1:A5)'], ['=ECARTYPE.P(A1:A5)*2']];
  assert.ok(Math.abs(evaluate('=A6+1', grid) - 3.16) < 1e-12);
  assert.ok(Math.abs(evaluate('=A7', grid) - 2 * Math.sqrt(2.16)) < 1e-12);
});

test('V22 : les formules héritées V13 à V21 restent opérationnelles', () => {
  assert.equal(evaluate('=SOMME(A1:A5)', sample), 14);
  assert.equal(evaluate('=RECHERCHEV("B";A1:B2;2;FAUX)', [['A', 10], ['B', 20]]), 20);
  assert.ok(Math.abs(evaluate('=VPM(0;10;1000)') + 100) < 1e-12);
  assert.equal(evaluate('=NOMPROPRE("jacopo os portal")'), 'Jacopo Os Portal');
});

test('V22 : erreurs de plages, références circulaires et cellules erronées propagées', () => {
  assert.equal(evaluate('=VAR.P(A1:GR10000)'), '#REF!');
  assert.equal(evaluate('=ECARTYPE.P(A1:A2)', [['#REF!'], [2]]), '#REF!');
  assert.equal(evaluate('=VAR.P(A1:A2)', [['=VAR.P(A1:A2)'], [2]]), '#CYCLE!');
});

test('V22 : les noms inconnus et expressions exécutables restent rejetés', () => {
  assert.equal(evaluate('=STATISTIQUE_INCONNUE(A1:A3)', sample), '#NOM?');
  assert.equal(evaluate('=globalThis.alert(1)', sample), '#NOM?');
});

test('Export XLSX : convertit les neuf nouveaux noms sans modifier les chaînes', () => {
  assert.equal(format('=ECARTYPE.P(A1:A5)+VAR.S(A1:A5)'), '=STDEV.P(A1:A5)+VAR.S(A1:A5)');
  assert.equal(format('=QUARTILE.INCLURE(A1:A5;3)+CENTILE.INCLURE(A1:A5;0.4)'), '=QUARTILE.INC(A1:A5,3)+PERCENTILE.INC(A1:A5,0.4)');
  assert.equal(format('=MODE.SIMPLE(A1:A5)+MOYENNE.GEOMETRIQUE(A1:A5)+MOYENNE.HARMONIQUE(A1:A5)'), '=MODE.SNGL(A1:A5)+GEOMEAN(A1:A5)+HARMEAN(A1:A5)');
  assert.equal(format('="VAR.P et ECARTYPE.P"&VAR.P(A1:A5)'), '="VAR.P et ECARTYPE.P"&VAR.P(A1:A5)');
});

test('Export XLSX : chaque nouvelle fonction du guide possède un équivalent', () => {
  const expected = {
    'ECARTYPE.P': 'STDEV.P', 'ECARTYPE.STANDARD': 'STDEV.S', 'VAR.P': 'VAR.P', 'VAR.S': 'VAR.S',
    'QUARTILE.INCLURE': 'QUARTILE.INC', 'CENTILE.INCLURE': 'PERCENTILE.INC', 'MODE.SIMPLE': 'MODE.SNGL',
    'MOYENNE.GEOMETRIQUE': 'GEOMEAN', 'MOYENNE.HARMONIQUE': 'HARMEAN'
  };
  for (const [name, excel] of Object.entries(expected)) assert.equal(format(`=${name}(A1:A5)`), `=${excel}(A1:A5)`);
});

test('Guide V22 : chaque exemple retourne un résultat sans erreur', () => {
  const grid = [[1], [2], [2], [4], [5]];
  for (const item of JACOPO_V22_FORMULA_GUIDE.slice(-9)) {
    const value = evaluate(item.example, grid);
    assert.ok(!(typeof value === 'string' && /^#(?:NOM|VALUE|VALEUR|NOMBRE|NUM|REF|DIV|FORMULE|CYCLE)/.test(value)), `${item.name}: ${value}`);
  }
});
