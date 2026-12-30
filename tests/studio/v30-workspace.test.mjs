import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V30_VERSION,
  JACOPO_V30_CACHE,
  JACOPO_V30_FORMULA_GUIDE,
  V30_MAX_RANGE_CELLS,
  V30_MAX_DATE_SERIAL,
  evaluateJacopoFormulaV30,
  formatJacopoDateSerialV30,
  jacopoFormulaToExcelV30
} from '../../studio/modules/v30-workspace.js';
import { evaluateJacopoFormulaV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV30(
  formula, grid, evaluateJacopoFormulaV20, evaluateJacopoFormulaV19, evaluateJacopoFormulaV15
);
const serial = (year, month, day) => (Date.UTC(year, month - 1, day) - Date.UTC(1899, 11, 30)) / 86400000;

test('V30 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V30_VERSION, '30.0.0');
  assert.equal(JACOPO_V30_CACHE, 'jacopo-os-v30-shell');
  assert.equal(V30_MAX_RANGE_CELLS, 250000);
  assert.equal(V30_MAX_DATE_SERIAL, 2958465);
  assert.equal(JACOPO_V30_FORMULA_GUIDE.length, 72);
  assert.deepEqual(JACOPO_V30_FORMULA_GUIDE.slice(-4).map(item => item.name), ['FIN.MOIS', 'MOIS.DECALER', 'NB.JOURS.OUVRES', 'JOUR.OUVRE']);
});

test('FIN.MOIS : dernier jour du mois cible', () => {
  assert.equal(evaluate('=FIN.MOIS(DATE(2025;1;15);1)'), serial(2025,2,28));
  assert.equal(evaluate('=FIN.MOIS(DATE(2024;1;15);1)'), serial(2024,2,29));
  assert.equal(evaluate('=FIN.MOIS(DATE(2025;1;31);0)'), serial(2025,1,31));
});

test('FIN.MOIS : décalages négatifs et positifs', () => {
  assert.equal(evaluate('=FIN.MOIS(DATE(2025;3;31);-1)'), serial(2025,2,28));
  assert.equal(evaluate('=FIN.MOIS(DATE(2025;1;31);2)'), serial(2025,3,31));
});

test('MOIS.DECALER : conserve le jour lorsque possible', () => {
  assert.equal(evaluate('=MOIS.DECALER(DATE(2025;1;15);2)'), serial(2025,3,15));
  assert.equal(evaluate('=MOIS.DECALER(DATE(2025;1;31);1)'), serial(2025,2,28));
  assert.equal(evaluate('=MOIS.DECALER(DATE(2024;1;31);1)'), serial(2024,2,29));
});

test('MOIS.DECALER : gère les décalages négatifs et les années', () => {
  assert.equal(evaluate('=MOIS.DECALER(DATE(2025;1;31);-1)'), serial(2024,12,31));
  assert.equal(evaluate('=MOIS.DECALER(DATE(2025;12;31);1)'), serial(2026,1,31));
});

test('NB.JOURS.OUVRES : compte du lundi au vendredi de façon inclusive', () => {
  assert.equal(evaluate('=NB.JOURS.OUVRES(DATE(2024;1;1);DATE(2024;1;7))'), 5);
  assert.equal(evaluate('=NB.JOURS.OUVRES(DATE(2024;1;6);DATE(2024;1;7))'), 0);
});

test('NB.JOURS.OUVRES : exclut les jours fériés d’une plage', () => {
  const holidays = [[serial(2024,1,1)],[serial(2024,1,2)]];
  assert.equal(evaluate('=NB.JOURS.OUVRES(DATE(2024;1;1);DATE(2024;1;5);A1:A2)', holidays), 3);
});

test('NB.JOURS.OUVRES : plages et cellules calculées', () => {
  const grid = [['=DATE(2024;1;1)'], ['=DATE(2024;1;5)']];
  assert.equal(evaluate('=NB.JOURS.OUVRES(A1;A2)', grid), 5);
});

test('NB.JOURS.OUVRES : intervalle inversé renvoie un résultat négatif', () => {
  assert.equal(evaluate('=NB.JOURS.OUVRES(DATE(2024;1;5);DATE(2024;1;1))'), -5);
});

test('JOUR.OUVRE : saute les week-ends', () => {
  assert.equal(evaluate('=JOUR.OUVRE(DATE(2024;1;5);1)'), serial(2024,1,8));
  assert.equal(evaluate('=JOUR.OUVRE(DATE(2024;1;5);-1)'), serial(2024,1,4));
});

test('JOUR.OUVRE : saute les jours fériés', () => {
  const holidays = [[serial(2024,1,8)]];
  assert.equal(evaluate('=JOUR.OUVRE(DATE(2024;1;5);1;A1:A1)', holidays), serial(2024,1,9));
});

test('JOUR.OUVRE : zéro jour ne décale pas la date de départ', () => {
  assert.equal(evaluate('=JOUR.OUVRE(DATE(2024;1;6);0)'), serial(2024,1,6));
});

test('Les fonctions V30 acceptent les noms anglais', () => {
  assert.equal(evaluate('=EOMONTH(DATE(2025;1;1);1)'), serial(2025,2,28));
  assert.equal(evaluate('=EDATE(DATE(2025;1;31);1)'), serial(2025,2,28));
  assert.equal(evaluate('=NETWORKDAYS(DATE(2024;1;1);DATE(2024;1;7))'), 5);
  assert.equal(evaluate('=WORKDAY(DATE(2024;1;5);1)'), serial(2024,1,8));
});

test('Les nouvelles fonctions peuvent être imbriquées', () => {
  assert.equal(evaluate('=FIN.MOIS(MOIS.DECALER(DATE(2025;1;31);1);0)'), serial(2025,2,28));
});

test('Les fonctions V30 peuvent être combinées à des fonctions héritées', () => {
  assert.equal(evaluate('=SOMME(FIN.MOIS(DATE(2025;1;1);1);FIN.MOIS(DATE(2025;2;1);1))'), serial(2025,2,28) + serial(2025,3,31));
  assert.equal(evaluate('=NBVAL(JOUR.OUVRE(DATE(2024;1;5);1))'), 1);
});

test('Les formules V30 peuvent lire des cellules calculées par V29', () => {
  const grid = [['=CONCAT("1";"")'], ['=DATE(2024;1;5)']];
  assert.equal(evaluate('=JOUR.OUVRE(A2;1)', grid), serial(2024,1,8));
});

test('Les fonctions historiques peuvent lire une cellule V30 calculée', () => {
  const grid = [['=FIN.MOIS(DATE(2024;1;1);0)']];
  assert.equal(evaluate('=NBVAL(A1)', grid), 1);
});

test('Les références absolues sont acceptées', () => {
  assert.equal(evaluate('=FIN.MOIS($A$1;1)', [[serial(2025,1,1)]]), serial(2025,2,28));
});

test('Les erreurs de calcul sont propagées', () => {
  assert.equal(evaluate('=FIN.MOIS(1/0;1)'), '#DIV/0!');
  assert.equal(evaluate('=JOUR.OUVRE(DATE(2024;1;1);1;A1:A1)', [['#REF!']]), '#REF!');
});

test('Les dates invalides et décalages hors limite sont refusés', () => {
  assert.equal(evaluate('=FIN.MOIS(-1;1)'), '#VALUE!');
  assert.equal(evaluate('=MOIS.DECALER(DATE(9999;12;1);1)'), '#NOMBRE!');
});

test('Le nombre d’arguments est validé', () => {
  assert.equal(evaluate('=FIN.MOIS(DATE(2024;1;1))'), '#VALUE!');
  assert.equal(evaluate('=NB.JOURS.OUVRES(DATE(2024;1;1);DATE(2024;1;2);A1;B1)'), '#VALUE!');
});

test('JOUR.OUVRE rejette les décalages excessifs', () => {
  assert.equal(evaluate('=JOUR.OUVRE(DATE(2024;1;1);1000001)'), '#NOMBRE!');
});

test('Les cycles sont détectés', () => {
  const grid = [['=JOUR.OUVRE(A1;1)']];
  assert.equal(evaluate('=JOUR.OUVRE(A1;1)', grid), '#CYCLE!');
});

test('Les limites de plage sont respectées', () => {
  assert.equal(evaluate('=NB.JOURS.OUVRES(A1:GR10000;B1)'), '#NOMBRE!');
  assert.equal(evaluate('=JOUR.OUVRE(A0;1)'), '#REF!');
});

test('Le convertisseur traduit les fonctions V30 sans modifier les chaînes', () => {
  assert.equal(
    jacopoFormulaToExcelV30('=FIN.MOIS(DATE(2025;1;1);1)+MOIS.DECALER(A1;2)+NB.JOURS.OUVRES(A1;B1;C1:C2)+JOUR.OUVRE(D1;5)'),
    '=EOMONTH(DATE(2025,1,1),1)+EDATE(A1,2)+NETWORKDAYS(A1,B1,C1:C2)+WORKDAY(D1,5)'
  );
  assert.equal(
    jacopoFormulaToExcelV30('=CONCAT("FIN.MOIS";A1)'),
    '=CONCAT("FIN.MOIS",A1)'
  );
});

test('Le convertisseur conserve les fonctions historiques V28/V29', () => {
  assert.equal(jacopoFormulaToExcelV30('=RECHERCHEX(A1;B1:B4;C1:C4)'), '=XLOOKUP(A1,B1:B4,C1:C4)');
  assert.equal(jacopoFormulaToExcelV30('=TEXTEAVANT(A1;"-")'), '=TEXTBEFORE(A1,"-")');
});

test('Le catalogue contient les nouvelles fonctions et les fonctions précédentes', () => {
  const names = new Set(JACOPO_V30_FORMULA_GUIDE.map(item => item.name));
  for (const name of ['FIN.MOIS','MOIS.DECALER','NB.JOURS.OUVRES','JOUR.OUVRE','RECHERCHEX','TEXTEAVANT','NB.SI.ENS']) assert.ok(names.has(name), name);
});

test('Les cellules simples et les textes hors formule sont conservés', () => {
  assert.equal(evaluate('Texte normal'), 'Texte normal');
  assert.equal(evaluate('=FIN.MOIS(A1;1)', [['pas une date']]), '#VALUE!');
});

test('L’affichage de date V30 convertit les numéros de série Excel en dates UTC', () => {
  assert.equal(formatJacopoDateSerialV30(serial(2025,2,28)), '28/02/2025');
  assert.equal(formatJacopoDateSerialV30(serial(2024,2,29)), '29/02/2024');
});

test('Le format de date V30 refuse un numéro de série hors limites', () => {
  assert.equal(formatJacopoDateSerialV30(-1), null);
  assert.equal(formatJacopoDateSerialV30(V30_MAX_DATE_SERIAL + 1), null);
});
