import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');

test('les fonctions de dates V33 restent chargées dans le bureau V36', async () => {
  const app = await read('app.js');
  assert.match(app, /assets\/v33-workspace\.js\?v=34\.0/);
  assert.match(app, /JACOPO_V33_VERSION/);
  assert.match(app, /JACOPO_V33_FORMULA_GUIDE/);
  assert.match(app, /assets\/v36-workspace\.js\?v=36\.0/);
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

test('les améliorations documentaires V33 et les applications V34/V35/V36 coexistent', async () => {
  const app = await read('app.js');
  for (const token of ['v33UpdateDocumentStats','v34UpdateDocumentStructure','v34EnhanceSlides','v34EnhancePdf','v34EnhanceFinder','v34EnhanceNotes','v35ApplyWorkspace','v36ApplyWorkspace']) assert.ok(app.includes(token), `fonction absente : ${token}`);
});

test('V36 verrouille toujours le Dock en bas', async () => {
  const app = await read('app.js');
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V36_VERSION/);
  assert.match(app, /V7_APP_VERSIONS\[entry\.id\]=JACOPO_V36_VERSION/);
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
});

test('Service Worker V36 précache les générations héritées sans doublons', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /jacopo-os-v36-shell/);
  assert.match(sw, /assets\/v33-workspace\.js\?v=34\.0/);
  assert.match(sw, /assets\/v36-golden-gate\.css\?v=36\.0/);
  assert.doesNotMatch(sw, /jacopo-os-v33-shell/);
  const shell = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...shell.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.equal(new Set(paths).size, paths.length);
});

test('HTML et manifeste PWA pointent vers V36', async () => {
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.match(html, /assets\/v36-golden-gate\.css\?v=36\.0/);
  assert.match(html, /app\.js\?v=36\.0/);
  assert.match(html, /manifest\.webmanifest\?v=36\.0/);
  assert.match(html, /Jacopo OS Portal — V36 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V36');
});

test('confidentialité et configurations de production restent présentes', async () => {
  const app = await read('app.js');
  assert.match(app, /firebase-config\.js\?v=34\.0/);
  assert.match(app, /google-drive-config\.js\?v=34\.0/);
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V36/);
  assert.match(privacy, /drive\.file/);
  assert.match(privacy, /users/);
});
