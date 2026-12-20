import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');
const sha256 = value => createHash('sha256').update(value).digest('hex');

test('la version V35 est déclarée dans le shell, le manifeste et le module', async () => {
  const app = await read('app.js');
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  const module = await read('assets/v35-workspace.js');
  assert.match(app, /JACOPO_V35_VERSION/);
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V35_VERSION/);
  assert.match(html, /Jacopo OS Portal — V35 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V35');
  assert.equal(manifest.lang, 'fr-FR');
  assert.match(module, /jacopo-os-v35-shell/);
});

test('les outils V35 de plage sont branchés au Tableur existant', async () => {
  const app = await read('app.js');
  const module = await read('assets/v35-workspace.js');
  assert.match(app, /v35EnhanceSheet\(\$\(`content-\$\{app\}`\)\)/);
  assert.match(app, /api\.fillRange\(end\.value\.trim\(\),'down'\)/);
  assert.match(app, /api\.fillRange\(end\.value\.trim\(\),'right'\)/);
  assert.match(app, /Copier la plage/);
  assert.match(app, /Exporter feuille TSV/);
  assert.match(module, /export function extractRangeMatrixV35/);
  assert.match(module, /export function serializeTsvV35/);
});

test('les ressources de première couche utilisent les caches V35', async () => {
  const app = await read('app.js');
  const html = await read('index.html');
  const sw = await read('service-worker.js');
  assert.match(app, /v35-workspace\.js\?v=35\.0/);
  assert.match(html, /v35-golden-gate\.css\?v=35\.0/);
  assert.match(html, /app\.js\?v=35\.0/);
  assert.match(html, /manifest\.webmanifest\?v=35\.0/);
  assert.match(sw, /const VERSION='jacopo-os-v35-shell'/);
  assert.match(sw, /assets\/v35-workspace\.js\?v=35\.0/);
  assert.match(sw, /assets\/v35-golden-gate\.css\?v=35\.0/);
  assert.match(sw, /app\.js\?v=35\.0/);
  assert.match(sw, /assets\/v34-workspace\.js\?v=34\.0/);
  assert.match(sw, /assets\/v32-workspace\.js\?v=33\.0/);
  const body = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...body.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.equal(paths.length, new Set(paths).size);
  assert.ok(paths.length >= 110);
});


test('la page de confidentialité utilise aussi les ressources CSS versionnées V35', async () => {
  const privacy = await read('privacy.html');
  const references = [...privacy.matchAll(/(?:src|href)=["']([^"']+\.css\?v=([0-9.]+))["']/g)];
  assert.ok(references.length >= 4);
  assert.ok(references.every(match => match[2] === '35.0'));
});

test('le Dock est toujours explicitement forcé en bas', async () => {
  const app = await read('app.js');
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
  assert.match(app, /dock\.dataset\.position='bottom'/);
});

test('la confidentialité décrit le cache V35 et le comportement local TSV', async () => {
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V35/);
  assert.match(privacy, /jacopo-os-v35-shell/);
  assert.match(privacy, /outils V35 de remplissage relatif, de copie de plage et d’export TSV/);
  assert.match(privacy, /drive\.file/);
  assert.match(privacy, /users/);
});

test('aucune nouvelle bibliothèque, API distante ou permission n’est ajoutée', async () => {
  const notices = await read('THIRD_PARTY_NOTICES.md');
  const module = await read('assets/v35-workspace.js');
  assert.match(notices, /Aucun paquet, CDN, police, API distante, permission OAuth, scope Google Drive ou service payant supplémentaire/);
  assert.doesNotMatch(module, /https?:\/\//i);
});

test('les quatre fichiers de configuration et règles sont identiques à la base V34', async () => {
  const expected = {
    'firebase-config.js': '5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86',
    'google-drive-config.js': '6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e',
    'firestore.rules': '7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1',
    'storage.rules': '7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8'
  };
  for (const [path, hash] of Object.entries(expected)) assert.equal(sha256(await read(path)), hash, `${path} modifié`);
});

test('les fichiers requis et les fonds/crédits historiques restent présents', async () => {
  for (const path of ['privacy.html','firebase-config.js','google-drive-config.js','firestore.rules','storage.rules','service-worker.js','manifest.webmanifest','assets/v35-workspace.js','assets/v35-golden-gate.css','assets/wallpapers/CREDITS.md','V34_CHECKLIST.md','V34_FILE_MANIFEST.txt','V35_CHECKLIST.md','V35_FILE_MANIFEST.txt']) {
    const content = await read(path);
    assert.ok(content.length > 0, `fichier absent ou vide : ${path}`);
  }
  const manifest = await read('V35_FILE_MANIFEST.txt');
  assert.match(manifest, /Fichiers finaux attendus : 171/);
  assert.match(manifest, /Ajouts : 6 \| Modifications : 9 \| Inchangés : 156/);
});
