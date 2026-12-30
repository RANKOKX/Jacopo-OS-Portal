import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V31_VERSION,
  JACOPO_V31_CACHE,
  JACOPO_V31_FORMULA_GUIDE,
  V31_MAX_RANGE_CELLS,
  evaluateJacopoFormulaV31,
  jacopoFormulaToExcelV31
} from '../../studio/modules/v31-workspace.js';
import { evaluateJacopoFormulaV30 } from '../../studio/modules/v30-workspace.js';
import { evaluateJacopoFormulaV20 } from '../../studio/modules/v20-workspace.js';
import { evaluateJacopoFormulaV19 } from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV31(
  formula, grid, evaluateJacopoFormulaV30, evaluateJacopoFormulaV20, evaluateJacopoFormulaV19, evaluateJacopoFormulaV15
);

test('V31 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V31_VERSION, '31.0.0');
  assert.equal(JACOPO_V31_CACHE, 'jacopo-os-v31-shell');
  assert.equal(V31_MAX_RANGE_CELLS, 250000);
  assert.equal(JACOPO_V31_FORMULA_GUIDE.length, 80);
  assert.deepEqual(JACOPO_V31_FORMULA_GUIDE.slice(-8).map(item => item.name), [
    'ESTNUM','ESTTEXTE','ESTVIDE','ESTERREUR','ESTNA','ESTLOGIQUE','ESTPAIR','ESTIMPAIR'
  ]);
});

test('ESTNUM reconnaît les nombres finis et refuse les textes numériques', () => {
  assert.equal(evaluate('=ESTNUM(42)'), true);
  assert.equal(evaluate('=ESTNUM(-3.5)'), true);
  assert.equal(evaluate('=ESTNUM("42")'), false);
  assert.equal(evaluate('=ESTNUM(A1)', [[42]]), true);
  assert.equal(evaluate('=ESTNUM(A1)', [['42']]), false);
});

test('ESTNUM renvoie faux pour les valeurs logiques, les cellules vides et les erreurs', () => {
  assert.equal(evaluate('=ESTNUM(VRAI)'), false);
  assert.equal(evaluate('=ESTNUM(A1)', [['']]), false);
  assert.equal(evaluate('=ESTNUM(1/0)'), false);
});

test('ESTTEXTE reconnaît les textes et ignore les erreurs', () => {
  assert.equal(evaluate('=ESTTEXTE("Jacopo")'), true);
  assert.equal(evaluate('=ESTTEXTE(A1)', [['texte']]), true);
  assert.equal(evaluate('=ESTTEXTE(A1)', [[12]]), false);
  assert.equal(evaluate('=ESTTEXTE(1/0)'), false);
});

test('ESTLOGIQUE reconnaît les booléens mais pas leur représentation textuelle', () => {
  assert.equal(evaluate('=ESTLOGIQUE(VRAI)'), true);
  assert.equal(evaluate('=ESTLOGIQUE(FAUX)'), true);
  assert.equal(evaluate('=ESTLOGIQUE("VRAI")'), false);
  assert.equal(evaluate('=ESTLOGIQUE(A1)', [[true]]), true);
});

test('ESTVIDE ne valide que les références de cellules réellement vides', () => {
  assert.equal(evaluate('=ESTVIDE(A1)', [['']]), true);
  assert.equal(evaluate('=ESTVIDE(A1)', [[]]), true);
  assert.equal(evaluate('=ESTVIDE(A1)', [[' ']]), false);
  assert.equal(evaluate('=ESTVIDE(A1)', [['=""']]), false);
  assert.equal(evaluate('=ESTVIDE("")'), false);
  assert.equal(evaluate('=ESTVIDE(12)'), false);
});

test('ESTVIDE fonctionne avec les références absolues', () => {
  assert.equal(evaluate('=ESTVIDE($A$1)', [['']]), true);
  assert.equal(evaluate('=ESTVIDE($A$1)', [[0]]), false);
});

test('ESTERREUR détecte plusieurs familles d’erreurs', () => {
  assert.equal(evaluate('=ESTERREUR(1/0)'), true);
  assert.equal(evaluate('=ESTERREUR(A1)', [['#REF!']]), true);
  assert.equal(evaluate('=ESTERREUR(A1)', [['texte']]), false);
  assert.equal(evaluate('=ESTERREUR(ESTNUM(1/0))'), false);
});

test('ESTNA détecte uniquement #N/A', () => {
  assert.equal(evaluate('=ESTNA(A1)', [['#N/A']]), true);
  assert.equal(evaluate('=ESTNA(1/0)'), false);
  assert.equal(evaluate('=ESTNA(A1)', [['#REF!']]), false);
  assert.equal(evaluate('=ESTNA(" #N/A ")'), false);
});

test('ESTPAIR et ESTIMPAIR appliquent la parité à la partie entière', () => {
  assert.equal(evaluate('=ESTPAIR(24)'), true);
  assert.equal(evaluate('=ESTPAIR(25)'), false);
  assert.equal(evaluate('=ESTIMPAIR(25)'), true);
  assert.equal(evaluate('=ESTIMPAIR(-25)'), true);
  assert.equal(evaluate('=ESTPAIR(-24.9)'), true);
  assert.equal(evaluate('=ESTIMPAIR(17.9)'), true);
});

test('ESTPAIR et ESTIMPAIR refusent les valeurs non numériques et propagent les erreurs', () => {
  assert.equal(evaluate('=ESTPAIR("abc")'), '#VALUE!');
  assert.equal(evaluate('=ESTIMPAIR("")'), '#VALUE!');
  assert.equal(evaluate('=ESTPAIR(1/0)'), '#DIV/0!');
});

test('Les noms anglais sont acceptés', () => {
  assert.equal(evaluate('=ISNUMBER(12)'), true);
  assert.equal(evaluate('=ISTEXT("x")'), true);
  assert.equal(evaluate('=ISBLANK(A1)', [['']]), true);
  assert.equal(evaluate('=ISERROR(1/0)'), true);
  assert.equal(evaluate('=ISNA(1/0)'), false);
  assert.equal(evaluate('=ISLOGICAL(VRAI)'), true);
  assert.equal(evaluate('=ISEVEN(8)'), true);
  assert.equal(evaluate('=ISODD(9)'), true);
});

test('Les fonctions V31 peuvent être imbriquées', () => {
  assert.equal(evaluate('=ESTNUM(ESTPAIR(4))'), false);
  assert.equal(evaluate('=ESTTEXTE(CONCAT("A";"B"))'), true);
  assert.equal(evaluate('=ESTERREUR(ESTPAIR("x"))'), true);
});

test('Les formules V31 peuvent lire des cellules calculées par V31', () => {
  const grid = [['=SOMME(1;2)'], ['=ESTPAIR(A1)'], ['=ESTTEXTE(A2)']];
  assert.equal(evaluate('=ESTNUM(A1)', grid), true);
  assert.equal(evaluate('=A2', grid), false);
  assert.equal(evaluate('=ESTLOGIQUE(A2)', grid), true);
  assert.equal(evaluate('=ESTLOGIQUE(A3)', grid), true);
});

test('Les formules historiques et V31 peuvent se combiner', () => {
  const grid = [['=ESTNUM(12)'], ['=SOMME(1;2)']];
  assert.equal(evaluate('=SI(A1;A2;0)', grid), 3);
  assert.equal(evaluate('=ESTNUM(SOMME(A2;3))', grid), true);
});

test('Les fonctions historiques peuvent lire une cellule V31 calculée', () => {
  const grid = [['=CONCAT("A";"B")'], ['=CONCAT("C";"D")']];
  assert.equal(evaluate('=NBVAL(A1:A2)', grid), 2);
});

test('Les erreurs dans les cellules calculées sont examinées correctement', () => {
  const grid = [['=1/0'], ['=#N/A']];
  assert.equal(evaluate('=ESTERREUR(A1)', grid), true);
  assert.equal(evaluate('=ESTNA(A2)', grid), true);
  assert.equal(evaluate('=ESTNUM(A1)', grid), false);
});

test('Les cycles de dépendances sont détectés', () => {
  const grid = [['=ESTNUM(A2)'], ['=ESTTEXTE(A1)']];
  assert.equal(evaluate('=ESTERREUR(A1)', grid), true);
});

test('Le nombre d’arguments est strictement validé', () => {
  assert.equal(evaluate('=ESTNUM()'), '#VALUE!');
  assert.equal(evaluate('=ESTNUM(1;2)'), '#VALUE!');
  assert.equal(evaluate('=ESTVIDE(A1;B1)'), '#VALUE!');
});

test('Les plages ne sont pas acceptées par les fonctions de type à argument scalaire', () => {
  assert.equal(evaluate('=ESTNUM(A1:A2)', [[1],[2]]), false);
  assert.equal(evaluate('=ESTVIDE(A1:A2)', [[''],['']]), false);
});

test('Les limites de cellules et de profondeur sont respectées', () => {
  assert.equal(evaluate('=ESTNUM(GR10000)', [[]]), false);
  assert.equal(evaluate('=ESTNUM(A0)'), '#REF!');
});

test('Les alias ne sont pas reconnus au milieu d’un identifiant plus long', () => {
  assert.equal(evaluate('=TESTNUM(1)'), '#NOM?');
  assert.equal(evaluate('=XESTTEXTE("x")'), '#NOM?');
});

test('Le convertisseur traduit les noms français en noms Excel', () => {
  assert.equal(
    jacopoFormulaToExcelV31('=ESTNUM(A1)+ESTTEXTE(B1)+ESTVIDE(C1)+ESTERREUR(D1)+ESTNA(E1)+ESTLOGIQUE(F1)+ESTPAIR(G1)+ESTIMPAIR(H1)'),
    '=ISNUMBER(A1)+ISTEXT(B1)+ISBLANK(C1)+ISERROR(D1)+ISNA(E1)+ISLOGICAL(F1)+ISEVEN(G1)+ISODD(H1)'
  );
});

test('Le convertisseur conserve les chaînes littérales', () => {
  assert.equal(jacopoFormulaToExcelV31('=CONCAT("ESTNUM ESTVIDE";A1)'), '=CONCAT("ESTNUM ESTVIDE",A1)');
});

test('Le convertisseur conserve les anciennes traductions', () => {
  assert.equal(jacopoFormulaToExcelV31('=FIN.MOIS(A1;1)+RECHERCHEX(A2;B1:B4;C1:C4)'), '=EOMONTH(A1,1)+XLOOKUP(A2,B1:B4,C1:C4)');
});

test('Le guide conserve les fonctions historiques et expose la nouvelle catégorie', () => {
  const items = JACOPO_V31_FORMULA_GUIDE.filter(item => item.category === 'Logique et contrôle');
  assert.equal(items.length, 8);
  assert.ok(items.every(item => item.syntax.startsWith('=') && item.description && item.excel));
});

test('La résolution d’erreur ne confond pas ESTNA et ESTERREUR', () => {
  assert.equal(evaluate('=ESTERREUR(1/0)'), true);
  assert.equal(evaluate('=ESTNA(1/0)'), false);
  assert.equal(evaluate('=ESTERREUR(1/0)+ESTNA(1/0)'), 1);
});

test('Les nombres négatifs et proches de zéro ont une parité stable', () => {
  assert.equal(evaluate('=ESTPAIR(-0.9)'), true);
  assert.equal(evaluate('=ESTIMPAIR(-1.9)'), true);
  assert.equal(evaluate('=ESTPAIR(0)'), true);
});

test('Les chaînes entre guillemets qui ressemblent à des références ne créent pas de dépendances', () => {
  assert.equal(evaluate('=ESTTEXTE("A1")', [['=1/0']]), true);
});

test('Une référence calculée en chaîne vide n’est pas considérée vide', () => {
  const grid = [['=""']];
  assert.equal(evaluate('=ESTVIDE(A1)', grid), false);
});

test('Les valeurs hors cellules restent évaluables dans les fonctions de test', () => {
  assert.equal(evaluate('=ESTNUM(2+3)'), true);
  assert.equal(evaluate('=ESTTEXTE("a"&"b")'), true);
});

test('Le texte normal et les cellules non-formules sont préservés', () => {
  assert.equal(evaluate('texte simple'), 'texte simple');
  assert.equal(evaluate('=ESTNUM(A1)', [[42]]), true);
});


test('Les exemples du Guide formules V31 sont directement exécutables', () => {
  const entries = JACOPO_V31_FORMULA_GUIDE.filter(item => item.category === 'Logique et contrôle');
  assert.equal(entries.length, 8);
  for (const entry of entries) {
    assert.ok(entry.example.startsWith('='));
    assert.notEqual(evaluate(entry.example), undefined, entry.name);
  }
  assert.equal(evaluate(entries.find(item => item.name === 'ESTPAIR').example), true);
});
