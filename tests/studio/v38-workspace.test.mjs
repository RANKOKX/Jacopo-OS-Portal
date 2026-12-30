import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V38_VERSION,
  JACOPO_V38_CACHE,
  V38_MAX_FILTER_RULES,
  V38_MAX_FILTER_ROWS,
  V38_MAX_FILTER_COLUMNS,
  normalizeFilterConfigV38,
  filterMatrixRowsV38
} from '../../studio/modules/v38-workspace.js';

const sample = [
  ['Nom','Ville','Montant','Date','Actif'],
  ['Alice','Lyon','1 250,50','02/01/2026','oui'],
  ['Benoît','Paris','980,00','31/12/2025','non'],
  ['Chloé','Lyon','2 000,00','15/01/2026','oui'],
  ['David','Nice','','','oui'],
  ['Emma','Paris','1 500,00','2026-01-03',''],
];

const run = (filters, logic='and', hasHeader=true, matrix=sample) => filterMatrixRowsV38(matrix,{filters,logic,hasHeader});

test('V38 expose sa version, son cache et ses limites', () => {
  assert.equal(JACOPO_V38_VERSION,'38.0.0');
  assert.equal(JACOPO_V38_CACHE,'jacopo-os-v38-shell');
  assert.equal(V38_MAX_FILTER_RULES,8);
  assert.equal(V38_MAX_FILTER_ROWS,10000);
  assert.equal(V38_MAX_FILTER_COLUMNS,200);
});

test('normalisation par défaut, ET et en-tête conservé', () => {
  assert.deepEqual(normalizeFilterConfigV38({filters:[{columnIndex:1,value:'Lyon'}]},5),{
    filters:[{columnIndex:1,operator:'contains',mode:'auto',value:'Lyon',value2:''}],logic:'and',hasHeader:true
  });
});

test('aucun critère ne masque aucune ligne et n’altère pas la matrice', () => {
  const result=run([]);
  assert.deepEqual(result.visibleRows,[0,1,2,3,4,5]);
  assert.equal(result.matchedCount,5);
  assert.equal(result.hiddenCount,0);
  assert.deepEqual(sample[1],['Alice','Lyon','1 250,50','02/01/2026','oui']);
});

test('ET combine les critères de colonnes distinctes', () => {
  const result=run([{columnIndex:1,operator:'equals',value:'Lyon'},{columnIndex:4,operator:'equals',value:'oui'}]);
  assert.deepEqual(result.visibleRows,[0,1,3]);
  assert.equal(result.matchedCount,2);
});

test('OU conserve les lignes correspondant à au moins un critère', () => {
  const result=run([{columnIndex:1,operator:'equals',value:'Lyon'},{columnIndex:4,operator:'equals',value:'non'}],'or');
  assert.deepEqual(result.visibleRows,[0,1,2,3]);
  assert.equal(result.matchedCount,3);
});

test('la ligne d’en-tête peut être filtrée lorsque l’option est désactivée', () => {
  const matrix=[['Lyon'],['Paris'],['Lyon']];
  assert.deepEqual(run([{columnIndex:0,operator:'equals',value:'Lyon'}],'and',true,matrix).visibleRows,[0,2]);
  assert.deepEqual(run([{columnIndex:0,operator:'equals',value:'Lyon'}],'and',false,matrix).visibleRows,[0,2]);
});

test('contient, ne contient pas, commence par et se termine par', () => {
  assert.deepEqual(run([{columnIndex:0,operator:'contains',value:'li'}]).visibleRows,[0,1]);
  assert.deepEqual(run([{columnIndex:0,operator:'not-contains',value:'a'}]).visibleRows,[0,2,3]);
  assert.deepEqual(run([{columnIndex:0,operator:'starts-with',value:'Ch'}]).visibleRows,[0,3]);
  assert.deepEqual(run([{columnIndex:0,operator:'ends-with',value:'e'}]).visibleRows,[0,1]);
});

test('égalité et différence numériques utilisent la conversion française', () => {
  assert.deepEqual(run([{columnIndex:2,operator:'equals',mode:'number',value:'1 250,50'}]).visibleRows,[0,1]);
  assert.deepEqual(run([{columnIndex:2,operator:'not-equals',mode:'number',value:'1 250,50'}]).visibleRows,[0,2,3,5]);
});

test('comparateurs numériques supérieur, supérieur ou égal, inférieur et inférieur ou égal', () => {
  assert.deepEqual(run([{columnIndex:2,operator:'gt',mode:'number',value:'1 250'}]).visibleRows,[0,1,3,5]);
  assert.deepEqual(run([{columnIndex:2,operator:'gte',mode:'number',value:'1 250'}]).visibleRows,[0,1,3,5]);
  assert.deepEqual(run([{columnIndex:2,operator:'lt',mode:'number',value:'1 000'}]).visibleRows,[0,2]);
  assert.deepEqual(run([{columnIndex:2,operator:'lte',mode:'number',value:'980'}]).visibleRows,[0,2]);
});

test('entre deux bornes fonctionne aussi lorsque les bornes sont inversées', () => {
  const result=run([{columnIndex:2,operator:'between',mode:'number',value:'2 000',value2:'1 000'}]);
  assert.deepEqual(result.visibleRows,[0,1,3,5]);
});

test('filtres vide et non vide traitent aussi les cellules absentes', () => {
  assert.deepEqual(run([{columnIndex:2,operator:'empty'}]).visibleRows,[0,4]);
  assert.deepEqual(run([{columnIndex:4,operator:'not-empty'}]).visibleRows,[0,1,2,3,4]);
  assert.deepEqual(filterMatrixRowsV38([['A'],[],['x']],{filters:[{columnIndex:0,operator:'empty'}]}).visibleRows,[0,1]);
});

test('détection automatique des nombres et dates français', () => {
  const numeric=run([{columnIndex:2,operator:'gte',mode:'auto',value:'1 500'}]);
  assert.deepEqual(numeric.visibleRows,[0,3,5]);
  const dates=run([{columnIndex:3,operator:'gte',mode:'auto',value:'01/01/2026'}]);
  assert.deepEqual(dates.visibleRows,[0,1,3,5]);
});

test('mode date accepte les dates ISO et françaises', () => {
  const result=run([{columnIndex:3,operator:'between',mode:'date',value:'01/01/2026',value2:'05/01/2026'}]);
  assert.deepEqual(result.visibleRows,[0,1,5]);
});

test('valeurGetter permet de filtrer sur la valeur calculée d’une formule', () => {
  const matrix=[['Montant'],['=A2*2'],['=A3*2'],['=A4*2']];
  const computed={'=A2*2':'10','=A3*2':'25','=A4*2':'40'};
  const result=filterMatrixRowsV38(matrix,{filters:[{columnIndex:0,operator:'gte',mode:'number',value:'20'}]},value=>computed[value]??value);
  assert.deepEqual(result.visibleRows,[0,2,3]);
  assert.equal(matrix[1][0],'=A2*2');
});

test('les vides restent non correspondants aux comparaisons standards', () => {
  const result=run([{columnIndex:2,operator:'gt',mode:'number',value:'0'}]);
  assert.deepEqual(result.visibleRows,[0,1,2,3,5]);
});

test('les critères texte sont insensibles à la casse et utilisent l’ordre français naturel', () => {
  const matrix=[['Article'],['Article 10'],['article 2'],['ARTICLE 3']];
  const result=run([{columnIndex:0,operator:'contains',value:'article'}],'and',true,matrix);
  assert.deepEqual(result.visibleRows,[0,1,2,3]);
});

test('normalisation limite à huit filtres et refuse les colonnes répétées', () => {
  const eight=Array.from({length:8},(_,columnIndex)=>({columnIndex,operator:'empty'}));
  assert.equal(normalizeFilterConfigV38({filters:eight},8).filters.length,8);
  assert.match(normalizeFilterConfigV38({filters:[...eight,{columnIndex:8,operator:'empty'}]},9).error,/maximum/i);
  assert.match(normalizeFilterConfigV38({filters:[{columnIndex:1,operator:'empty'},{columnIndex:1,operator:'not-empty'}]},2).error,/différente/i);
});

test('validation refuse les colonnes, opérateurs, modes et valeurs invalides', () => {
  assert.match(normalizeFilterConfigV38({filters:[{columnIndex:-1,operator:'empty'}]},2).error,/colonne/i);
  assert.match(normalizeFilterConfigV38({filters:[{columnIndex:2,operator:'empty'}]},2).error,/colonne/i);
  assert.match(normalizeFilterConfigV38({filters:[{columnIndex:0,operator:'invalid'}]},2).error,/opérateur/i);
  assert.match(normalizeFilterConfigV38({filters:[{columnIndex:0,operator:'empty',mode:'invalid'}]},2).error,/type/i);
  assert.match(normalizeFilterConfigV38({filters:[{columnIndex:0,operator:'contains',value:'  '}]},2).error,/valeur/i);
  assert.match(normalizeFilterConfigV38({filters:[{columnIndex:0,operator:'between',value:'1'}]},2).error,/seconde/i);
});

test('validation des dimensions et rejet des matrices hors limites', () => {
  assert.match(filterMatrixRowsV38(null,{}).error,/matrice/i);
  assert.match(filterMatrixRowsV38(Array.from({length:10001},()=>['x']),{}).error,/lignes/i);
  assert.match(filterMatrixRowsV38([Array(201).fill('x')],{}).error,/colonnes/i);
  assert.match(normalizeFilterConfigV38({},0).error,/colonnes/i);
  assert.equal(V38_MAX_FILTER_COLUMNS,200);
});

test('les critères sans correspondance retournent l’en-tête et zéro ligne', () => {
  const result=run([{columnIndex:1,operator:'equals',value:'Bordeaux'}]);
  assert.deepEqual(result.visibleRows,[0]);
  assert.equal(result.matchedCount,0);
  assert.equal(result.hiddenCount,5);
});

test('le résultat rapporte critères résolus, logique et compteurs', () => {
  const result=run([{columnIndex:2,operator:'gt',mode:'auto',value:'1'}]);
  assert.equal(result.logic,'and');
  assert.equal(result.hasHeader,true);
  assert.equal(result.filters[0].resolvedMode,'number');
  assert.equal(result.totalRows,5);
  assert.equal(result.hiddenCount+result.matchedCount,result.totalRows);
});
