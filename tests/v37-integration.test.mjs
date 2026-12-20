import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');
const sha256 = value => createHash('sha256').update(value).digest('hex');

test('V37 est la version active du bureau, du manifeste et du Service Worker', async () => {
  const app = await read('app.js');
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  const sw = await read('service-worker.js');
  const module = await read('assets/v37-workspace.js');
  assert.match(app, /JACOPO_V37_VERSION/);
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V37_VERSION/);
  assert.match(html, /Jacopo OS Portal — V37 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V37');
  assert.equal(manifest.lang, 'fr-FR');
  assert.match(sw, /const VERSION='jacopo-os-v37-shell'/);
  assert.match(module, /37\.0\.0/);
});

test('le moteur V37 est branché au classeur, à ses formules et à ses métadonnées', async () => {
  const app = await read('app.js');
  assert.match(app, /sortRowsV37:\(options=\{\}\)=>/);
  assert.match(app, /sortMatrixRowsV37\(current\(\)\.data,options/);
  assert.match(app, /remapSortedFormulaReferencesV36\(sorted\.matrix,sorted\.sourceRows/);
  assert.match(app, /cellStyles=remapKeyedRows\(cellStyles\)/);
  assert.match(app, /Object\.assign\(validations,remappedValidations\)/);
  assert.match(app, /markDirty\(\)/);
});

test('le dialogue permet un à trois critères, des ordres et types indépendants', async () => {
  const app = await read('app.js');
  const module = await read('assets/v37-workspace.js');
  assert.match(app, /v37OpenMultiSortDialog/);
  assert.match(app, /Ajouter un niveau/);
  assert.match(app, /Trier par/);
  assert.match(app, /Puis par/);
  assert.match(app, /api\.sortRowsV37\(\{levels:specs,hasHeader/);
  assert.match(module, /V37_MAX_SORT_LEVELS = 3/);
});

test('les niveaux successifs conservent les cellules vides en bas et la stabilité', async () => {
  const module = await read('assets/v37-workspace.js');
  assert.match(module, /leftBlank !== rightBlank/);
  assert.match(module, /left\.original - right\.original/);
  assert.match(module, /Chaque niveau doit utiliser une colonne différente/);
});

test('les ressources visibles et scripts actifs utilisent le paramètre v=37.0', async () => {
  const html = await read('index.html');
  const privacy = await read('privacy.html');
  const app = await read('app.js');
  assert.match(html, /assets\/v37-golden-gate\.css\?v=37\.0/);
  assert.match(html, /app\.js\?v=37\.0/);
  assert.match(html, /manifest\.webmanifest\?v=37\.0/);
  assert.match(privacy, /assets\/v37-golden-gate\.css\?v=37\.0/);
  assert.match(app, /service-worker\.js\?v=37\.0/);
  assert.match(app, /v37-workspace\.js\?v=37\.0/);
});

test('le shell V37 précache toutes les ressources nouvelles et ne contient aucun doublon', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /assets\/v37-golden-gate\.css\?v=37\.0/);
  assert.match(sw, /assets\/v37-workspace\.js\?v=37\.0/);
  assert.match(sw, /assets\/v36-workspace\.js\?v=36\.0/);
  const shell = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...shell.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.equal(paths.length, new Set(paths).size);
  assert.ok(paths.length >= 150);
});

test('V37 ne dépend d’aucun nouveau CDN, service ou paquet tiers', async () => {
  const module = await read('assets/v37-workspace.js');
  const notices = await read('THIRD_PARTY_NOTICES.md');
  assert.doesNotMatch(module, /https?:\/\//i);
  assert.match(module, /from '\.\/v36-workspace\.js\?v=36\.0'/);
  assert.match(notices, /V37 n’ajoute aucune bibliothèque tierce/);
});

test('les quatre fichiers Firebase/Drive/règles sont identiques à la base V36 fournie', async () => {
  const expected = {
    'firebase-config.js': '5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86',
    'google-drive-config.js': '6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e',
    'firestore.rules': '7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1',
    'storage.rules': '7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8'
  };
  for (const [path, hash] of Object.entries(expected)) assert.equal(sha256(await read(path)), hash, `${path} modifié`);
});

test('privacy, wallpapers, crédits, configuration et fonctionnalités historiques restent présents', async () => {
  const paths = ['privacy.html','firebase-config.js','google-drive-config.js','firestore.rules','storage.rules','service-worker.js','manifest.webmanifest','assets/wallpapers/CREDITS.md','assets/v36-workspace.js','assets/v36-golden-gate.css','assets/v37-workspace.js','assets/v37-golden-gate.css','V36_CHECKLIST.md','V36_FILE_MANIFEST.txt'];
  for (const path of paths) assert.ok((await read(path)).length > 0, `fichier absent ou vide : ${path}`);
  const app = await read('app.js');
  assert.match(app, /v35ApplyWorkspace\(\)/);
  assert.match(app, /v36ApplyWorkspace\(\)/);
  assert.match(app, /v37ApplyWorkspace\(\)/);
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
});
