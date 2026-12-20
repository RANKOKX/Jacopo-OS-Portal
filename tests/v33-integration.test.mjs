import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');

test('application principale charge le moteur V33 avec le cache versionné', async () => {
  const app = await read('app.js');
  assert.match(app, /assets\/v33-workspace\.js\?v=33\.0/);
  assert.match(app, /JACOPO_V33_VERSION/);
  assert.match(app, /JACOPO_V33_FORMULA_GUIDE/);
  assert.doesNotMatch(app, /evaluateJacopoFormulaV32|jacopoFormulaToExcelV32|JACOPO_V32_FORMULA_GUIDE/);
});

test('tous les parcours XLSX visibles utilisent le convertisseur V33', async () => {
  const app = await read('app.js');
  assert.equal((app.match(/jacopoFormulaToExcelV33\(/g) || []).length, 4);
  assert.match(app, /evaluateJacopoFormulaV33\(v,current\(\)\.data\)/);
});

test('guide des formules affiche les nouvelles fonctions et la catégorie dates/heures', async () => {
  const app = await read('app.js');
  assert.match(app, /Guide des formules V33/);
  assert.match(app, /category==='Dates et heures'/);
  assert.match(app, /TEMPSVAL/);
});

test('finitions Texte et Présentation sont intégrées avec leurs raccourcis', async () => {
  const app = await read('app.js');
  assert.match(app, /v33UpdateDocumentStats/);
  assert.match(app, /caractères/);
  assert.match(app, /Ctrl\/⌘ \+ Entrée/);
  assert.match(app, /data-v10-slide-duplicate/);
  assert.match(app, /data-v10-slide-add/);
});

test('version V33 verrouille le Dock en bas et versionne les applications du catalogue', async () => {
  const app = await read('app.js');
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V33_VERSION/);
  assert.match(app, /V7_APP_VERSIONS\[entry\.id\]=JACOPO_V33_VERSION/);
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
});

test('Service Worker V33 inclut le moteur et la feuille de style V33', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /jacopo-os-v33-shell/);
  assert.match(sw, /assets\/v33-workspace\.js\?v=33\.0/);
  assert.match(sw, /assets\/v33-golden-gate\.css\?v=33\.0/);
  assert.doesNotMatch(sw, /\?v=32\.0/);
  const shell = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...shell.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.equal(new Set(paths).size, paths.length);
});

test('document HTML et manifeste PWA pointent sur les ressources V33', async () => {
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.match(html, /assets\/v33-golden-gate\.css\?v=33\.0/);
  assert.match(html, /app\.js\?v=33\.0/);
  assert.match(html, /manifest\.webmanifest\?v=33\.0/);
  assert.match(html, /Jacopo OS Portal — V33 Golden Gate/);
  assert.match(html, /Jacopo OS Portal V33 — bureau personnel Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V33');
});

test('les références de configuration et la politique de confidentialité restent présentes', async () => {
  const app = await read('app.js');
  assert.match(app, /firebase-config\.js\?v=33\.0/);
  assert.match(app, /google-drive-config\.js\?v=33\.0/);
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V33/);
  assert.match(privacy, /drive\.file/);
});
