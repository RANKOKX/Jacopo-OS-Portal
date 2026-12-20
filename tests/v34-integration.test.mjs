import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');

test('le moteur de texte V34 reste chargé et la version active est V38', async () => {
  const app = await read('app.js');
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.match(app, /JACOPO_V34_VERSION/);
  assert.match(app, /assets\/v34-workspace\.js\?v=34\.0/);
  assert.match(app, /JACOPO_V38_VERSION/);
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V38_VERSION/);
  assert.match(html, /Jacopo OS Portal — V38 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V38');
  assert.equal(manifest.lang, 'fr-FR');
});

test('les modules V34 gardent leurs références historiques et les nouvelles ressources utilisent V37', async () => {
  const app = await read('app.js');
  const index = await read('index.html');
  assert.match(app, /firebase-config\.js\?v=34\.0/);
  assert.match(app, /google-drive-config\.js\?v=34\.0/);
  assert.match(app, /v34-workspace\.js\?v=34\.0/);
  assert.match(app, /v37-workspace\.js\?v=37\.0/);
  assert.match(index, /v34-golden-gate\.css\?v=38\.0/);
});

test('le Service Worker renouvelle son cache et garde les ressources héritées', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /const VERSION='jacopo-os-v38-shell'/);
  assert.match(sw, /assets\/v34-workspace\.js\?v=34\.0/);
  assert.match(sw, /assets\/v37-golden-gate\.css\?v=38\.0/);
  const body = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...body.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.ok(paths.some(path => /\?v=33\.0$/.test(path)));
  assert.equal(paths.length, new Set(paths).size);
  assert.ok(paths.length >= 140);
});

test('le Dock reste explicitement au bas de l’écran', async () => {
  const app = await read('app.js');
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
  assert.match(app, /dock\.dataset\.position='bottom'/);
});

test('la confidentialité décrit les fonctions V34 et le stockage cloud existant', async () => {
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V38/);
  assert.match(privacy, /fonctions V34 de texte/);
  assert.match(privacy, /drive\.file/);
  assert.match(privacy, /users/);
});

test('les fonctions texte V34 restent locales et V38 n’ajoute aucune bibliothèque tierce', async () => {
  const module = await read('assets/v34-workspace.js');
  const current = await read('assets/v37-workspace.js');
  const notices = await read('THIRD_PARTY_NOTICES.md');
  assert.match(module, /from '\.\/v33-workspace\.js\?v=34\.0'/);
  assert.doesNotMatch(current, /https?:\/\//i);
  assert.match(notices, /V38 n’ajoute aucune bibliothèque tierce/);
});

test('les fichiers requis par l’utilisateur restent présents', async () => {
  for (const path of ['privacy.html','firebase-config.js','google-drive-config.js','firestore.rules','storage.rules','service-worker.js','manifest.webmanifest','assets/v34-workspace.js','assets/v36-workspace.js','assets/v37-workspace.js','assets/v37-golden-gate.css','assets/v38-workspace.js','assets/v38-golden-gate.css']) assert.ok((await read(path)).length > 0, `fichier absent : ${path}`);
});
