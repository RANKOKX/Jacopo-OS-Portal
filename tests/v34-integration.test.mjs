import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');

test('la version V34 est déclarée dans le shell, le manifeste et les applications', async () => {
  const app = await read('app.js');
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.match(app, /JACOPO_V34_VERSION/);
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V34_VERSION/);
  assert.match(html, /Jacopo OS Portal — V35 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V35');
  assert.equal(manifest.lang, 'fr-FR');
});

test('l’ensemble des modules Jacopo est chargé avec les URLs de cache V34', async () => {
  const app = await read('app.js');
  const index = await read('index.html');
  assert.doesNotMatch(app, /\?v=33\.0/);
  assert.doesNotMatch(index, /\?v=33\.0/);
  assert.match(app, /firebase-config\.js\?v=34\.0/);
  assert.match(app, /google-drive-config\.js\?v=34\.0/);
  assert.match(app, /v34-workspace\.js\?v=34\.0/);
  assert.match(index, /v34-golden-gate\.css\?v=35\.0/);
});

test('le Service Worker renouvelle son cache et contient les nouvelles ressources', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /const VERSION='jacopo-os-v35-shell'/);
  assert.match(sw, /assets\/v34-workspace\.js\?v=34\.0/);
  assert.match(sw, /assets\/v34-golden-gate\.css\?v=34\.0/);
  const body = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...body.matchAll(/'([^']+)'/g)].map(match => match[1]);
  const legacyImports = paths.filter(path => /\?v=33\.0$/.test(path));
  assert.ok(legacyImports.length >= 15);
  assert.ok(legacyImports.every(path => /^\.\/assets\/v\d+-workspace\.js\?v=33\.0$/.test(path)));
  assert.ok(paths.length >= 90);
  assert.equal(paths.length, new Set(paths).size);
});

test('le Dock est explicitement maintenu au bas de l’écran', async () => {
  const app = await read('app.js');
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
  assert.match(app, /dock\.dataset\.position='bottom'/);
});

test('la confidentialité documente les fonctions texte V34 et le stockage cloud existant', async () => {
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V35/);
  assert.match(privacy, /fonctions V34 de texte/);
  assert.match(privacy, /drive\.file/);
  assert.match(privacy, /users/);
});

test('les dépendances des fonctions texte sont locales et sans nouvelle bibliothèque', async () => {
  const module = await read('assets/v34-workspace.js');
  const notices = await read('THIRD_PARTY_NOTICES.md');
  assert.match(module, /from '\.\/v33-workspace\.js\?v=34\.0'/);
  assert.match(notices, /n'ajoute aucune bibliothèque tierce, police, CDN, API distante/);
});

test('les fichiers requis par l’utilisateur restent présents', async () => {
  for (const path of ['privacy.html','firebase-config.js','google-drive-config.js','firestore.rules','storage.rules','service-worker.js','manifest.webmanifest','assets/v34-workspace.js','assets/v34-golden-gate.css']) {
    const content = await read(path);
    assert.ok(content.length > 0, `fichier absent ou vide : ${path}`);
  }
});
