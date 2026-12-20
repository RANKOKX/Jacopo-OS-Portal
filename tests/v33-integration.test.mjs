import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');

test('application principale charge V34 et conserve le moteur V33 pour compatibilité', async () => {
  const app = await read('app.js');
  assert.match(app, /assets\/v34-workspace\.js\?v=34\.0/);
  assert.match(app, /JACOPO_V34_VERSION/);
  assert.match(app, /JACOPO_V34_FORMULA_GUIDE/);
  assert.match(app, /assets\/v33-workspace\.js\?v=34\.0/);
});

test('les parcours XLSX actifs utilisent le convertisseur V34 et gardent les conversions héritées', async () => {
  const app = await read('app.js');
  assert.ok((app.match(/jacopoFormulaToExcelV34\(/g) || []).length >= 4);
  assert.match(app, /evaluateJacopoFormulaV34\(v,current\(\)\.data\)/);
  assert.match(app, /const v6EvalFormulaV34Base=v6EvalFormula/);
});

test('guide des formules affiche les fonctions de texte V34', async () => {
  const app = await read('app.js');
  assert.match(app, /Guide des formules V34/);
  for (const name of ['MAJUSCULE','MINUSCULE','SUPPRESPACE','NBCAR','GAUCHE','DROITE','STXT','CHERCHE','TROUVE','SUBSTITUE']) assert.ok(app.includes(name), `fonction absente : ${name}`);
});

test('les améliorations éditoriales et raccourcis V33 restent intégrés et V34 les complète', async () => {
  const app = await read('app.js');
  assert.match(app, /v33UpdateDocumentStats/);
  assert.match(app, /v34UpdateDocumentStructure/);
  assert.match(app, /v34EnhanceSlides/);
  assert.match(app, /v34EnhancePdf/);
  assert.match(app, /v34EnhanceFinder/);
  assert.match(app, /v34EnhanceNotes/);
  assert.match(app, /Ctrl\/⌘ \+ Entrée/);
});

test('version V34 verrouille le Dock en bas et versionne le catalogue', async () => {
  const app = await read('app.js');
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V34_VERSION/);
  assert.match(app, /V7_APP_VERSIONS\[entry\.id\]=JACOPO_V34_VERSION/);
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
});

test('Service Worker V34 versionne et précache les nouveaux fichiers sans doublons', async () => {
  const sw = await read('service-worker.js');
  assert.match(sw, /jacopo-os-v34-shell/);
  assert.match(sw, /assets\/v34-workspace\.js\?v=34\.0/);
  assert.match(sw, /assets\/v34-golden-gate\.css\?v=34\.0/);
  assert.doesNotMatch(sw, /jacopo-os-v33-shell/);
  const shell = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...shell.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.equal(new Set(paths).size, paths.length);
});

test('HTML et manifeste PWA pointent vers V34', async () => {
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.match(html, /assets\/v34-golden-gate\.css\?v=34\.0/);
  assert.match(html, /app\.js\?v=34\.0/);
  assert.match(html, /manifest\.webmanifest\?v=34\.0/);
  assert.match(html, /Jacopo OS Portal — V34 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V34');
});

test('les fichiers de confidentialité et les références de configuration restent présents et versionnés', async () => {
  const app = await read('app.js');
  assert.match(app, /firebase-config\.js\?v=34\.0/);
  assert.match(app, /google-drive-config\.js\?v=34\.0/);
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V34/);
  assert.match(privacy, /drive\.file/);
  assert.match(privacy, /fonctions V34 de texte/);
});
