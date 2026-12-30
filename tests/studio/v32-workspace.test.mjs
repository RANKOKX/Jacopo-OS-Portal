import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V32_VERSION,
  JACOPO_V32_CACHE,
  JACOPO_V32_FORMULA_GUIDE,
  V32_MAX_RANGE_CELLS,
  V32_MAX_FORMULA_DEPTH,
  evaluateJacopoFormulaV32,
  jacopoFormulaToExcelV32
} from '../../studio/modules/v32-workspace.js';

const evaluate = (formula, grid = [['']]) => evaluateJacopoFormulaV32(formula, grid);

test('V32 : version, cache, limites et catalogue hérité', () => {
  assert.equal(JACOPO_V32_VERSION, '32.0.0');
  assert.equal(JACOPO_V32_CACHE, 'jacopo-os-v32-shell');
  assert.equal(V32_MAX_RANGE_CELLS, 250000);
  assert.equal(V32_MAX_FORMULA_DEPTH, 64);
  for (const name of ['SI', 'SI.CONDITIONS', 'SI.MULTIPLE', 'CHOISIR', 'SI.NON.DISP', 'OU.EXCLUSIF']) {
    assert.ok(JACOPO_V32_FORMULA_GUIDE.some(item => item.name === name), `fonction absente du guide : ${name}`);
  }
});

test('SI évalue uniquement la branche sélectionnée', () => {
  assert.equal(evaluate('=SI(VRAI;42;1/0)'), 42);
  assert.equal(evaluate('=SI(FAUX;1/0;7)'), 7);
  assert.equal(evaluate('=SI(VRAI;42;A1)', [['=SI(VRAI;42;A1)']]), 42);
  assert.equal(evaluate('=SI(VRAI;42)'), 42);
  assert.equal(evaluate('=SI(FAUX;42)'), false);
});

test('SI valide ses arguments et propage les erreurs du test', () => {
  assert.equal(evaluate('=SI(VRAI)'), '#VALUE!');
  assert.equal(evaluate('=SI(VRAI;1;2;3)'), '#VALUE!');
  assert.equal(evaluate('=SI(1/0;1;2)'), '#DIV/0!');
});

test('SI.CONDITIONS renvoie le résultat de la première condition vraie', () => {
  const formula = '=SI.CONDITIONS(A1>=16;"Très bien";A1>=10;"Admis";A1<10;"À revoir")';
  assert.equal(evaluate(formula, [[18]]), 'Très bien');
  assert.equal(evaluate(formula, [[12]]), 'Admis');
  assert.equal(evaluate(formula, [[8]]), 'À revoir');
});

test('SI.CONDITIONS évalue les tests dans l’ordre et ignore les branches non sélectionnées', () => {
  assert.equal(evaluate('=SI.CONDITIONS(VRAI;42;FAUX;1/0)'), 42);
  assert.equal(evaluate('=SI.CONDITIONS(FAUX;1/0;VRAI;7)'), 7);
});

test('SI.CONDITIONS renvoie #N/A sans correspondance et valide les paires', () => {
  assert.equal(evaluate('=SI.CONDITIONS(FAUX;1;0;2)'), '#N/A');
  assert.equal(evaluate('=SI.CONDITIONS(VRAI)'), '#VALUE!');
  assert.equal(evaluate('=SI.CONDITIONS(VRAI;1;FAUX)'), '#VALUE!');
  assert.equal(evaluate('=SI.CONDITIONS(VRAI;)'), '#VALUE!');
  assert.equal(evaluate('=SI.CONDITIONS(VRAI;)'), '#VALUE!');
});

test('SI.CONDITIONS propage une erreur de condition effectivement évaluée', () => {
  assert.equal(evaluate('=SI.CONDITIONS(1/0;1;VRAI;2)'), '#DIV/0!');
});

test('SI.MULTIPLE prend en charge les correspondances et une valeur par défaut', () => {
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;"Brouillon";2;"En cours";"Terminé")', [[1]]), 'Brouillon');
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;"Brouillon";2;"En cours";"Terminé")', [[2]]), 'En cours');
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;"Brouillon";2;"En cours";"Terminé")', [[9]]), 'Terminé');
});

test('SI.MULTIPLE compare les textes sans distinction de casse et conserve les types', () => {
  assert.equal(evaluate('=SI.MULTIPLE(A1;"validé";1;"refusé";0;9)', [['VALIDÉ']]), 1);
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;"nombre";"1";"texte";"autre")', [['1']]), 'texte');
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;"nombre";"autre")', [['1']]), 'autre');
});

test('SI.MULTIPLE évalue seulement le résultat choisi', () => {
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;42;2;1/0;"autre")', [[1]]), 42);
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;1/0;2;42;"autre")', [[2]]), 42);
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;42;"autre")', [[2]]), 'autre');
});

test('SI.MULTIPLE renvoie #N/A sans correspondance ni défaut et valide les arguments', () => {
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;"un";2;"deux")', [[3]]), '#N/A');
  assert.equal(evaluate('=SI.MULTIPLE(A1;1)'), '#VALUE!');
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;2;)'), '#VALUE!');
  assert.equal(evaluate('=SI.MULTIPLE(A1;1;2;)'), '#VALUE!');
});

test('CHOISIR sélectionne la position demandée et tronque l’index', () => {
  assert.equal(evaluate('=CHOISIR(2;"Petit";"Moyen";"Grand")'), 'Moyen');
  assert.equal(evaluate('=CHOISIR(1.9;"A";"B")'), 'A');
  assert.equal(evaluate('=CHOISIR(3;10;20;30)'), 30);
});

test('CHOISIR évalue uniquement la branche retenue et refuse les index invalides', () => {
  assert.equal(evaluate('=CHOISIR(1;42;1/0)'), 42);
  assert.equal(evaluate('=CHOISIR(0;10;20)'), '#VALUE!');
  assert.equal(evaluate('=CHOISIR(3;10;20)'), '#VALUE!');
  assert.equal(evaluate('=CHOISIR("x";10;20)'), '#VALUE!');
});

test('SI.NON.DISP remplace uniquement #N/A', () => {
  assert.equal(evaluate('=SI.NON.DISP(RECHERCHEX("X";A1:A2;B1:B2);"Introuvable")', [['A', 1], ['B', 2]]), 'Introuvable');
  assert.equal(evaluate('=SI.NON.DISP(1/0;42)'), '#DIV/0!');
  assert.equal(evaluate('=SI.NON.DISP(12;42)'), 12);
});

test('SI.NON.DISP évalue paresseusement la valeur de secours', () => {
  assert.equal(evaluate('=SI.NON.DISP(12;1/0)'), 12);
  assert.equal(evaluate('=SI.NON.DISP(RECHERCHEX("X";A1:A2;B1:B2);1+2)', [['A', 1], ['B', 2]]), 3);
});

test('SI.NON.DISP valide strictement ses deux arguments', () => {
  assert.equal(evaluate('=SI.NON.DISP(1)'), '#VALUE!');
  assert.equal(evaluate('=SI.NON.DISP(1;2;3)'), '#VALUE!');
  assert.equal(evaluate('=SI.NON.DISP(1;)'), '#VALUE!');
});

test('OU.EXCLUSIF calcule la parité des conditions vraies', () => {
  assert.equal(evaluate('=OU.EXCLUSIF(VRAI)'), true);
  assert.equal(evaluate('=OU.EXCLUSIF(VRAI;FAUX)'), true);
  assert.equal(evaluate('=OU.EXCLUSIF(VRAI;VRAI)'), false);
  assert.equal(evaluate('=OU.EXCLUSIF(VRAI;FAUX;VRAI;VRAI)'), true);
});

test('OU.EXCLUSIF accepte les nombres et les logiques textuelles reconnues', () => {
  assert.equal(evaluate('=OU.EXCLUSIF(1;0;-2)'), false);
  assert.equal(evaluate('=OU.EXCLUSIF(2;0;0)'), true);
  assert.equal(evaluate('=OU.EXCLUSIF("VRAI";FAUX)'), true);
});

test('OU.EXCLUSIF refuse un texte quelconque et propage les erreurs', () => {
  assert.equal(evaluate('=OU.EXCLUSIF("oui")'), '#VALUE!');
  assert.equal(evaluate('=OU.EXCLUSIF(1/0;VRAI)'), '#DIV/0!');
  assert.equal(evaluate('=OU.EXCLUSIF()'), '#VALUE!');
});

test('ESTVIDE distingue une cellule vide d’une formule qui renvoie un texte vide', () => {
  assert.equal(evaluate('=ESTVIDE(A1)', [['']]), true);
  assert.equal(evaluate('=ESTVIDE(A1)', [['=CONCAT("";"")']]), false);
  assert.equal(evaluate('=ESTVIDE("texte")'), false);
});

test('Les fonctions V32 acceptent les alias anglais', () => {
  assert.equal(evaluate('=IF(VRAI;42;1/0)'), 42);
  assert.equal(evaluate('=IFS(A1>0;"oui";A1<0;"non")', [[2]]), 'oui');
  assert.equal(evaluate('=SWITCH(A1;1;"un";"autre")', [[1]]), 'un');
  assert.equal(evaluate('=CHOOSE(2;"A";"B")'), 'B');
  assert.equal(evaluate('=XOR(VRAI;FAUX)'), true);
  assert.equal(evaluate('=IFNA(RECHERCHEX("X";A1:A2;B1:B2);"secours")', [['A', 1], ['B', 2]]), 'secours');
});

test('Les fonctions V32 peuvent être imbriquées dans les fonctions historiques', () => {
  assert.equal(evaluate('=CONCAT("Etat : ";SI.MULTIPLE(A1;1;"OK";"KO"))', [[1]]), 'Etat : OK');
  assert.equal(evaluate('=SI.NON.DISP(SI.CONDITIONS(FAUX;1);"aucune condition")'), 'aucune condition');
  assert.equal(evaluate('=OU.EXCLUSIF(SI.CONDITIONS(A1>0;VRAI;VRAI;FAUX);B1)', [[1, true]]), false);
});

test('Une formule V32 peut lire des cellules calculées par V32', () => {
  const grid = [['=SI.MULTIPLE(2;1;10;2;20;0)', '=SI.CONDITIONS(A1=20;"ok";VRAI;"non")']];
  assert.equal(evaluate('=B1', grid), 'ok');
  assert.equal(evaluate('=SI.NON.DISP(A1;99)', [['=RECHERCHEX("X";A2:A3;B2:B3)'], ['A', 1], ['B', 2]]), 99);
});

test('Les formules V32 et les fonctions logiques V31 restent compatibles', () => {
  assert.equal(evaluate('=SI(ESTNUM(A1);SI.CONDITIONS(A1>10;"haut";VRAI;"bas");"texte")', [[12]]), 'haut');
  assert.equal(evaluate('=SI(ESTTEXTE(A1);SI.NON.DISP(B1;"manquant");"numérique")', [['abc', '#N/A']]), 'manquant');
});

test('Les références circulaires restent détectées', () => {
  assert.equal(evaluate('=SI.CONDITIONS(VRAI;A1)', [['=SI.CONDITIONS(VRAI;A1)']]), '#CYCLE!');
});

test('Les erreurs de références restent propagées dans les branches choisies', () => {
  assert.equal(evaluate('=SI.MULTIPLE(A1;"1";B1;"défaut")', [['1', '=1/0']]), '#DIV/0!');
});

test('Les noms de fonctions présents dans les chaînes ne sont pas exécutés', () => {
  assert.equal(evaluate('=CONCAT("SI.CONDITIONS(";"XOR(")'), 'SI.CONDITIONS(XOR(');
  assert.equal(evaluate('=CONCAT("OU.EXCLUSIF";" SI.NON.DISP")'), 'OU.EXCLUSIF SI.NON.DISP');
});

test('Le convertisseur traduit les fonctions françaises et préserve les textes', () => {
  assert.equal(jacopoFormulaToExcelV32('=SI.CONDITIONS(A1>0;"SI.MULTIPLE";VRAI;"OU.EXCLUSIF")'), '=IFS(A1>0,"SI.MULTIPLE",TRUE,"OU.EXCLUSIF")');
  assert.equal(jacopoFormulaToExcelV32('=SI.MULTIPLE(A1;1;"XOR";"SI.NON.DISP")'), '=SWITCH(A1,1,"XOR","SI.NON.DISP")');
  assert.equal(jacopoFormulaToExcelV32('=OU.EXCLUSIF(A1;B1)'), '=XOR(A1,B1)');
  assert.equal(jacopoFormulaToExcelV32('=SI.NON.DISP(A1;"Introuvable")'), '=IFNA(A1,"Introuvable")');
  assert.equal(jacopoFormulaToExcelV32('=SI(A1>0;1;0)'), '=IF(A1>0,1,0)');
  assert.equal(jacopoFormulaToExcelV32('=CHOISIR(2;"A";"B")'), '=CHOOSE(2,"A","B")');
});

test('Le convertisseur conserve les anciennes traductions V31 et antérieures', () => {
  assert.equal(jacopoFormulaToExcelV32('=ESTNUM(SI.NON.DISP(A1;0))'), '=ISNUMBER(IFNA(A1,0))');
  assert.equal(jacopoFormulaToExcelV32('=NB.SI.ENS(A1:A3;">0")'), '=COUNTIFS(A1:A3,">0")');
});

test('Le convertisseur ne modifie pas les chaînes contenant les noms de fonctions', () => {
  assert.equal(jacopoFormulaToExcelV32('=CONCAT("SI.CONDITIONS";"OU.EXCLUSIF";"SI.NON.DISP")'), '=CONCAT("SI.CONDITIONS","OU.EXCLUSIF","SI.NON.DISP")');
});

test('Les alias ne correspondent pas au milieu d’un identifiant plus long', () => {
  assert.equal(evaluate('=CONCAT("XSI.CONDITIONS";"XSI.MULTIPLE")'), 'XSI.CONDITIONSXSI.MULTIPLE');
});

test('Les fonctions V32 respectent la limite de profondeur', () => {
  let formula = '=1';
  for (let index = 0; index < 70; index++) formula = `=SI.NON.DISP(${formula};0)`;
  assert.equal(evaluate(formula), '#NOMBRE!');
});

test('Les exemples du Guide formules V32 sont exécutables', () => {
  const entries = JACOPO_V32_FORMULA_GUIDE.filter(item => item.category === 'Logique avancée');
  assert.deepEqual(entries.map(item => item.name), ['SI.CONDITIONS', 'SI.MULTIPLE', 'CHOISIR', 'SI.NON.DISP', 'OU.EXCLUSIF', 'SI']);
  assert.ok(entries.every(item => item.excel && item.syntax.startsWith('=') && item.example.startsWith('=')));
  const grid = Array.from({ length: 4 }, () => Array(4).fill(1));
  for (const item of entries) {
    const result = evaluate(item.example, grid);
    assert.notEqual(result, '#FORMULE!', `${item.name} : exemple mal formé`);
    assert.notEqual(result, '#NOM?', `${item.name} : nom non reconnu`);
  }
});


test('OU.EXCLUSIF accepte la limite de 255 arguments et refuse le 256e', () => {
  const allowed = `=OU.EXCLUSIF(${Array(255).fill('VRAI').join(';')})`;
  const rejected = `=OU.EXCLUSIF(${Array(256).fill('VRAI').join(';')})`;
  assert.equal(evaluate(allowed), true);
  assert.equal(evaluate(rejected), '#VALUE!');
});

test('Les erreurs dans les branches non sélectionnées ne sont pas déclenchées', () => {
  assert.equal(evaluate('=SI(VRAI;7;1/0)'), 7);
  assert.equal(evaluate('=SI.CONDITIONS(VRAI;7;FAUX;1/0)'), 7);
  assert.equal(evaluate('=SI.MULTIPLE(1;1;7;2;1/0;0)'), 7);
  assert.equal(evaluate('=CHOISIR(1;7;1/0)'), 7);
  assert.equal(evaluate('=SI.NON.DISP(7;1/0)'), 7);
});
