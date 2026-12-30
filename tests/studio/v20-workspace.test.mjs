import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V20_VERSION,
  JACOPO_V20_CACHE,
  JACOPO_V20_FORMULA_GUIDE,
  V20_MAX_RANGE_CELLS,
  evaluateJacopoFormulaV20,
  jacopoFormulaToExcelV20
} from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19, jacopoFormulaToExcelV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) =>
  evaluateJacopoFormulaV20(formula, grid, evaluateJacopoFormulaV19, evaluateJacopoFormulaV15);

test('V20 : version et cache dédiés', () => {
  assert.equal(JACOPO_V20_VERSION, '20.0.0');
  assert.equal(JACOPO_V20_CACHE, 'jacopo-os-v20-shell');
});

test('V20 : guide de formules documente les fonctions ajoutées', () => {
  assert.equal(JACOPO_V20_FORMULA_GUIDE.length, 23);
  assert.ok(JACOPO_V20_FORMULA_GUIDE.some(item => item.name === 'NOMPROPRE'));
  assert.ok(JACOPO_V20_FORMULA_GUIDE.some(item => item.name === 'ATAN2'));
  assert.equal(V20_MAX_RANGE_CELLS, 250000);
});

test('NOMPROPRE : met en forme les mots accentués et composés', () => {
  assert.equal(evaluate('=NOMPROPRE("jacopo os portal")'), 'Jacopo Os Portal');
  assert.equal(evaluate('=NOMPROPRE("éCOLE-du-numérique")'), 'École-Du-Numérique');
});

test('EXACT : comparaison sensible à la casse', () => {
  assert.equal(evaluate('=EXACT("Jacopo";"Jacopo")'), true);
  assert.equal(evaluate('=EXACT("Jacopo";"jacopo")'), false);
});

test('REMPLACER : remplace une sous-chaîne à partir d’une position', () => {
  assert.equal(evaluate('=REMPLACER("ABCD";2;2;"xy")'), 'AxyD');
  assert.equal(evaluate('=REMPLACER("ABCD";2;0;"-")'), 'A-BCD');
  assert.equal(evaluate('=REMPLACER("ABCD";0;1;"x")'), '#VALUE!');
});

test('REPETER : borne la longueur du résultat', () => {
  assert.equal(evaluate('=REPETER("ab";3)'), 'ababab');
  assert.equal(evaluate('=REPETER("x";-1)'), '#VALUE!');
  assert.equal(evaluate('=REPETER("x";32768)'), '#VALUE!');
});

test('EPURAGE, CAR et CODE : nettoient et convertissent les caractères', () => {
  assert.equal(evaluate('=EPURAGE("A\u0001B\u007fC")'), 'ABC');
  assert.equal(evaluate('=CAR(65)'), 'A');
  assert.equal(evaluate('=CAR(128)'), '€');
  assert.equal(evaluate('=CODE("€")'), 128);
  assert.equal(evaluate('=CODE("ABC")'), 65);
  assert.equal(evaluate('=CAR(0)'), '#VALUE!');
});

test('fonctions numériques : SIGNE et TRONQUE', () => {
  assert.equal(evaluate('=SIGNE(-12)'), -1);
  assert.equal(evaluate('=SIGNE(0)'), 0);
  assert.equal(evaluate('=TRONQUE(12.987;2)'), 12.98);
  assert.equal(evaluate('=TRONQUE(-12.987;2)'), -12.98);
  assert.equal(evaluate('=TRONQUE(12.5;13)'), '#VALUE!');
});

test('FACT et COMBIN : calculs entiers bornés', () => {
  assert.equal(evaluate('=FACT(5)'), 120);
  assert.equal(evaluate('=FACT(0)'), 1);
  assert.equal(evaluate('=COMBIN(5;2)'), 10);
  assert.equal(evaluate('=COMBIN(5;6)'), '#NOMBRE!');
  assert.equal(evaluate('=FACT(171)'), '#NOMBRE!');
});

test('PGCD et PPCM : plusieurs arguments et valeurs négatives', () => {
  assert.equal(evaluate('=PGCD(24;18;6)'), 6);
  assert.equal(evaluate('=PPCM(4;6;8)'), 24);
  assert.equal(evaluate('=PPCM(0;8)'), 0);
  assert.equal(evaluate('=PGCD(2.5;5)'), '#NOMBRE!');
});

test('trigonométrie : degrés, radians et fonctions directes', () => {
  assert.ok(Math.abs(evaluate('=DEGRES(PI())') - 180) < 1e-10);
  assert.ok(Math.abs(evaluate('=SIN(RADIANS(30))') - 0.5) < 1e-10);
  assert.ok(Math.abs(evaluate('=COS(0)') - 1) < 1e-10);
  assert.ok(Math.abs(evaluate('=TAN(RADIANS(45))') - 1) < 1e-10);
  assert.ok(Math.abs(evaluate('=DEGRES(ASIN(1))') - 90) < 1e-10);
  assert.equal(evaluate('=ACOS(2)'), '#NOMBRE!');
});

test('ATAN2 et LOG10 : valident les arguments', () => {
  assert.ok(Math.abs(evaluate('=DEGRES(ATAN2(1;1))') - 45) < 1e-10);
  assert.equal(evaluate('=ATAN2(0;0)'), '#DIV/0!');
  assert.equal(evaluate('=LOG10(1000)'), 3);
  assert.equal(evaluate('=LOG10(0)'), '#NOMBRE!');
});

test('V20 : peut lire une valeur simple et une formule V20 référencée', () => {
  const grid = [['=NOMPROPRE("jacopo os")', '=REPETER("A";3)'], ['=EXACT(A1;"Jacopo Os")', '=SIGNE(-5)']];
  assert.equal(evaluate('=NOMPROPRE(A1)', grid), 'Jacopo Os');
  assert.equal(evaluate('=EXACT(A1;"Jacopo Os")', grid), true);
  assert.equal(evaluate('=REPETER(B1;2)', grid), 'AAAAAA');
});

test('V20 : erreurs et cycles ne sont pas masqués par les fonctions texte', () => {
  const grid = [['=NOMPROPRE(A1)']];
  assert.equal(evaluate('=NOMPROPRE(A1)', grid), '#CYCLE!');
  assert.equal(evaluate('=NOMPROPRE(INDEX(A1:A1;2))', [['x']]), '#REF!');
});

test('V20 : les formules historiques V19/V15 restent disponibles', () => {
  const grid = [['A', 10], ['B', 20]];
  assert.equal(evaluate('=RECHERCHEV("B";A1:B2;2;FAUX)', grid), 20);
  assert.equal(evaluate('=SOMME(A1:B2)', [[1, 2], [3, 4]]), 10);
});

test('V20 : noms inconnus et expressions arbitraires restent rejetés', () => {
  assert.equal(evaluate('=FONCTION_INCONNUE(1)'), '#NOM?');
  assert.equal(evaluate('=globalThis.alert(1)'), '#NOM?');
});

test('export Excel : convertit les nouveaux noms français sans toucher les chaînes', () => {
  const source = '=NOMPROPRE("NOMPROPRE")+REMPLACER("A";1;1;"B")+PGCD(8;12)+DEGRES(PI())';
  const base = formula => jacopoFormulaToExcelV19(formula, jacopoFormulaToExcelV15);
  assert.equal(jacopoFormulaToExcelV20(source, base), '=PROPER("NOMPROPRE")+REPLACE("A",1,1,"B")+GCD(8,12)+DEGREES(PI())');
});

test('export Excel : les formules V19 et les chaînes simples sont conservées', () => {
  const base = formula => jacopoFormulaToExcelV19(formula, jacopoFormulaToExcelV15);
  assert.equal(jacopoFormulaToExcelV20('=RECHERCHEV("A";A1:B2;2;FAUX)+NOMPROPRE(C1)', base), '=VLOOKUP("A",A1:B2,2,FALSE)+PROPER(C1)');
  assert.equal(jacopoFormulaToExcelV20('valeur', base), 'valeur');
});

test('export Excel : les 23 fonctions du guide ont un nom de fonction exportable', () => {
  const base = formula => jacopoFormulaToExcelV19(formula, jacopoFormulaToExcelV15);
  for (const item of JACOPO_V20_FORMULA_GUIDE) {
    const actual = jacopoFormulaToExcelV20(`=${item.name}(1)`, base);
    assert.equal(actual, `=${item.excel}(1)`, item.name);
  }
});

test('guide V20 : chaque exemple du catalogue produit une valeur sans erreur', () => {
  for (const item of JACOPO_V20_FORMULA_GUIDE) {
    const value = evaluate(item.example);
    assert.ok(!(typeof value === 'string' && /^#(?:NOM|VALUE|VALEUR|NOMBRE|REF|DIV|FORMULE|CYCLE)/.test(value)), `${item.name}: ${value}`);
  }
});
