import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V17_VERSION,
  JACOPO_V17_CACHE,
  V17_APPLICATIONS,
  normalizeWorkspaceCommandsV17,
  searchWorkspaceCommandsV17,
  formatWorkspaceDiagnosticsV17,
  normalizeWorkspaceDiagnosticsV17
} from '../../studio/modules/v17-workspace.js';

test('V17 : version et cache ont un identifiant unique', () => {
  assert.equal(JACOPO_V17_VERSION, '17.0.0');
  assert.equal(JACOPO_V17_CACHE, 'jacopo-os-v17-shell');
});

test('catalogue V17 : les 21 applications demandées sont présentes sans doublon', () => {
  assert.equal(V17_APPLICATIONS.length, 21);
  assert.equal(new Set(V17_APPLICATIONS.map(item => item.id)).size, 21);
  for (const item of V17_APPLICATIONS) {
    assert.ok(item.id && item.name && item.category);
    assert.ok(Array.isArray(item.aliases));
  }
});

test('normalisation : rejette les entrées invalides et dédoublonne les identifiants', () => {
  const result = normalizeWorkspaceCommandsV17([
    null,
    { id: 'a', title: 'Une commande', type: 'action', action: () => true },
    { id: 'a', title: 'Doublon' },
    { id: '', title: 'Sans identifiant' },
    { id: 'b', title: `  Document${String.fromCharCode(10)} récent  `, type: 'document', keywords: [' fichier ', null] }
  ]);
  assert.equal(result.length, 2);
  assert.equal(result[1].title, 'Document récent');
  assert.deepEqual(result[1].keywords, ['fichier']);
});

test('normalisation : borne le nombre de commandes et les champs', () => {
  const source = Array.from({ length: 10 }, (_, index) => ({ id: `c${index}`, title: `Commande ${index}` }));
  assert.equal(normalizeWorkspaceCommandsV17(source, 3).length, 3);
  assert.equal(normalizeWorkspaceCommandsV17([{ id: 'x'.repeat(200), title: 'Titre' }])[0].id.length, 100);
});

test('recherche : correspondance exacte et préfixe prioritaires', () => {
  const commands = [
    { id: '1', title: 'Ouvrir la feuille de calcul', keywords: ['tableur'] },
    { id: '2', title: 'Tableur', keywords: ['excel'] },
    { id: '3', title: 'Présentation', keywords: ['diaporama'] }
  ];
  assert.equal(searchWorkspaceCommandsV17(commands, 'tableur')[0].id, '2');
});

test('recherche : ignore les accents et respecte les mots-clés', () => {
  const commands = [{ id: '1', title: 'Réglages', keywords: ['apparence'] }, { id: '2', title: 'Notes' }];
  assert.equal(searchWorkspaceCommandsV17(commands, 'reglages')[0].id, '1');
  assert.equal(searchWorkspaceCommandsV17(commands, 'apparence')[0].id, '1');
});

test('recherche : gère plusieurs termes et limite les résultats', () => {
  const commands = [
    { id: '1', title: 'Ouvrir les notes récentes', keywords: ['notes', 'documents'] },
    { id: '2', title: 'Notes', keywords: ['bloc-notes'] },
    { id: '3', title: 'Météo' }
  ];
  const multi = searchWorkspaceCommandsV17(commands, 'notes recentes');
  assert.equal(multi[0].id, '1');
  assert.equal(multi.length, 2);
  assert.equal(searchWorkspaceCommandsV17(commands, 'notes', 1).length, 1);
});

test('recherche : exclut les commandes désactivées et renvoie vide sans correspondance', () => {
  const commands = [{ id: '1', title: 'Privé', disabled: true }, { id: '2', title: 'Calculatrice' }];
  assert.equal(searchWorkspaceCommandsV17(commands, 'prive').length, 0);
  assert.equal(searchWorkspaceCommandsV17(commands, 'aucun resultat').length, 0);
});

test('diagnostic : ne présente que des champs autorisés et normalisés', () => {
  const report = normalizeWorkspaceDiagnosticsV17({ version: '17.0.0', account: 'Connectée', secret: 'ne pas exposer' });
  assert.equal(report.version, '17.0.0');
  assert.equal(report.account, 'Connectée');
  assert.equal(Object.hasOwn(report, 'secret'), false);
});

test('diagnostic : export texte stable, lisible et sans identifiants personnels', () => {
  const text = formatWorkspaceDiagnosticsV17({ version: '17.0.0', online: 'Oui', account: 'Connectée' });
  assert.match(text, /Version : 17\.0\.0/);
  assert.match(text, /Connexion réseau : Oui/);
  assert.match(text, /Session Google : Connectée/);
  assert.doesNotMatch(text, /@|uid|secret|token/i);
});

test('diagnostic : champs absents indiqués comme non vérifiés', () => {
  const text = formatWorkspaceDiagnosticsV17({});
  assert.match(text, /Google Drive : Non vérifié/);
  assert.equal(text.split(String.fromCharCode(10)).length, 9);
});
