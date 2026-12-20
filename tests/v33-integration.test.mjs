import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');

test('les fonctions de dates V33 restent chargées dans le bureau V37', async () => {
  const app = await read('app.js');
  assert.match(app, /assets\/v33-workspace\.js\?v=34\.0/);
  assert.match(app, /JACOPO_V33_VERSION/);
  assert.match(app, /JACOPO_V33_FORMULA_GUIDE/);
  assert.match(app, /assets\/v37-workspace\.js\?v=37\.0/);
});

test('les conversions XLSX de dates et heures héritées restent intégrées', async () => {
  const app = await read('app.js');
  const module = await read('assets/v33-workspace.js');
  assert.match(app, /jacopoFormulaToExcelV33/);
  assert.match(app, /evaluateJacopoFormulaV33/);
  assert.match(module, /export function jacopoFormulaToExcelV33/);
  assert.match(module, /export function evaluateJacopoFormulaV33/);
  assert.match(module, /TEMPSVAL|DATEVAL/);
});

test('les générations V34 à V37 coexistent sans supprimer les enrichissements précédents', async () => {
  const app = await read('app.js');
  for (const token of ['v34ApplyWorkspace','v35ApplyWorkspace','v36ApplyWorkspace','v37ApplyWorkspace','v34EnhanceSlides','v34EnhancePdf','v34EnhanceFinder','v34EnhanceNotes']) assert.ok(app.includes(token), `fonction absente : ${token}`);
});

test('V37 maintient le Dock verrouillé en bas', async () => {
  const app = await read('app.js');
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V38_VERSION/);
  assert.match(app, /V7_APP_VERSIONS\[entry\.id\]=JACOPO_V38_VERSION/);
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
});

test('Service Worker V38 précache les générations héritées sans doublons', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /jacopo-os-v38-shell/);
  assert.match(sw, /assets\/v33-workspace\.js\?v=34\.0/);
  assert.match(sw, /assets\/v37-golden-gate\.css\?v=38\.0/);
  assert.doesNotMatch(sw, /jacopo-os-v33-shell/);
  const shell = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...shell.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.equal(new Set(paths).size, paths.length);
});

test('HTML et manifeste PWA pointent vers V37', async () => {
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.match(html, /assets\/v37-golden-gate\.css\?v=38\.0/);
  assert.match(html, /app\.js\?v=38\.0/);
  assert.match(html, /manifest\.webmanifest\?v=38\.0/);
  assert.match(html, /Jacopo OS Portal — V38 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V38');
});

test('confidentialité et configurations de production restent présentes', async () => {
  const app = await read('app.js');
  assert.match(app, /firebase-config\.js\?v=34\.0/);
  assert.match(app, /google-drive-config\.js\?v=34\.0/);
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V38/);
  assert.match(privacy, /drive\.file/);
  assert.match(privacy, /users/);
});
