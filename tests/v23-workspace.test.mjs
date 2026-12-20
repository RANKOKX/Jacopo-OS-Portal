import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V23_VERSION,
  parseJacopoCellAddressV23,
  parseJacopoRangeV23,
  parseJacopoDelimitedV23,
  analyseJacopoRangeV23,
  serialiseJacopoCsvV23
} from '../assets/v23-workspace.js';

const LF = String.fromCharCode(10);
const CRLF = String.fromCharCode(13, 10);

test('la version de la couche V23 est explicite', () => {
  assert.equal(JACOPO_V23_VERSION, '23.0');
});

test('les adresses A1 sont converties en coordonnées zéro-indexées', () => {
  assert.deepEqual(parseJacopoCellAddressV23('A1'), { row: 0, column: 0 });
  assert.deepEqual(parseJacopoCellAddressV23('$AB$12'), { row: 11, column: 27 });
  assert.equal(parseJacopoCellAddressV23('A0'), null);
  assert.equal(parseJacopoCellAddressV23('A10001'), null);
  assert.equal(parseJacopoCellAddressV23('GRI1'), null);
});

test('les plages sont validées et limitées', () => {
  assert.deepEqual(parseJacopoRangeV23('B2:D4'), {
    start: { row: 1, column: 1 }, end: { row: 3, column: 3 }
  });
  assert.deepEqual(parseJacopoRangeV23('C3'), {
    start: { row: 2, column: 2 }, end: { row: 2, column: 2 }
  });
  assert.equal(parseJacopoRangeV23('D4:B2'), null);
  assert.equal(parseJacopoRangeV23('A1:XFD1048576'), null);
  assert.equal(parseJacopoRangeV23('A1:B250001'), null);
});

test('le parseur CSV gère séparateurs, guillemets, séparateurs doublés et CRLF', () => {
  const csv = ['Nom;Ville;Note', '"Dupont; Alice";Paris;"a dit ""bonjour"""', 'Martin;Lyon;18'].join(CRLF);
  assert.deepEqual(parseJacopoDelimitedV23(csv), [
    ['Nom', 'Ville', 'Note'],
    ['Dupont; Alice', 'Paris', 'a dit "bonjour"'],
    ['Martin', 'Lyon', '18']
  ]);
});

test('le parseur CSV conserve les retours à la ligne dans les cellules citées', () => {
  const source = `Nom,Commentaire${LF}"Équipe A","Ligne 1${LF}Ligne 2"`;
  assert.deepEqual(parseJacopoDelimitedV23(source), [
    ['Nom', 'Commentaire'],
    ['Équipe A', `Ligne 1${LF}Ligne 2`]
  ]);
});

test('le parseur TSV détecte les tabulations et complète les lignes', () => {
  const source = ['A\tB\tC', '1\t2', '3\t4\t5'].join(LF);
  assert.deepEqual(parseJacopoDelimitedV23(source), [
    ['A', 'B', 'C'],
    ['1', '2', ''],
    ['3', '4', '5']
  ]);
});

test('l’analyse de plage calcule les statistiques et isole les formules', () => {
  const result = analyseJacopoRangeV23([
    [1, '2', '=SOMME(A1:A2)'],
    [3, '', 'texte']
  ]);
  assert.equal(result.total, 6);
  assert.equal(result.filled, 5);
  assert.equal(result.empty, 1);
  assert.equal(result.formulas, 1);
  assert.equal(result.text, 1);
  assert.equal(result.numeric, 3);
  assert.equal(result.sum, 6);
  assert.equal(result.mean, 2);
  assert.equal(result.median, 2);
  assert.equal(result.min, 1);
  assert.equal(result.max, 3);
  assert.ok(Math.abs(result.standardDeviation - Math.sqrt(2 / 3)) < 1e-12);
});

test('une plage sans nombres ne produit pas de valeurs statistiques trompeuses', () => {
  const result = analyseJacopoRangeV23([['texte', '=A1', '']]);
  assert.equal(result.numeric, 0);
  assert.equal(result.sum, 0);
  assert.equal(result.mean, null);
  assert.equal(result.median, null);
  assert.equal(result.standardDeviation, null);
});

test('l’export CSV protège les cellules interprétables comme formules', () => {
  const csv = serialiseJacopoCsvV23([['nom', 'valeur'], ['=1+1', 'A;B'], ['texte avec "guillemets"', 'ok']]);
  assert.match(csv, /'=1\+1/);
  assert.match(csv, /"A;B"/);
  assert.match(csv, /"texte avec ""guillemets"""/);
});

test('l’export CSV préserve les retours à la ligne dans une cellule citée', () => {
  const csv = serialiseJacopoCsvV23([['Titre'], [`ligne 1${LF}ligne 2`]]);
  assert.match(csv, /"ligne 1[\s\S]*ligne 2"/);
});

test('la détection du séparateur ignore les virgules à l’intérieur des champs cités', () => {
  const source = 'Nom;Description;Prix' + LF + 'Objet;"bleu, gris";12';
  assert.deepEqual(parseJacopoDelimitedV23(source), [
    ['Nom', 'Description', 'Prix'],
    ['Objet', 'bleu, gris', '12']
  ]);
});

test('le parseur CSV rejette les guillemets incomplets et inattendus', () => {
  assert.throws(() => parseJacopoDelimitedV23('Nom;Note' + LF + 'Alice;"incomplet'), /non terminé/);
  assert.throws(() => parseJacopoDelimitedV23('Al"ice;Paris'), /inattendu/);
  assert.throws(() => parseJacopoDelimitedV23('"Alice"x;Paris'), /Texte inattendu/);
});
