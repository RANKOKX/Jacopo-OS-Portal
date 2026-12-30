import test from 'node:test';
import assert from 'node:assert/strict';
import {
  encodeJacopoSheetMetadataV13,
  decodeJacopoSheetMetadataV13,
  normalizeJacopoWorkbookProjectV13,
  normalizeJacopoDeckProjectV13,
  normalizeJacopoCaptionProjectV13,
  evaluateJacopoFormulaV13,
  jacopoFormulaToExcelV13
} from '../../studio/modules/v13-workspace.js';

test('métadonnées V13 conservent validations, conditions, styles et volets', () => {
  const packed = encodeJacopoSheetMetadataV13({
    validations: {'0:2:1': {kind:'liste', values:['Oui','Non']}},
    conditions: {'0': {operator:'gte', value:5}},
    cellStyles: {'0:2:1': {background:'#f0f0f0', bold:true, format:'currency'}},
    frozenColumns: 1
  });
  const result = decodeJacopoSheetMetadataV13(packed);
  assert.equal(result.version, 2);
  assert.equal(result.validations['0:2:1'].kind, 'liste');
  assert.equal(result.conditions['0'].value, 5);
  assert.equal(result.cellStyles['0:2:1'].bold, true);
  assert.equal(result.frozenColumns, 1);
});

test('métadonnées V12 et V1 restent lisibles', () => {
  const old = decodeJacopoSheetMetadataV13(JSON.stringify({
    version: 1, validations: {'0:0:0': {kind:'nombre', min:1}}, conditions: {'0': {operator:'gte', value:4}}
  }));
  assert.equal(old.validations['0:0:0'].min, 1);
  assert.equal(old.conditions['0'].value, 4);
  assert.deepEqual(old.cellStyles, {});
});

test('métadonnées ignorent clés et règles importées malformées', () => {
  const result = decodeJacopoSheetMetadataV13(JSON.stringify({
    validations: {'0:1:1': {kind:'nombre', min:10, max:2}, 'constructor': {kind:'date'}, '0:2:2': {kind:'liste', values:['A','B']}},
    conditions: {'0': {operator:'gte', value:'5'}, '__proto__': {operator:'contains', text:'x'}}
  }));
  assert.deepEqual(result.validations, {'0:2:2': {kind:'liste', values:['A','B']}});
  assert.deepEqual(result.conditions, {'0': {operator:'gte', value:5}});
});

test('styles non sûrs ignorés', () => {
  const result = decodeJacopoSheetMetadataV13(JSON.stringify({
    cellStyles: {'0:0:0': {background:'url(javascript:alert(1))', bold:'yes', format:'bad'}}
  }));
  assert.deepEqual(result.cellStyles, {});
});

test('formules arithmétiques et références relatives', () => {
  const grid = [[2,3,5,'Jacopo'],[4,6,10,'OS'],[10,2,12,'Portal']];
  assert.equal(evaluateJacopoFormulaV13('=A1+B1*2', grid), 8);
  assert.equal(evaluateJacopoFormulaV13('=SOMME(A1:C1)', grid), 10);
  assert.equal(evaluateJacopoFormulaV13('=MOYENNE(A1:C1)', grid), 10/3);
});

test('fonctions conditionnelles COUNTIF, SUMIF et AVERAGEIF', () => {
  const grid = [[2,10],[4,20],[8,30]];
  assert.equal(evaluateJacopoFormulaV13('=NB.SI(A1:A3;">=4")', grid), 2);
  assert.equal(evaluateJacopoFormulaV13('=SOMME.SI(A1:A3;">=4";B1:B3)', grid), 50);
  assert.equal(evaluateJacopoFormulaV13('=MOYENNE.SI(A1:A3;">=4";B1:B3)', grid), 25);
});

test('fonctions textuelles, logiques et mathématiques', () => {
  const grid = [['Jacopo'],['OS'],[3.14159]];
  assert.equal(evaluateJacopoFormulaV13('=CONCATENER(A1;" ";A2)', grid), 'Jacopo OS');
  assert.equal(evaluateJacopoFormulaV13('=GAUCHE(A1;3)', grid), 'Jac');
  assert.equal(evaluateJacopoFormulaV13('=DROITE(A1;3)', grid), 'opo');
  assert.equal(evaluateJacopoFormulaV13('=GAUCHE(A1;0)', grid), '');
  assert.equal(evaluateJacopoFormulaV13('=DROITE(A1;0)', grid), '');
  assert.equal(evaluateJacopoFormulaV13('=NBCAR(A1)', grid), 6);
  assert.equal(evaluateJacopoFormulaV13('=ARRONDI(A3;2)', grid), 3.14);
  assert.equal(evaluateJacopoFormulaV13('=RACINE(81)', grid), 9);
  assert.equal(evaluateJacopoFormulaV13('=SI(2>1;"OK";"NON")', grid), 'OK');
});

test('erreurs explicites et références cycliques', () => {
  assert.equal(evaluateJacopoFormulaV13('=1/0', []), '#DIV/0!');
  assert.equal(evaluateJacopoFormulaV13('=A1', [['=A1']]), '#CYCLE!');
  assert.equal(evaluateJacopoFormulaV13('=SOMME(A1:A1)', [['=SOMME(A1:A1)']]), '#CYCLE!');
});

test('une formule hostile n’est jamais exécutée', () => {
  assert.equal(evaluateJacopoFormulaV13('=GLOBALTHIS.ALERT(1)', []), '#NOM?');
  assert.equal(evaluateJacopoFormulaV13('=IMPORTXML("https://example.com";"//a")', []), '#NOM?');
});

test('conversion des noms de fonctions françaises vers XLSX', () => {
  assert.equal(
    jacopoFormulaToExcelV13('=SOMME.SI(A1:A5;">0";B1:B5)'),
    '=SUMIF(A1:A5,">0",B1:B5)'
  );
  assert.equal(jacopoFormulaToExcelV13('=CONCATENER(A1;"!;SOMME(")'), '=CONCATENATE(A1,"!;SOMME(")');
  assert.equal(jacopoFormulaToExcelV13('=ET(A1>0;OU(B1>0;NON(C1=0)))'), '=AND(A1>0,OR(B1>0,NOT(C1=0)))');
});

test('projet .jbook.json normalisé et préserve cellules et règles', () => {
  const project = normalizeJacopoWorkbookProjectV13({
    format:'jacopo-workbook', name:'Budget',
    sheets:[{name:'Budget',data:[[100,200],['=SOMME(A1:B1)']]}],
    metadata:{validations:{'0:0:0':{kind:'nombre',min:0}},frozenColumns:1}
  });
  assert.equal(project.sheets[0].data[1][0], '=SOMME(A1:B1)');
  assert.equal(project.metadata.frozenColumns, 1);
  assert.equal(project.name, 'Budget');
});

test('limites projet classeur', () => {
  assert.throws(() => normalizeJacopoWorkbookProjectV13({format:'jacopo-workbook',sheets:[]}), /1 à 60/);
  assert.throws(() => normalizeJacopoWorkbookProjectV13({format:'jacopo-workbook',sheets:Array.from({length:61},(_,i)=>({name:`F${i}`,data:[['x']]}))}), /1 à 60/);
});

test('projet présentation V1/V2 migré en V3 sans perdre transitions et notes', () => {
  const project = normalizeJacopoDeckProjectV13({
    format:'jacopo-deck', version:2,
    slides:[{title:'Intro',body:'Bonjour',notes:'Note présentateur',transition:'slide',background:'#112233'}]
  });
  assert.equal(project.version, 3);
  assert.equal(project.slides[0].transition, 'slide');
  assert.equal(project.slides[0].notes, 'Note présentateur');
  assert.equal(project.slides[0].background, '#112233');
});

test('transition non reconnue remplacée avec un fallback sûr', () => {
  const project = normalizeJacopoDeckProjectV13({format:'jacopo-deck',slides:[{transition:'script'}]});
  assert.equal(project.slides[0].transition, 'fade');
});

test('sous-titres V13 triés, bornés et nettoyés', () => {
  const project = normalizeJacopoCaptionProjectV13([
    {id:'later',start:3,end:4,text:'Après'},
    {id:'first',start:0,end:2,text:'Avant'},
    {id:'bad',start:5,end:4,text:'Invalide'}
  ]);
  assert.equal(project.entries.length, 2);
  assert.equal(project.entries[0].id, 'first');
});

test('normalisation des sous-titres accepte le tableau V12', () => {
  const project = normalizeJacopoCaptionProjectV13([{id:'old',start:1,end:2,text:'V12'}]);
  assert.equal(project.entries[0].text, 'V12');
});

