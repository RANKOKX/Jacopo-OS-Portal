import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeConditionalRulesV15,
  evaluateConditionalRuleV15,
  normalizeJacopoWorkbookProjectV15,
  encodeJacopoSheetMetadataV15,
  decodeJacopoSheetMetadataV15,
  normalizeJacopoDeckProjectV15,
  normalizeJacopoCaptionProjectV15,
  evaluateJacopoFormulaV15,
  jacopoFormulaToExcelV15
} from '../../studio/modules/v15-workspace.js';

test('règles conditionnelles V15 nettoyées, bornées et sécurisées', () => {
  const rules = sanitizeConditionalRulesV15([[{ operator: 'gte', value: 5, color: '#AABBCC' }, { operator: 'evil', value: 0 }, { operator: 'contains', text: 'ok', color: 'url(javascript:1)' }]], 1);
  assert.deepEqual(rules[0], [
    { operator: 'gte', value: 5, color: '#aabbcc' },
    { operator: 'contains', text: 'ok', color: '#dceaff' }
  ]);
  assert.equal(sanitizeConditionalRulesV15([Array.from({ length: 12 }, () => ({ operator: 'notEmpty' }))], 1)[0].length, 8);
});

test('règles conditionnelles multiples évaluables sans exécuter de code', () => {
  assert.equal(evaluateConditionalRuleV15('12,5', { operator: 'gte', value: 12 }), true);
  assert.equal(evaluateConditionalRuleV15('Jacopo OS', { operator: 'contains', text: 'OS' }), true);
  assert.equal(evaluateConditionalRuleV15('Bonjour', { operator: 'equals', text: 'bonjour' }), true);
  assert.equal(evaluateConditionalRuleV15('  ', { operator: 'notEmpty' }), false);
  assert.equal(evaluateConditionalRuleV15('texte', { operator: 'gte', value: 2 }), false);
});

test('métadonnées XLSX V15 restaurent règles multiples et gardent les métadonnées V14', () => {
  const encoded = encodeJacopoSheetMetadataV15({
    validations: { '0:2:1': { kind: 'liste', values: ['A', 'B'] } },
    conditions: { '0': { operator: 'gte', value: 4 } },
    v15ConditionalRulesBySheet: [[{ operator: 'gte', value: 10, color: '#ffcc00' }, { operator: 'contains', text: 'urgent' }]]
  }, 1);
  const decoded = decodeJacopoSheetMetadataV15(encoded, 1);
  assert.equal(decoded.validations['0:2:1'].kind, 'liste');
  assert.equal(decoded.conditions['0'].value, 4);
  assert.equal(decoded.v15ConditionalRulesBySheet[0].length, 2);
  assert.equal(decoded.v15ConditionalRulesBySheet[0][0].color, '#ffcc00');
});

test('métadonnées V15 tolèrent les anciens blobs V14 et les blobs corrompus', () => {
  const legacy = decodeJacopoSheetMetadataV15(JSON.stringify({ version: 3, validations: {}, conditions: { '0': { operator: 'lte', value: 3 } } }), 2);
  assert.equal(legacy.conditions['0'].value, 3);
  assert.deepEqual(legacy.v15ConditionalRulesBySheet, [[], []]);
  const bad = decodeJacopoSheetMetadataV15('{bad json', 1);
  assert.deepEqual(bad.v15ConditionalRulesBySheet, [[]]);
});

test('projet classeur V14 migre en V15 sans perdre feuilles et règles', () => {
  const project = normalizeJacopoWorkbookProjectV15({
    format: 'jacopo-workbook', version: 2, name: 'Budget',
    sheets: [{ name: 'Dépenses', data: [[10, 20]] }, { name: 'Recettes', data: [[30]] }],
    metadata: { validations: { '0:0:0': { kind: 'nombre', min: 0 } } },
    metadataV15: { conditionalRulesBySheet: [[{ operator: 'gte', value: 10 }], [{ operator: 'notEmpty' }]] }
  });
  assert.equal(project.version, 3);
  assert.equal(project.sheets.length, 2);
  assert.equal(project.metadataV15.conditionalRulesBySheet[1][0].operator, 'notEmpty');
  const reopened = normalizeJacopoWorkbookProjectV15(project);
  assert.equal(reopened.sheets[0].data[0][1], 20);
  assert.equal(reopened.metadataV15.conditionalRulesBySheet[1][0].operator, 'notEmpty');
});

test('présentation V15 conserve notes et transitions des projets antérieurs', () => {
  const deck = normalizeJacopoDeckProjectV15({
    format: 'jacopo-deck', version: 3,
    slides: [{ title: 'Ouverture', body: 'Bonjour', notes: 'À dire', transition: 'zoom' }]
  });
  assert.equal(deck.version, 4);
  assert.equal(deck.slides[0].notes, 'À dire');
  assert.equal(deck.slides[0].transition, 'zoom');
});

test('projet Présentation V4 réouvert conserve notes, transitions et marqueur V15', () => {
  const first = normalizeJacopoDeckProjectV15({ format: 'jacopo-deck', version: 3, name: 'Deck', slides: [{ title: 'Slide', notes: 'Note', transition: 'slide' }] });
  const reopened = normalizeJacopoDeckProjectV15(first);
  assert.equal(reopened.version, 4);
  assert.equal(reopened.metadataV15.editor, 'Jacopo OS Portal V15');
  assert.equal(reopened.slides[0].notes, 'Note');
  assert.equal(reopened.slides[0].transition, 'slide');
});

test('sous-titres V15 conservent les entrées SRT historiques et les limites', () => {
  const captions = normalizeJacopoCaptionProjectV15([{ id: 'a', start: 0, end: 2, text: 'Bonjour' }, { id: 'bad', start: 3, end: 2, text: 'x' }]);
  assert.equal(captions.entries.length, 1);
  assert.equal(captions.entries[0].text, 'Bonjour');
});

test('formules V15 : COUNTIFS, SUMIFS et AVERAGEIFS', () => {
  const grid = [['A', 10, 2], ['B', 20, 4], ['A', 30, 8], ['A', 40, 6]];
  assert.equal(evaluateJacopoFormulaV15('=NB.SI.ENS(A1:A4;"A";C1:C4;">=5")', grid), 2);
  assert.equal(evaluateJacopoFormulaV15('=SOMME.SI.ENS(B1:B4;A1:A4;"A";C1:C4;">=5")', grid), 70);
  assert.equal(evaluateJacopoFormulaV15('=MOYENNE.SI.ENS(B1:B4;A1:A4;"A")', grid), 80 / 3);
});

test('formules V15 : texte, recherche, type et classement', () => {
  const grid = [['  Jacopo   OS  '], ['Jacopo-Jacopo'], ['12,5']];
  assert.equal(evaluateJacopoFormulaV15('=SUPPRESPACE(A1)', grid), 'Jacopo OS');
  assert.equal(evaluateJacopoFormulaV15('=SUBSTITUE(A2;"Jacopo";"J";2)', grid), 'Jacopo-J');
  assert.equal(evaluateJacopoFormulaV15('=CHERCHE("OS";A1)', grid), 12);
  assert.equal(evaluateJacopoFormulaV15('=TROUVE("Jacopo";A2;2)', grid), 8);
  assert.equal(evaluateJacopoFormulaV15('=ESTNUM(12.5)', grid), true);
  assert.equal(evaluateJacopoFormulaV15('=GRANDE.VALEUR(A1:A3;2)', [[1], [9], [4]]), 4);
});

test('formules V15 : formats numériques, arrondis et erreurs', () => {
  assert.equal(evaluateJacopoFormulaV15('=TEXTE(0.125;"0,0%")', []), '12,5%');
  assert.equal(evaluateJacopoFormulaV15('=PLANCHER(13;5)', []), 10);
  assert.equal(evaluateJacopoFormulaV15('=PLAFOND(13;5)', []), 15);
  assert.equal(evaluateJacopoFormulaV15('=ARRONDI.AU.MULTIPLE(13;5)', []), 15);
  assert.equal(evaluateJacopoFormulaV15('=NB.SI.ENS(A1:A2;">0";B1:B3;">0")', [[1, 1], [2, 2]]), '#VALUE!');
});

test('conversion des formules V15 vers les noms Excel', () => {
  assert.equal(jacopoFormulaToExcelV15('=SOMME.SI.ENS(B1:B4;A1:A4;"A")'), '=SUMIFS(B1:B4,A1:A4,"A")');
  assert.equal(jacopoFormulaToExcelV15('=SUBSTITUE(A1;"a";"b")'), '=SUBSTITUTE(A1,"a","b")');
});
