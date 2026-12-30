import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V34_VERSION,
  JACOPO_V34_CACHE,
  JACOPO_V34_FORMULA_GUIDE,
  V34_MAX_RANGE_CELLS,
  V34_MAX_FORMULA_DEPTH,
  V34_MAX_ARGUMENTS,
  evaluateJacopoFormulaV34,
  jacopoFormulaToExcelV34
} from '../../studio/modules/v34-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV34(formula, grid);

test('V34 : version, cache, limites et héritage du guide V33', () => {
  assert.equal(JACOPO_V34_VERSION, '34.0.0');
  assert.equal(JACOPO_V34_CACHE, 'jacopo-os-v34-shell');
  assert.equal(V34_MAX_RANGE_CELLS, 250000);
  assert.equal(V34_MAX_FORMULA_DEPTH, 64);
  assert.equal(V34_MAX_ARGUMENTS, 255);
  for (const name of ['MAJUSCULE','MINUSCULE','SUPPRESPACE','NBCAR','GAUCHE','DROITE','STXT','CHERCHE','TROUVE','SUBSTITUE']) {
    assert.ok(JACOPO_V34_FORMULA_GUIDE.some(item => item.name === name), `fonction absente du guide : ${name}`);
  }
  assert.ok(JACOPO_V34_FORMULA_GUIDE.some(item => item.name === 'TEMPS'));
  assert.ok(JACOPO_V34_FORMULA_GUIDE.some(item => item.name === 'SI.CONDITIONS'));
});

test('MAJUSCULE et MINUSCULE traitent les accents et conservent les textes', () => {
  assert.equal(evaluate('=MAJUSCULE("école déjà")'), 'ÉCOLE DÉJÀ');
  assert.equal(evaluate('=MINUSCULE("JACOPO ÉCOLE")'), 'jacopo école');
  assert.equal(evaluate('=UPPER("abc")'), 'ABC');
  assert.equal(evaluate('=LOWER("ABC")'), 'abc');
});

test('SUPPRESPACE et NBCAR suivent des règles explicites et déterministes', () => {
  assert.equal(evaluate('=SUPPRESPACE("  Jacopo   OS  ")'), 'Jacopo OS');
  assert.equal(evaluate('=TRIM("  deux   mots ")'), 'deux mots');
  assert.equal(evaluate('=NBCAR("Jacopo")'), 6);
  assert.equal(evaluate('=NBCAR("été")'), 3);
  assert.equal(evaluate('=NBCAR("")'), 0);
});

test('GAUCHE et DROITE gèrent le nombre par défaut, zéro et les bornes', () => {
  assert.equal(evaluate('=GAUCHE("Jacopo")'), 'J');
  assert.equal(evaluate('=DROITE("Jacopo OS";2)'), 'OS');
  assert.equal(evaluate('=GAUCHE("Jacopo";0)'), '');
  assert.equal(evaluate('=DROITE("Jacopo";99)'), 'Jacopo');
  assert.equal(evaluate('=GAUCHE("Jacopo";-1)'), '#VALUE!');
});

test('STXT utilise une position commençant à 1 et valide les arguments', () => {
  assert.equal(evaluate('=STXT("Jacopo OS";8;2)'), 'OS');
  assert.equal(evaluate('=MID("ABCDE";2;3)'), 'BCD');
  assert.equal(evaluate('=STXT("ABCDE";4;0)'), '');
  assert.equal(evaluate('=STXT("ABCDE";0;2)'), '#VALUE!');
  assert.equal(evaluate('=STXT("ABCDE";1;-1)'), '#VALUE!');
});

test('CHERCHE ignore la casse ; TROUVE la respecte', () => {
  assert.equal(evaluate('=CHERCHE("os";"Jacopo OS")'), 8);
  assert.equal(evaluate('=SEARCH("OS";"jacopo os")'), 8);
  assert.equal(evaluate('=TROUVE("OS";"Jacopo OS")'), 8);
  assert.equal(evaluate('=FIND("OS";"Jacopo os")'), '#VALUE!');
  assert.equal(evaluate('=CHERCHE("o";"Bonjour";4)'), 5);
  assert.equal(evaluate('=CHERCHE("absent";"Bonjour")'), '#VALUE!');
  assert.equal(evaluate('=TROUVE("";"Bonjour")'), 1);
});

test('SUBSTITUE remplace toutes les occurrences ou seulement la occurrence demandée', () => {
  assert.equal(evaluate('=SUBSTITUE("A-B-A";"A";"X")'), 'X-B-X');
  assert.equal(evaluate('=SUBSTITUE("A-B-A";"A";"X";2)'), 'A-B-X');
  assert.equal(evaluate('=SUBSTITUTE("aaaa";"aa";"z")'), 'zz');
  assert.equal(evaluate('=SUBSTITUE("abc";"";"x")'), 'abc');
  assert.equal(evaluate('=SUBSTITUE("abc";"a";"x";0)'), '#VALUE!');
});

test('les formules de texte fonctionnent avec les références de cellules et les formules imbriquées', () => {
  const grid = [['jacopo os', '=MAJUSCULE(A1)', '=NBCAR(B1)', '=DROITE(B1;2)']];
  assert.equal(evaluate('=B1', grid), 'JACOPO OS');
  assert.equal(evaluate('=C1', grid), 9);
  assert.equal(evaluate('=D1', grid), 'OS');
  assert.equal(evaluate('=SI(VRAI;GAUCHE(A1;3);1/0)', grid), 'jac');
  assert.equal(evaluate('=CONCAT("OS ";MINUSCULE("JACOPO"))'), 'OS jacopo');
});

test('le moteur V34 préserve les fonctions V33 de dates et le moteur logique', () => {
  assert.equal(evaluate('=HEURE(TEMPS(14;30;45))'), 14);
  assert.equal(evaluate('=JOURS(DATE(2025;1;10);DATE(2025;1;1))'), 9);
  assert.equal(evaluate('=SI.CONDITIONS(1=0;"non";VRAI;MAJUSCULE("ok"))'), 'OK');
  assert.equal(evaluate('=SI(VRAI;GAUCHE("Bonjour";3);1/0)'), 'Bon');
});

test('la conversion XLSX traduit les fonctions sans altérer les chaînes littérales', () => {
  assert.equal(jacopoFormulaToExcelV34('=MAJUSCULE("texte MAJUSCULE(A1)")'), '=UPPER("texte MAJUSCULE(A1)")');
  assert.equal(jacopoFormulaToExcelV34('=GAUCHE("Jacopo";3)&DROITE("Portal";2)'), '=LEFT("Jacopo",3)&RIGHT("Portal",2)');
  assert.equal(jacopoFormulaToExcelV34('=SUBSTITUE("A-B-A";"A";"X";2)'), '=SUBSTITUTE("A-B-A","A","X",2)');
  assert.equal(jacopoFormulaToExcelV34('=SI(VRAI;MAJUSCULE("ok");"non")'), '=IF(TRUE,UPPER("ok"),"non")');
  assert.equal(jacopoFormulaToExcelV34('texte brut'), 'texte brut');
});

test('les arguments invalides renvoient des erreurs tableur au lieu de planter', () => {
  assert.equal(evaluate('=MAJUSCULE()'), '#VALUE!');
  assert.equal(evaluate('=NBCAR("a";"b")'), '#VALUE!');
  assert.equal(evaluate('=STXT("abc";1)'), '#VALUE!');
  assert.equal(evaluate('=CHERCHE("a")'), '#VALUE!');
  assert.equal(evaluate('=SUBSTITUE("abc";"a")'), '#VALUE!');
});
