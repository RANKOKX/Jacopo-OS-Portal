import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V29_VERSION,
  JACOPO_V29_CACHE,
  JACOPO_V29_FORMULA_GUIDE,
  V29_MAX_RANGE_CELLS,
  V29_MAX_OUTPUT_CHARS,
  evaluateJacopoFormulaV29,
  jacopoFormulaToExcelV29
} from '../../studio/modules/v29-workspace.js';
import { evaluateJacopoFormulaV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV29(
  formula, grid, evaluateJacopoFormulaV20, evaluateJacopoFormulaV19, evaluateJacopoFormulaV15
);
const rows = [
  ['001', 'Ada', 'Lovelace', 'London'],
  ['002', 'Grace', 'Hopper', 'New York'],
  ['003', 'Alan', 'Turing', 'Manchester'],
  ['004', 'Katherine', 'Johnson', 'White Sulphur Springs'],
  ['005', '', 'Hopper', 'New York']
];

test('V29 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V29_VERSION, '29.0.0');
  assert.equal(JACOPO_V29_CACHE, 'jacopo-os-v29-shell');
  assert.equal(V29_MAX_RANGE_CELLS, 250000);
  assert.equal(V29_MAX_OUTPUT_CHARS, 32767);
  assert.equal(JACOPO_V29_FORMULA_GUIDE.length, 68);
  assert.deepEqual(JACOPO_V29_FORMULA_GUIDE.slice(-4).map(item => item.name), ['TEXTEAVANT', 'TEXTEAPRES', 'JOINDRE.TEXTE', 'CONCAT']);
});

test('TEXTEAVANT : renvoie le texte avant le premier délimiteur', () => {
  assert.equal(evaluate('=TEXTEAVANT("prenom.nom@example.fr";"@")'), 'prenom.nom');
});

test('TEXTEAPRES : renvoie le texte après le premier délimiteur', () => {
  assert.equal(evaluate('=TEXTEAPRES("prenom.nom@example.fr";"@")'), 'example.fr');
});

test('TEXTEAVANT et TEXTEAPRES : acceptent les délimiteurs multi-caractères', () => {
  assert.equal(evaluate('=TEXTEAVANT("A::B::C";"::";2)'), 'A::B');
  assert.equal(evaluate('=TEXTEAPRES("A::B::C";"::";2)'), 'C');
});

test('TEXTEAVANT : instance négative sélectionne depuis la fin', () => {
  assert.equal(evaluate('=TEXTEAVANT("a-b-c-d";"-";-2)'), 'a-b');
});

test('TEXTEAPRES : instance négative sélectionne depuis la fin', () => {
  assert.equal(evaluate('=TEXTEAPRES("a-b-c-d";"-";-2)'), 'c-d');
});

test('TEXTEAVANT et TEXTEAPRES : mode insensible à la casse', () => {
  assert.equal(evaluate('=TEXTEAVANT("AlphaXbetaXgamma";"x";2;1)'), 'AlphaXbeta');
  assert.equal(evaluate('=TEXTEAPRES("AlphaXbetaXgamma";"x";2;1)'), 'gamma');
});

test('TEXTEAVANT et TEXTEAPRES : match_end traite la fin comme un délimiteur', () => {
  assert.equal(evaluate('=TEXTEAVANT("Sans séparateur";"/";1;0;1)'), 'Sans séparateur');
  assert.equal(evaluate('=TEXTEAPRES("Sans séparateur";"/";1;0;1)'), '');
});

test('TEXTEAVANT et TEXTEAPRES : si_non_trouvé est utilisé quand le délimiteur manque', () => {
  assert.equal(evaluate('=TEXTEAVANT("abc";"-";1;0;0;"Introuvable")'), 'Introuvable');
  assert.equal(evaluate('=TEXTEAPRES("abc";"-";1;0;0;"Introuvable")'), 'Introuvable');
});

test('TEXTEAVANT et TEXTEAPRES : si_non_trouvé est évalué paresseusement', () => {
  assert.equal(evaluate('=TEXTEAVANT("a-b";"-";1;0;0;1/0)'), 'a');
  assert.equal(evaluate('=TEXTEAVANT("abc";"-";1;0;0;1/0)'), '#DIV/0!');
});

test('TEXTEAVANT et TEXTEAPRES : rejettent un délimiteur vide et une instance nulle', () => {
  assert.equal(evaluate('=TEXTEAVANT("abc";"")'), '#VALUE!');
  assert.equal(evaluate('=TEXTEAPRES("abc";"-";0)'), '#VALUE!');
});

test('TEXTEAVANT et TEXTEAPRES : rejettent des modes inconnus', () => {
  assert.equal(evaluate('=TEXTEAVANT("abc";"-";1;2)'), '#VALUE!');
  assert.equal(evaluate('=TEXTEAPRES("abc";"-";1;0;2)'), '#VALUE!');
});

test('TEXTEAVANT et TEXTEAPRES : propage les erreurs des arguments', () => {
  assert.equal(evaluate('=TEXTEAVANT(1/0;"-")'), '#DIV/0!');
  assert.equal(evaluate('=TEXTEAPRES("abc";1/0)'), '#DIV/0!');
});

test('CONCAT : assemble des valeurs et du texte sans séparateur', () => {
  assert.equal(evaluate('=CONCAT("ID-";A1;"-";B1)', rows), 'ID-001-Ada');
});

test('CONCAT : aplatit une plage rectangulaire dans l’ordre des lignes', () => {
  assert.equal(evaluate('=CONCAT(A1:B2)', rows), '001Ada002Grace');
});

test('CONCAT : conserve les valeurs vides comme chaînes vides', () => {
  assert.equal(evaluate('=CONCAT(B5;"|";C5)', rows), '|Hopper');
});

test('CONCAT : convertit nombres et booléens en texte', () => {
  assert.equal(evaluate('=CONCAT(12;VRAI;FAUX)', [['']]), '12TRUEFALSE');
});

test('CONCAT : accepte les fonctions imbriquées', () => {
  assert.equal(evaluate('=CONCAT(TEXTEAVANT("a-b";"-");":";TEXTEAPRES("c-d";"-"))'), 'a:d');
});

test('CONCAT : propage une erreur de cellule dans une plage', () => {
  assert.equal(evaluate('=CONCAT(A1:A2)', [['A'], ['#REF!']]), '#REF!');
});

test('JOINDRE.TEXTE : assemble une plage avec un séparateur et ignore les vides', () => {
  assert.equal(evaluate('=JOINDRE.TEXTE(", ";VRAI;A1:A3)', [['Ada'], [''], ['Grace']]), 'Ada, Grace');
});

test('JOINDRE.TEXTE : conserve les éléments vides si ignore_empty est faux', () => {
  assert.equal(evaluate('=JOINDRE.TEXTE("|";FAUX;A1:A3)', [['Ada'], [''], ['Grace']]), 'Ada||Grace');
});

test('JOINDRE.TEXTE : accepte les plages multiples et les scalaires', () => {
  assert.equal(evaluate('=JOINDRE.TEXTE(" / ";VRAI;A1:A2; "X"; B1:B2)', [['A', '1'], ['B', '2']]), 'A / B / X / 1 / 2');
});

test('JOINDRE.TEXTE : accepte les booléens numériques 0 et 1', () => {
  assert.equal(evaluate('=JOINDRE.TEXTE("-";1;A1:A3)', [['A'], [''], ['B']]), 'A-B');
  assert.equal(evaluate('=JOINDRE.TEXTE("-";0;A1:A3)', [['A'], [''], ['B']]), 'A--B');
});

test('JOINDRE.TEXTE : rejette un indicateur ignore_empty invalide', () => {
  assert.equal(evaluate('=JOINDRE.TEXTE("-";"oui";A1:A2)', [['A'], ['B']]), '#VALUE!');
});

test('JOINDRE.TEXTE : limite la longueur du résultat', () => {
  const long = 'x'.repeat(V29_MAX_OUTPUT_CHARS + 1);
  assert.equal(evaluate(`=CONCAT("${long}")`), '#NOMBRE!');
});

test('JOINDRE.TEXTE : propage une erreur dans les valeurs jointes', () => {
  assert.equal(evaluate('=JOINDRE.TEXTE("-";VRAI;A1:A2)', [['A'], ['#DIV/0!']]), '#DIV/0!');
});

test('CONCAT et JOINDRE.TEXTE : rejettent un nombre d’arguments invalide', () => {
  assert.equal(evaluate('=CONCAT()'), '#VALUE!');
  assert.equal(evaluate('=JOINDRE.TEXTE("-",VRAI)'), '#VALUE!');
});

test('V29 : les plages inversées sont normalisées', () => {
  assert.equal(evaluate('=CONCAT(B2:A1)', [['A', 'B'], ['C', 'D']]), 'ABCD');
});

test('V29 : résout les cellules contenant des formules', () => {
  const data = [['=CONCAT("Ada";" Lovelace")'], ['=TEXTEAPRES("prenom@domain";"@")']];
  assert.equal(evaluate('=JOINDRE.TEXTE(";";VRAI;A1:A2)', data), 'Ada Lovelace;domain');
});

test('V29 : les formules V28/V27 existantes restent disponibles', () => {
  assert.equal(evaluate('=RECHERCHEX("002";A1:A5;B1:B5)', rows), 'Grace');
  assert.equal(evaluate('=MAX.SI.ENS(A1:A5;A1:A5;">0")', [[1], [2], [3], [4], [5]]), 5);
});

test('V29 : une formule historique peut lire une valeur calculée par V29', () => {
  const data = [['=CONCAT("a";"b")'], ['=CONCAT("c";"d")']];
  assert.equal(evaluate('=NBVAL(A1:A2)', data), 2);
});

test('V29 : les formules imbriquées et les références absolues fonctionnent', () => {
  assert.equal(evaluate('=CONCAT(TEXTEAVANT($A$1;"-");TEXTEAPRES($A$1;"-"))', [['Jacopo-OS']]), 'JacopoOS');
});

test('V29 : détecte les cycles de références', () => {
  const data = [['=CONCAT(A1;"x")']];
  assert.equal(evaluate('=CONCAT(A1;"x")', data), '#CYCLE!');
});

test('V29 : refuse les plages au-delà de la limite et les références invalides', () => {
  assert.equal(evaluate('=CONCAT(A1:GR10000)', [['x']]), '#NOMBRE!');
  assert.equal(evaluate('=CONCAT(A0:A2)', [['x']]), '#REF!');
});

test('V29 : les textes contenant des noms de fonction restent des littéraux', () => {
  assert.equal(evaluate('=CONCAT("TEXTEAVANT(""x"";""y"")";"CONCAT")'), 'TEXTEAVANT("x";"y")CONCAT');
});

test('V29 : le convertisseur traduit les fonctions sans toucher aux chaînes', () => {
  assert.equal(
    jacopoFormulaToExcelV29('=JOINDRE.TEXTE("TEXTEAVANT";VRAI;TEXTEAVANT(A1;"-");TEXTEAPRES(B1;"@");CONCAT(C1;D1))'),
    '=TEXTJOIN("TEXTEAVANT",TRUE,TEXTBEFORE(A1,"-"),TEXTAFTER(B1,"@"),CONCAT(C1,D1))'
  );
});

test('V29 : le convertisseur conserve les fonctions historiques', () => {
  assert.equal(jacopoFormulaToExcelV29('=RECHERCHEX(A1;B1:B4;C1:C4)'), '=XLOOKUP(A1,B1:B4,C1:C4)');
  assert.equal(jacopoFormulaToExcelV29('=NB.SI(A1:A4;">0")'), '=COUNTIF(A1:A4,">0")');
});

test('V29 : les fonctions textuelles sont disponibles dans le catalogue complet', () => {
  const names = new Set(JACOPO_V29_FORMULA_GUIDE.map(item => item.name));
  for (const name of ['TEXTEAVANT', 'TEXTEAPRES', 'JOINDRE.TEXTE', 'CONCAT', 'RECHERCHEX', 'NB.SI.ENS']) assert.ok(names.has(name), name);
});

test('V29 : les valeurs ordinaires hors formule restent inchangées', () => {
  assert.equal(evaluate('Texte normal', rows), 'Texte normal');
});


test('V29 : les noms anglais TEXTBEFORE et TEXTAFTER sont acceptés', () => {
  assert.equal(evaluate('=TEXTBEFORE("nom@domaine";"@")'), 'nom');
  assert.equal(evaluate('=TEXTAFTER("nom@domaine";"@")'), 'domaine');
});

test('V29 : une occurrence absente utilise le fallback personnalisé', () => {
  assert.equal(evaluate('=TEXTEAVANT("a-b";"-";2;0;0;"Aucune deuxième occurrence")'), 'Aucune deuxième occurrence');
  assert.equal(evaluate('=TEXTEAPRES("a-b";"-";-2;0;0;"Aucune occurrence précédente")'), 'Aucune occurrence précédente');
});

