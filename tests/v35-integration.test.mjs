import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');

test('les outils de plage V35 restent chargés dans V36', async () => {
  const app = await read('app.js');
  const module = await read('assets/v35-workspace.js');
  assert.match(app, /JACOPO_V35_VERSION/);
  assert.match(app, /v35EnhanceSheet\(\$\(`content-\$\{app\}`\)\)/);
  assert.match(app, /v36ApplyWorkspace\(\)/);
  assert.match(module, /export function extractRangeMatrixV35/);
  assert.match(module, /export function serializeTsvV35/);
});

test('V36 remplace la version de cache active mais précache le module V35 à son URL historique', async () => {
  const html = await read('index.html');
  const sw = await read('service-worker.js');
  assert.match(html, /v36-golden-gate\.css\?v=36\.0/);
  assert.match(html, /app\.js\?v=36\.0/);
  assert.match(sw, /jacopo-os-v36-shell/);
  assert.match(sw, /v35-workspace\.js\?v=35\.0/);
});

test('le TSV V35 est toujours documenté dans la politique de confidentialité', async () => {
  const privacy = await read('privacy.html');
  assert.match(privacy, /Service Worker V36/);
  assert.match(privacy, /outils V35 de remplissage relatif, de copie de plage et d’export TSV/);
  assert.match(privacy, /drive\.file/);
});
