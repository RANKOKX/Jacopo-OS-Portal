import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V19_VERSION,
  JACOPO_V19_CACHE,
  evaluateJacopoFormulaV19,
  jacopoFormulaToExcelV19,
  resolveWorkspaceShortcutV19,
  workspaceShortcutCatalogV19,
  workspaceShortcutDefinitionsV19
} from '../../studio/modules/v19-workspace.js';
import { evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from '../../studio/modules/v15-workspace.js';

const evaluate = (formula, grid) => evaluateJacopoFormulaV19(formula, grid, evaluateJacopoFormulaV15);

test('V19 : version et cache dédiés', () => {
  assert.equal(JACOPO_V19_VERSION, '19.0.0');
  assert.equal(JACOPO_V19_CACHE, 'jacopo-os-v19-shell');
});

test('RECHERCHEV exact : renvoie la colonne demandée', () => {
  const grid = [['Code', 'Article', 'Prix'], ['A01', 'Clavier', 49], ['A02', 'Souris', 19], ['A03', 'Écran', 199]];
  assert.equal(evaluate('=RECHERCHEV("A02";A1:C4;3;FAUX)', grid), 19);
});

test('RECHERCHEV approximate : sélectionne la plus grande clé inférieure ou égale', () => {
  const grid = [['Seuil', 'Tarif'], [0, 5], [10, 8], [20, 12], [30, 18]];
  assert.equal(evaluate('=RECHERCHEV(24;A2:B5;2;VRAI)', grid), 12);
});

test('RECHERCHEV : le mode exact est appliqué lorsque le quatrième argument est FAUX', () => {
  const grid = [['A', 1], ['C', 3], ['E', 5]];
  assert.equal(evaluate('=RECHERCHEV("D";A1:B3;2;FAUX)', grid), '#N/A');
});

test('RECHERCHEV : le quatrième argument peut provenir d’une cellule', () => {
  const grid = [['Code', 'Valeur'], ['A', 10], ['C', 30], ['E', 50], ['FAUX']];
  assert.equal(evaluate('=RECHERCHEV("C";A1:B3;2;A4)', grid), 30);
});

test('RECHERCHEH exact : recherche dans la première ligne', () => {
  const grid = [['Code', 'A01', 'A02'], ['Article', 'Clavier', 'Souris'], ['Prix', 49, 19]];
  assert.equal(evaluate('=RECHERCHEH("A02";A1:C3;3;FAUX)', grid), 19);
});

test('INDEX : lit une cellule dans une plage bornée', () => {
  const grid = [['Nom', 'Total'], ['Alice', 10], ['Bob', 25], ['Chloé', 30]];
  assert.equal(evaluate('=INDEX(B2:B4;2)', grid), 25);
  assert.equal(evaluate('=INDEX(A1:B4;3;2)', grid), 25);
});

test('EQUIV : renvoie la position relative exacte', () => {
  const grid = [['A', 'B', 'C'], ['Pommes', 4, 10], ['Poires', 3, 8]];
  assert.equal(evaluate('=EQUIV("Poires";A1:A3;0)', grid), 3);
  assert.equal(evaluate('=MATCH("B";A1:C1;0)', grid), 2);
});

test('INDEX et EQUIV imbriqués : combinaison de recherche de type Excel', () => {
  const grid = [['Nom', 'Montant'], ['Alice', 12], ['Bob', 28], ['Chloé', 35]];
  assert.equal(evaluate('=INDEX(B2:B4;EQUIV("Bob";A2:A4;0))', grid), 28);
});

test('formules V19 : lit les valeurs calculées des cellules référencées', () => {
  const grid = [['Code', 'Prix'], ['A01', '=10+2'], ['A02', '=SOMME(8;9)']];
  assert.equal(evaluate('=RECHERCHEV("A02";A1:B3;2;FAUX)', grid), 17);
});

test('formules V19 : références invalides et plages trop grandes restent contrôlées', () => {
  const grid = [['A', 'B'], [1, 2]];
  assert.equal(evaluate('=INDEX(A1:B2;3;1)', grid), '#REF!');
  assert.equal(evaluate('=RECHERCHEV(1;A1:GR10000;2;FAUX)', grid), '#REF!');
});

test('RECHERCHEV/RECHERCHEH : indices non numériques renvoient une erreur de référence', () => {
  const grid = [['A', 1], ['B', 2]];
  assert.equal(evaluate('=RECHERCHEV("A";A1:B2;"x";FAUX)', grid), '#REF!');
  assert.equal(evaluate('=RECHERCHEH("A";A1:B2;"x";FAUX)', grid), '#REF!');
});

test('formules V19 : appels historiques continuent vers l’évaluateur sécurisé V15', () => {
  const grid = [[2, 3], ['=SOMME(A1:B1)', '=SI(A1=2;"Oui";"Non")']];
  assert.equal(evaluate('=SOMME(A1:B1)', grid), 5);
  assert.equal(evaluate('=SI(A1=2;"Oui";"Non")', grid), 'Oui');
});

test('formules V19 : syntaxe de fonction incomplète délègue sans exécuter de code', () => {
  assert.equal(evaluate('=RECHERCHEV(', [[1, 2]]), '#FORMULE?');
  assert.equal(evaluate('=globalThis.alert(1)', [[1]]), '#NOM?');
});

test('formules V19 : les références circulaires sont signalées', () => {
  const grid = [['=INDEX(A1:A1;1)']];
  assert.equal(evaluate('=INDEX(A1:A1;1)', grid), '#CYCLE!');
});

test('EQUIV approximatif : trouve la meilleure clé inférieure dans une liste croissante', () => {
  const grid = [[0], [10], [20], [30]];
  assert.equal(evaluate('=EQUIV(24;A1:A4;1)', grid), 3);
});

test('EQUIV approximatif descendant : respecte le mode -1', () => {
  const grid = [[30], [20], [10], [0]];
  assert.equal(evaluate('=EQUIV(15;A1:A4;-1)', grid), 2);
});

test('export Excel : traduit les fonctions V19 et conserve les textes entre guillemets', () => {
  const source = '=RECHERCHEV("RECHERCHEV";A1:B3;2;FAUX)+EQUIV("x";A1:A3;0)';
  assert.equal(jacopoFormulaToExcelV19(source), '=VLOOKUP("RECHERCHEV",A1:B3,2,FALSE)+MATCH("x",A1:A3,0)');
});

test('export XLSX : le formateur V15 est intégré avant la conversion des alias V19', () => {
  const source = '=SOMME(A1:A2)+RECHERCHEV("A";A1:B2;2;FAUX)';
  assert.equal(jacopoFormulaToExcelV19(source, jacopoFormulaToExcelV15), '=SUM(A1:A2)+VLOOKUP("A",A1:B2,2,FALSE)');
});

test('export Excel : conserve les formules sans fonction V19', () => {
  assert.equal(jacopoFormulaToExcelV19('=SUM(A1;A2)'), '=SUM(A1,A2)');
  assert.equal(jacopoFormulaToExcelV19('valeur'), 'valeur');
});

test('raccourcis : Ctrl et Command sont reconnus seulement si le bouton existe', () => {
  assert.equal(resolveWorkspaceShortcutV19({ key: 's', ctrlKey: true }, ['save']), 'save');
  assert.equal(resolveWorkspaceShortcutV19({ key: 'o', metaKey: true }, ['open']), 'open');
  assert.equal(resolveWorkspaceShortcutV19({ key: 's', ctrlKey: true }, []), null);
});

test('raccourcis : impression et création respectent la touche Maj', () => {
  assert.equal(resolveWorkspaceShortcutV19({ key: 'p', ctrlKey: true }, ['print']), 'print');
  assert.equal(resolveWorkspaceShortcutV19({ key: 'n', ctrlKey: true }, ['new']), 'new');
  assert.equal(resolveWorkspaceShortcutV19({ key: 'N', ctrlKey: true, shiftKey: true }, ['new']), null);
});

test('raccourcis : annuler et rétablir acceptent les variantes usuelles', () => {
  assert.equal(resolveWorkspaceShortcutV19({ key: 'z', ctrlKey: true }, ['undo']), 'undo');
  assert.equal(resolveWorkspaceShortcutV19({ key: 'z', metaKey: true, shiftKey: true }, ['redo']), 'redo');
  assert.equal(resolveWorkspaceShortcutV19({ key: 'y', ctrlKey: true }, ['redo']), 'redo');
});

test('raccourcis : Alt et combinaisons non reconnues sont ignorées', () => {
  assert.equal(resolveWorkspaceShortcutV19({ key: 's', ctrlKey: true, altKey: true }, ['save']), null);
  assert.equal(resolveWorkspaceShortcutV19({ key: 's' }, ['save']), null);
  assert.equal(resolveWorkspaceShortcutV19({ key: 'x', ctrlKey: true }, ['save']), null);
});

test('catalogue raccourcis : ne montre que les actions existantes dans l’app active', () => {
  const catalog = workspaceShortcutCatalogV19(['save', 'undo'], 'mac');
  assert.deepEqual(catalog.map(item => item.id), ['palette', 'save', 'undo']);
  assert.equal(catalog[0].keys, '⌘ ⇧ K');
  assert.equal(catalog[1].keys, '⌘ + S');
  assert.equal(catalog[2].keys, '⌘ + Z');
});

test('catalogue raccourcis : format Windows/Linux et redo', () => {
  const catalog = workspaceShortcutCatalogV19(['redo'], 'other');
  assert.equal(catalog[1].keys, 'Ctrl + Maj + Z / Ctrl + Y');
  assert.equal(workspaceShortcutDefinitionsV19().length, 6);
});
