import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V23_VERSION,
  JACOPO_V23_CACHE,
  JACOPO_V23_FORMULA_GUIDE,
  V23_MAX_RANGE_CELLS,
  V23_MAX_ARGUMENTS,
  evaluateJacopoFormulaV23,
  jacopoFormulaToExcelV23
} from '../../studio/modules/v23-workspace.js';
import { evaluateJacopoFormulaV22, jacopoFormulaToExcelV22 } from '../../studio/modules/v22-workspace.js';
import { evaluateJacopoFormulaV21, jacopoFormulaToExcelV21 } from '../../studio/modules/v21-workspace.js';
import { evaluateJacopoFormulaV20, jacopoFormulaToExcelV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19, jacopoFormulaToExcelV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV23(
  formula,
  grid,
  evaluateJacopoFormulaV20,
  evaluateJacopoFormulaV19,
  evaluateJacopoFormulaV15
);
const format = formula => jacopoFormulaToExcelV23(
  formula,
  value => jacopoFormulaToExcelV22(
    value,
    source => jacopoFormulaToExcelV21(
      source,
      input => jacopoFormulaToExcelV20(input, inner => jacopoFormulaToExcelV19(inner, jacopoFormulaToExcelV15))
    )
  )
);
const sample = [[1, 2], [2, 3], [3, 5], [4, 4], [5, 6]];

test('V23 : version, cache, limites et catalogue hérités', () => {
  assert.equal(JACOPO_V23_VERSION, '23.0.0');
  assert.equal(JACOPO_V23_CACHE, 'jacopo-os-v23-shell');
  assert.equal(V23_MAX_RANGE_CELLS, 250000);
  assert.equal(V23_MAX_ARGUMENTS, 255);
  assert.equal(JACOPO_V23_FORMULA_GUIDE.length, 47);
  assert.deepEqual(JACOPO_V23_FORMULA_GUIDE.slice(-8).map(item => item.name), [
    'CORREL', 'PEARSON', 'PENTE', 'ORDONNEE.ORIGINE', 'RSQ', 'COVARIANCE.P', 'COVARIANCE.S', 'PREVISION.LINEAIRE'
  ]);
});

test('CORREL et PEARSON : coefficient linéaire connu', () => {
  assert.ok(Math.abs(evaluate('=CORREL(A1:A5;B1:B5)', sample) - 0.9) < 1e-12);
  assert.ok(Math.abs(evaluate('=PEARSON(A1:A5;B1:B5)', sample) - 0.9) < 1e-12);
  assert.ok(Math.abs(evaluate('=correl(A1:A5;B1:B5)', sample) - 0.9) < 1e-12);
});

test('PENTE : coefficient directeur de la régression', () => {
  assert.ok(Math.abs(evaluate('=PENTE(B1:B5;A1:A5)', sample) - 0.9) < 1e-12);
  assert.ok(Math.abs(evaluate('=SLOPE(B1:B5;A1:A5)', sample) - 0.9) < 1e-12);
});

test('ORDONNEE.ORIGINE : constante de la droite', () => {
  assert.ok(Math.abs(evaluate('=ORDONNEE.ORIGINE(B1:B5;A1:A5)', sample) - 1.3) < 1e-12);
  assert.ok(Math.abs(evaluate('=INTERCEPT(B1:B5;A1:A5)', sample) - 1.3) < 1e-12);
});

test('RSQ : coefficient de détermination', () => {
  assert.ok(Math.abs(evaluate('=RSQ(B1:B5;A1:A5)', sample) - 0.81) < 1e-12);
});

test('COVARIANCE.P et COVARIANCE.S : dénominateurs population et échantillon', () => {
  assert.ok(Math.abs(evaluate('=COVARIANCE.P(A1:A5;B1:B5)', sample) - 1.8) < 1e-12);
  assert.ok(Math.abs(evaluate('=COVARIANCE.S(A1:A5;B1:B5)', sample) - 2.25) < 1e-12);
  assert.equal(evaluate('=COVARIANCE.P(A1:A1;B1:B1)', [[3, 7]]), 0);
  assert.equal(evaluate('=COVARIANCE.S(A1:A1;B1:B1)', [[3, 7]]), '#DIV/0!');
});

test('PREVISION.LINEAIRE : prédit une valeur à partir de la droite', () => {
  assert.ok(Math.abs(evaluate('=PREVISION.LINEAIRE(6;B1:B5;A1:A5)', sample) - 6.7) < 1e-12);
  assert.ok(Math.abs(evaluate('=FORECAST.LINEAR(6;B1:B5;A1:A5)', sample) - 6.7) < 1e-12);
});

test('V23 : ignore les paires contenant du texte ou des cellules vides', () => {
  const grid = [[1, 2], ['texte', 4], [3, 'x'], [4, 5], [5, 6], ['', 8]];
  assert.ok(Math.abs(evaluate('=PENTE(B1:B6;A1:A6)', grid) - 1) < 1e-12);
  assert.ok(Math.abs(evaluate('=CORREL(A1:A6;B1:B6)', grid) - 1) < 1e-12);
});

test('V23 : les séries de tailles différentes renvoient #N/A', () => {
  assert.equal(evaluate('=CORREL(A1:A5;B1:B4)', sample), '#N/A');
  assert.equal(evaluate('=PENTE(A1:A5;B1:B4)', sample), '#N/A');
});

test('V23 : trop peu de paires et séries constantes sont contrôlées', () => {
  assert.equal(evaluate('=CORREL(A1:A1;B1:B1)', [[1, 2]]), '#DIV/0!');
  assert.equal(evaluate('=PENTE(A1:A3;B1:B3)', [[1, 2], [2, 2], [3, 2]]), '#DIV/0!');
  assert.equal(evaluate('=RSQ(A1:A3;B1:B3)', [[1, 2], [1, 3], [1, 4]]), '#DIV/0!');
  assert.equal(evaluate('=CORREL(A1:A3;B1:B3)', [[1, 2], [2, 3], [3, 4]]), 1);
});

test('V23 : covariance, corrélation et pente propagent les erreurs de cellules', () => {
  assert.equal(evaluate('=CORREL(A1:A2;B1:B2)', [['#REF!', 1], [2, 2]]), '#REF!');
  assert.equal(evaluate('=COVARIANCE.P(A1:A2;B1:B2)', [[1, '#DIV/0!'], [2, 2]]), '#DIV/0!');
});

test('V23 : accepte les références absolues et les plages sur plusieurs colonnes', () => {
  assert.ok(Math.abs(evaluate('=PENTE($B$1:$B$5;$A$1:$A$5)', sample) - 0.9) < 1e-12);
  const wide = [[1, 2, 4, 8], [3, 4, 12, 16]];
  assert.ok(Math.abs(evaluate('=PENTE(A1:B2;C1:D2)', wide) - 0.25) < 1e-12);
  assert.ok(Math.abs(evaluate('=CORREL(A1:B2;C1:D2)', wide) - 1) < 1e-12);
});

test('V23 : expressions imbriquées et fonctions héritées dans une même formule', () => {
  assert.ok(Math.abs(evaluate('=CORREL(A1:A5;B1:B5)+PENTE(B1:B5;A1:A5)', sample) - 1.8) < 1e-12);
  assert.ok(Math.abs(evaluate('=MOYENNE(CORREL(A1:A5;B1:B5);RSQ(B1:B5;A1:A5))', sample) - 0.855) < 1e-12);
  assert.equal(evaluate('=SOMME(A1:A5)+PENTE(B1:B5;A1:A5)', sample), 15.9);
});

test('V23 : les cellules contenant une formule de régression sont évaluables', () => {
  const grid = sample.map(row => [...row]);
  grid.push(['=PENTE(B1:B5;A1:A5)', '=CORREL(A1:A5;B1:B5)']);
  grid.push(['=A6+1', '=PREVISION.LINEAIRE(6;B1:B5;A1:A5)']);
  assert.ok(Math.abs(evaluate('=A6', grid) - 0.9) < 1e-12);
  assert.ok(Math.abs(evaluate('=B6', grid) - 0.9) < 1e-12);
  assert.ok(Math.abs(evaluate('=A7', grid) - 1.9) < 1e-12);
  assert.ok(Math.abs(evaluate('=B7', grid) - 6.7) < 1e-12);
});

test('V23 : les cellules calculées par V23 peuvent alimenter une autre plage', () => {
  const grid = [[1, 2], [2, 3], [3, 5], [4, 4], [5, 6], ['=PENTE(B1:B5;A1:A5)', '=CORREL(A1:A5;B1:B5)']];
  assert.ok(Math.abs(evaluate('=CORREL(A1:A6;B1:B6)', grid) - 0.919211383282711) < 1e-12);
});

test('V23 : références circulaires et plages invalides sont détectées', () => {
  assert.equal(evaluate('=PENTE(A1:A2;B1:B2)', [['=PENTE(A1:A2;B1:B2)', 1], [2, 2]]), '#CYCLE!');
  assert.equal(evaluate('=CORREL(A1:GR10000;B1:B2)', sample), '#REF!');
});

test('V23 : le code arbitraire et les fonctions inconnues restent rejetés', () => {
  assert.equal(evaluate('=FONCTION_INCONNUE(A1:A3;B1:B3)', sample), '#NOM?');
  assert.equal(evaluate('=globalThis.alert(1)', sample), '#NOM?');
});

test('Export XLSX : convertit les noms français en équivalents Excel', () => {
  assert.equal(format('=PENTE(B1:B5;A1:A5)'), '=SLOPE(B1:B5,A1:A5)');
  assert.equal(format('=ORDONNEE.ORIGINE(B1:B5;A1:A5)'), '=INTERCEPT(B1:B5,A1:A5)');
  assert.equal(format('=PREVISION.LINEAIRE(6;B1:B5;A1:A5)'), '=FORECAST.LINEAR(6,B1:B5,A1:A5)');
  assert.equal(format('=PEARSON(A1:A5;B1:B5)+CORREL(A1:A5;B1:B5)'), '=PEARSON(A1:A5,B1:B5)+CORREL(A1:A5,B1:B5)');
});

test('Export XLSX : les textes contenant des noms de fonctions ne sont pas modifiés', () => {
  assert.equal(format('="PENTE et PREVISION.LINEAIRE"&PENTE(B1:B5;A1:A5)'), '="PENTE et PREVISION.LINEAIRE"&SLOPE(B1:B5,A1:A5)');
});

test('Export XLSX : toutes les formules V23 du guide ont un nom exportable', () => {
  const expected = {
    CORREL: 'CORREL', PEARSON: 'PEARSON', PENTE: 'SLOPE', 'ORDONNEE.ORIGINE': 'INTERCEPT',
    RSQ: 'RSQ', 'COVARIANCE.P': 'COVARIANCE.P', 'COVARIANCE.S': 'COVARIANCE.S', 'PREVISION.LINEAIRE': 'FORECAST.LINEAR'
  };
  for (const [name, excel] of Object.entries(expected)) {
    const item = JACOPO_V23_FORMULA_GUIDE.find(entry => entry.name === name);
    assert.ok(item, `Guide manquant : ${name}`);
    assert.equal(item.excel, excel);
    assert.equal(format(`=${name}(A1:A5;B1:B5)`), `=${excel}(A1:A5,B1:B5)`);
  }
});

test('Guide V23 : chaque exemple de régression se calcule sans erreur', () => {
  for (const item of JACOPO_V23_FORMULA_GUIDE.slice(-8)) {
    const value = evaluate(item.example, sample);
    assert.ok(typeof value === 'number' && Number.isFinite(value), `${item.name}: ${value}`);
  }
});

test('V23 : conserve les fonctions historiques V13 à V22', () => {
  assert.equal(evaluate('=SOMME(A1:A5)', [[1], [2], [3], [4], [5]]), 15);
  assert.equal(evaluate('=RECHERCHEV("B";A1:B2;2;FAUX)', [['A', 10], ['B', 20]]), 20);
  assert.ok(Math.abs(evaluate('=VAN(0.1;100;200;300)') - 481.5927873771236) < 1e-8);
  assert.ok(Math.abs(evaluate('=VAR.P(A1:A5)', [[1], [2], [2], [4], [5]]) - 2.16) < 1e-12);
});
