import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V21_VERSION,
  JACOPO_V21_CACHE,
  JACOPO_V21_FORMULA_GUIDE,
  V21_MAX_RANGE_CELLS,
  V21_MAX_CASHFLOWS,
  evaluateJacopoFormulaV21,
  jacopoFormulaToExcelV21
} from '../../studio/modules/v21-workspace.js';
import { evaluateJacopoFormulaV20, jacopoFormulaToExcelV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19, jacopoFormulaToExcelV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV21(
  formula,
  grid,
  evaluateJacopoFormulaV20,
  evaluateJacopoFormulaV19,
  evaluateJacopoFormulaV15
);
const format = formula => jacopoFormulaToExcelV21(
  formula,
  source => jacopoFormulaToExcelV20(source, value => jacopoFormulaToExcelV19(value, jacopoFormulaToExcelV15))
);

 test('V21 : version, cache et limites cohérents', () => {
  assert.equal(JACOPO_V21_VERSION, '21.0.0');
  assert.equal(JACOPO_V21_CACHE, 'jacopo-os-v21-shell');
  assert.equal(V21_MAX_RANGE_CELLS, 250000);
  assert.equal(V21_MAX_CASHFLOWS, 10000);
});

test('V21 : le guide conserve V20 et ajoute les sept fonctions financières', () => {
  assert.equal(JACOPO_V21_FORMULA_GUIDE.length, 30);
  for (const name of ['VPM', 'VA', 'VC', 'NPM', 'TAUX', 'VAN', 'TRI']) {
    assert.ok(JACOPO_V21_FORMULA_GUIDE.some(item => item.name === name), name);
  }
});

test('VPM : paiement périodique à taux nul et positif', () => {
  assert.equal(evaluate('=VPM(0;10;1000)'), -100);
  assert.ok(Math.abs(evaluate('=VPM(0.05/12;36;10000)') + 299.7089710467) < 1e-8);
  assert.equal(evaluate('=VPM(0;10;1000;0;2)'), '#NOMBRE!');
  assert.equal(evaluate('=VPM(-1;10;1000)'), '#NOMBRE!');
});

test('VA : valeur actuelle avec et sans intérêts', () => {
  assert.equal(evaluate('=VA(0;10;-100)'), 1000);
  assert.ok(Math.abs(evaluate('=VA(0.1;10;-100)') - 614.4567105705) < 1e-8);
  assert.ok(Math.abs(evaluate('=VA(0.1;10;-100;0;1)') - 675.9023816275) < 1e-8);
});

test('VC : valeur future et paiement en début de période', () => {
  assert.equal(evaluate('=VC(0;10;-100;1000)'), -0);
  assert.ok(Math.abs(evaluate('=VC(0.1;10;-100;0)') - 1593.7424601) < 1e-6);
  assert.ok(evaluate('=VC(0.1;10;-100;0;1)') > evaluate('=VC(0.1;10;-100;0;0)'));
});

test('NPM : nombre de périodes et garde-fous', () => {
  assert.equal(evaluate('=NPM(0;-100;500)'), 5);
  assert.ok(Math.abs(evaluate('=NPM(0.1;-100;500)') - 7.274) < 0.01);
  assert.equal(evaluate('=NPM(0;0;500)'), '#NOMBRE!');
});

test('TAUX : résolution numérique avec taux connu', () => {
  assert.ok(Math.abs(evaluate('=TAUX(12;-100;1000)') - 0.0292285407692) < 1e-10);
  assert.ok(Math.abs(evaluate('=TAUX(12;-100;1000;0;0;0.05)') - 0.0292285407692) < 1e-9);
  assert.equal(evaluate('=TAUX(12;0;1000)'), '#NOMBRE!');
  assert.ok(Math.abs(evaluate('=TAUX(12;0;1000;-2000)') - (2 ** (1 / 12) - 1)) < 1e-10);
});

test('VAN : actualise des flux successifs comme Excel', () => {
  assert.ok(Math.abs(evaluate('=VAN(0.1;100;200;300)') - 481.5927873779) < 1e-9);
  assert.equal(evaluate('=VAN(0;100;200;300)'), 600);
  assert.equal(evaluate('=VAN(-1;100)'), '#NOMBRE!');
});

test('VAN et TRI : acceptent les plages de cellules, y compris les formules', () => {
  const grid = [[-1000], [300], ['=150+270'], [680]];
  assert.equal(evaluate('=VAN(0.1;A1:A4)', grid), evaluate('=VAN(0.1;-1000;300;420;680)'));
  assert.ok(Math.abs(evaluate('=TRI(A1:A4;0.1)', grid) - 0.1634056006889894) < 1e-10);
  assert.ok(Math.abs(evaluate('=TRI(A4:A1;0.1)', grid) - 0.1634056006889894) < 1e-10);
});

test('TRI : exige une plage avec flux positifs et négatifs', () => {
  assert.equal(evaluate('=TRI(A1:A3)', [[100], [200], [300]]), '#NOMBRE!');
  assert.equal(evaluate('=TRI(A1:A1)', [[-100]]), '#NOMBRE!');
  assert.equal(evaluate('=TRI(A1:A3)', [[-100], ['texte'], [200]]), '#VALUE!');
});

test('V21 : propage les erreurs, détecte les cycles et limite les plages', () => {
  assert.equal(evaluate('=VAN(0.1;A1:A2)', [['=VAN(0.1;A1:A2)'], [100]]), '#CYCLE!');
  assert.equal(evaluate('=VAN(0.1;A1:A2)', [['=#REF!'], [100]]), '#REF!');
  assert.equal(evaluate('=VAN(0.1;A1:GR10000)'), '#REF!');
});

test('V21 : accepte les références absolues et les fonctions financières imbriquées', () => {
  const grid = [[1000, -100, '=VPM(0;10;A1)']];
  assert.equal(evaluate('=VA(0;10;B1)', grid), 1000);
  assert.equal(evaluate('=VAN(0;A1:C1)', grid), 800);
  assert.equal(evaluate('=VPM(0;10;$A$1)', grid), -100);
  assert.equal(evaluate('=VC(0;10;VPM(0;10;1000);1000)'), -0);
});

test('V21 : fonctions financières dans des expressions et cellules référencées', () => {
  const grid = [['=VPM(0;10;1000)']];
  assert.equal(evaluate('=VPM(0;10;1000)+5'), -95);
  assert.equal(evaluate('=SOMME(VPM(0;10;1000);VA(0;10;-100))'), 900);
  assert.equal(evaluate('=A1*2', grid), -200);
  assert.equal(evaluate('=SOMME(A1;5)', grid), -95);
  assert.equal(evaluate('=A1+1', grid), -99);
});

test('V21 : délègue correctement les fonctions historiques V13 à V20', () => {
  assert.equal(evaluate('=NOMPROPRE("jacopo os")'), 'Jacopo Os');
  assert.equal(evaluate('=RECHERCHEV("B";A1:B2;2;FAUX)', [['A', 10], ['B', 20]]), 20);
  assert.equal(evaluate('=SOMME(A1:B2)', [[1, 2], [3, 4]]), 10);
  assert.equal(evaluate('=SIN(RADIANS(30))'), 0.49999999999999994);
});

test('V21 : rejette les formules inconnues et les expressions exécutables', () => {
  assert.equal(evaluate('=FONCTION_INCONNUE(1)'), '#NOM?');
  assert.equal(evaluate('=globalThis.alert(1)'), '#NOM?');
});

test('Export XLSX : convertit les fonctions financières françaises et respecte les chaînes', () => {
  assert.equal(format('=VPM(0.1;12;1000)+VA(0.1;12;-100)'), '=PMT(0.1,12,1000)+PV(0.1,12,-100)');
  assert.equal(format('=VAN(0.1;A1:A5)+TRI(B1:B5;0.1)'), '=NPV(0.1,A1:A5)+IRR(B1:B5,0.1)');
  assert.equal(format('=TAUX(12;-100;1000)+NPM(0.1;-100;500)+VC(0.1;12;-100)'), '=RATE(12,-100,1000)+NPER(0.1,-100,500)+FV(0.1,12,-100)');
  assert.equal(format('="VPM et VAN"&VPM(0;10;1000)'), '="VPM et VAN"&PMT(0,10,1000)');
});

test('Export XLSX : toutes les entrées du guide possèdent une conversion', () => {
  const expected = { VPM: 'PMT', VA: 'PV', VC: 'FV', NPM: 'NPER', TAUX: 'RATE', VAN: 'NPV', TRI: 'IRR' };
  for (const [name, excel] of Object.entries(expected)) assert.equal(format(`=${name}(1;2;3)`), `=${excel}(1,2,3)`);
});

test('Guide V21 : les exemples évaluables ne produisent pas d’erreur', () => {
  const grid = [[-1000], [300], [420], [680]];
  for (const item of JACOPO_V21_FORMULA_GUIDE) {
    const value = evaluate(item.example, grid);
    assert.ok(!(typeof value === 'string' && /^#(?:NOM|VALUE|VALEUR|NOMBRE|REF|DIV|FORMULE|CYCLE)/.test(value)), `${item.name}: ${value}`);
  }
});
