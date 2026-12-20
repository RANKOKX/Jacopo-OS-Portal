import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');
const sha256 = value => createHash('sha256').update(value).digest('hex');

test('V36 reste le moteur historique et V39 est la version active du bureau', async () => {
  const app = await read('app.js');
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  const module = await read('assets/v36-workspace.js');
  assert.match(app, /JACOPO_V36_VERSION/);
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V39_VERSION/);
  assert.match(html, /Jacopo OS Portal — V39 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V39');
  assert.equal(manifest.lang, 'fr-FR');
  assert.match(module, /jacopo-os-v36-shell/);
  const current = await read('assets/v37-workspace.js');
  assert.match(current, /37\.0\.0/);
});

test('le tri avancé est relié au moteur de classeur et conserve styles/validations', async () => {
  const app = await read('app.js');
  assert.match(app, /api\?\.sortRowsV36/);
  assert.match(app, /sortMatrixRowsV36\(current\(\)\.data,options/);
  assert.match(app, /Object\.assign\(validations,remappedValidations\)/);
  assert.match(app, /cellStyles=remapKeyedRows/);
  assert.match(app, /remappedValidations=remapKeyedRows\(validations\)/);
  assert.match(app, /sortButton\.onclick=\(\)=>v36OpenSortDialog\(target\)/);
  assert.match(app, /sortButton\.onclick=\(\)=>v37OpenMultiSortDialog\(target\)/);
  assert.match(app, /api\.sortRowsV37/);
});

test('Annuler/Rétablir restaure les validations sans casser leur référence vivante', async () => {
  const app = await read('app.js');
  assert.match(app, /sheetMeta:v10Clone\(target\.__v12SheetMeta\|\|\{\}\)/);
  assert.match(app, /const restoreMeta=metaSnapshot=>/);
  assert.match(app, /Object\.assign\(validations,saved\.validations\|\|\{\}\)/);
  assert.match(app, /if\(prev\.sheetMeta\)restoreMeta\(prev\.sheetMeta\)/);
  assert.match(app, /if\(next\.sheetMeta\)restoreMeta\(next\.sheetMeta\)/);
});

test('V36 n’utilise aucun service externe ni nouvelle bibliothèque', async () => {
  const module = await read('assets/v36-workspace.js');
  const notices = await read('THIRD_PARTY_NOTICES.md');
  assert.doesNotMatch(module, /https?:\/\//i);
  assert.match(notices, /V38 n’ajoute aucune bibliothèque tierce/);
});

test('les ressources héritées restent versionnées et le shell actif utilise v=39.0', async () => {
  const html = await read('index.html');
  const privacy = await read('privacy.html');
  const app = await read('app.js');
  assert.match(html, /assets\/v36-golden-gate\.css\?v=39\.0/);
  assert.match(html, /assets\/v37-golden-gate\.css\?v=39\.0/);
  assert.match(html, /app\.js\?v=39\.0/);
  assert.match(html, /manifest\.webmanifest\?v=39\.0/);
  assert.match(privacy, /styles\.css\?v=38\.0/);
  assert.match(app, /service-worker\.js\?v=39\.0/);
  assert.match(app, /v36-workspace\.js\?v=36\.0/);
  assert.match(app, /v37-workspace\.js\?v=37\.0/);
});

test('Service Worker V37 précache les ressources de la version et les modules hérités sans doublon', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /const VERSION='jacopo-os-v39-shell'/);
  assert.match(sw, /assets\/v36-workspace\.js\?v=36\.0/);
  assert.match(sw, /assets\/v37-workspace\.js\?v=37\.0/);
  assert.match(sw, /assets\/v36-golden-gate\.css\?v=39\.0/);
  assert.match(sw, /assets\/v35-workspace\.js\?v=35\.0/);
  const body = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...body.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.equal(paths.length, new Set(paths).size);
  assert.ok(paths.length >= 140);
});

test('les applications V35 restent disponibles et le Dock reste fixe en bas', async () => {
  const app = await read('app.js');
  assert.match(app, /v35ApplyWorkspace\(\)/);
  assert.match(app, /v36ApplyWorkspace\(\)/);
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
  assert.match(app, /dock\.dataset\.position='bottom'/);
});

test('les configurations et règles de la base V35 restent inchangées', async () => {
  const expected = {
    'firebase-config.js': '5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86',
    'google-drive-config.js': '6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e',
    'firestore.rules': '7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1',
    'storage.rules': '7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8'
  };
  for (const [path, hash] of Object.entries(expected)) assert.equal(sha256(await read(path)), hash, `${path} modifié`);
});

test('les fichiers requis, privacy et fonds/crédits historiques sont présents', async () => {
  for (const path of ['privacy.html','firebase-config.js','google-drive-config.js','firestore.rules','storage.rules','service-worker.js','manifest.webmanifest','assets/v36-workspace.js','assets/v36-golden-gate.css','assets/v37-workspace.js','assets/v37-golden-gate.css','assets/v35-workspace.js','assets/wallpapers/CREDITS.md','V35_CHECKLIST.md','V35_FILE_MANIFEST.txt','V36_CHECKLIST.md','V36_FILE_MANIFEST.txt']) {
    assert.ok((await read(path)).length > 0, `fichier absent ou vide : ${path}`);
  }
  const manifest = await read('V36_FILE_MANIFEST.txt');
  assert.match(manifest, /Fichiers finaux attendus : 177/);
  assert.match(manifest, /Ajouts : 6 \| Modifications : 10 \| Inchangés : 161/);
});
