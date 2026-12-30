import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V33_VERSION,
  JACOPO_V33_CACHE,
  JACOPO_V33_FORMULA_GUIDE,
  V33_MAX_RANGE_CELLS,
  V33_MAX_FORMULA_DEPTH,
  evaluateJacopoFormulaV33,
  jacopoFormulaToExcelV33
} from '../../studio/modules/v33-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV33(formula, grid);

test('V33 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V33_VERSION, '33.0.0');
  assert.equal(JACOPO_V33_CACHE, 'jacopo-os-v33-shell');
  assert.equal(V33_MAX_RANGE_CELLS, 250000);
  assert.equal(V33_MAX_FORMULA_DEPTH, 64);
  for (const name of ['TEMPS', 'HEURE', 'MINUTE', 'SECONDE', 'JOURS', 'NO.SEMAINE.ISO', 'DATEVAL', 'TEMPSVAL']) {
    assert.ok(JACOPO_V33_FORMULA_GUIDE.some(item => item.name === name), `fonction absente du guide : ${name}`);
  }
  assert.ok(JACOPO_V33_FORMULA_GUIDE.some(item => item.name === 'SI.CONDITIONS'));
});

test('TEMPS construit une fraction de journée et normalise les dépassements', () => {
  assert.equal(evaluate('=TEMPS(14;30;45)'), 0.6046875);
  assert.equal(evaluate('=TIME(14;30;45)'), 0.6046875);
  assert.equal(evaluate('=TEMPS(24;0;0)'), 0);
  assert.equal(evaluate('=TEMPS(0;90;0)'), 1 / 16);
  assert.equal(evaluate('=TEMPS(1;2;3;4)'), '#VALUE!');
  assert.equal(evaluate('=TEMPS(-1;0;0)'), '#NUM!');
});

test('HEURE, MINUTE et SECONDE extraient les composantes d’une heure', () => {
  assert.equal(evaluate('=HEURE(TEMPS(14;30;45))'), 14);
  assert.equal(evaluate('=MINUTE(TEMPS(14;30;45))'), 30);
  assert.equal(evaluate('=SECONDE(TEMPS(14;30;45))'), 45);
  assert.equal(evaluate('=HOUR(0.5)'), 12);
  assert.equal(evaluate('=MINUTE(0.5)'), 0);
  assert.equal(evaluate('=SECOND(0.5)'), 0);
  assert.equal(evaluate('=HEURE(-1)'), '#NUM!');
});

test('JOURS calcule un écart de jours calendaires sans la partie horaire', () => {
  assert.equal(evaluate('=JOURS(DATE(2025;1;10);DATE(2025;1;1))'), 9);
  assert.equal(evaluate('=DAYS(DATE(2025;1;1);DATE(2025;1;10))'), -9);
  assert.equal(evaluate('=JOURS(TEMPS(20;0;0)+DATE(2025;1;2);TEMPS(3;0;0)+DATE(2025;1;1))'), 1);
  assert.equal(evaluate('=JOURS("x";1)'), '#VALUE!');
});

test('NO.SEMAINE.ISO respecte les passages d’année ISO 8601', () => {
  assert.equal(evaluate('=NO.SEMAINE.ISO(DATE(2021;1;1))'), 53);
  assert.equal(evaluate('=NO.SEMAINE.ISO(DATE(2021;1;4))'), 1);
  assert.equal(evaluate('=ISOWEEKNUM(DATE(2025;1;1))'), 1);
  assert.equal(evaluate('=NO.SEMAINE.ISO(1/0)'), '#DIV/0!');
});

test('DATEVAL accepte les formats ISO et français avec validation calendaire', () => {
  assert.equal(evaluate('=DATEVAL("2025-12-31")'), evaluate('=DATE(2025;12;31)'));
  assert.equal(evaluate('=DATEVAL("31/12/2025")'), evaluate('=DATE(2025;12;31)'));
  assert.equal(evaluate('=DATEVAL("31/02/2025")'), '#VALUE!');
  assert.equal(evaluate('=DATEVAL("texte")'), '#VALUE!');
});

test('TEMPSVAL comprend le format 24 heures et les suffixes AM/PM', () => {
  assert.equal(evaluate('=TEMPSVAL("14:30:45")'), 0.6046875);
  assert.equal(evaluate('=TEMPSVAL("2:30:45 PM")'), 0.6046875);
  assert.equal(evaluate('=TEMPSVAL("12:00 AM")'), 0);
  assert.equal(evaluate('=TIMEVALUE("12:00 PM")'), 0.5);
  assert.equal(evaluate('=TEMPSVAL("25:00")'), '#VALUE!');
  assert.equal(evaluate('=TEMPSVAL("14:90")'), '#VALUE!');
});

test('Les fonctions V33 se combinent avec le moteur historique et les références', () => {
  const grid = [['=TEMPS(8;15;0)', '=HEURE(A1)', '=JOURS(DATE(2025;1;10);DATE(2025;1;1))']];
  assert.equal(evaluate('=B1', grid), 8);
  assert.equal(evaluate('=C1+1', grid), 10);
  assert.equal(evaluate('=SI(B1=8;TEMPSVAL("08:00");1/0)', grid), 1 / 3);
  assert.equal(evaluate('=CONCAT("Semaine ";NO.SEMAINE.ISO(DATE(2025;1;1)))'), 'Semaine 1');
});

test('La conversion XLSX traduit les alias sans toucher aux chaînes littérales', () => {
  assert.equal(jacopoFormulaToExcelV33('=TEMPS(14;30;0)'), '=TIME(14,30,0)');
  assert.equal(jacopoFormulaToExcelV33('=JOURS(DATE(2025;1;10);DATE(2025;1;1))'), '=DAYS(DATE(2025,1,10),DATE(2025,1,1))');
  assert.equal(jacopoFormulaToExcelV33('=NO.SEMAINE.ISO(A1)'), '=ISOWEEKNUM(A1)');
  assert.equal(jacopoFormulaToExcelV33('=DATEVAL("TEMPS(14;30;0)")'), '=DATEVALUE("TEMPS(14;30;0)")');
  assert.equal(jacopoFormulaToExcelV33('=SI.CONDITIONS(A1>0;TEMPS(1;0;0);VRAI;0)'), '=IFS(A1>0,TIME(1,0,0),TRUE,0)');
});
