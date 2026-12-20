import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFile(resolve(root, path), 'utf8');
const digest = async path => createHash('sha256').update(await readFile(resolve(root, path))).digest('hex');
const BACKSLASH_N = String.fromCharCode(92) + 'n';

test('index, PWA manifest and Service Worker point to the V40 shell', async () => {
  const [index, manifest, worker, app] = await Promise.all(['index.html','manifest.webmanifest','service-worker.js','app.js'].map(read));
  assert.match(index, /Jacopo OS Portal — V40 Golden Gate/);
  assert.match(index, /app\.js\?v=40\.0/);
  assert.match(index, /assets\/v39-golden-gate\.css\?v=39\.0/);
  assert.match(index, /manifest\.webmanifest\?v=40\.0/);
  assert.match(manifest, /Jacopo OS Portal V40/);
  assert.match(worker, /jacopo-os-v40-shell/);
  assert.match(worker, /v39-golden-gate\.css\?v=39\.0/);
  assert.match(worker, /v39-workspace\.js\?v=39\.0/);
  assert.match(worker, /app\.js\?v=40\.0/);
  assert.match(app, /assets\/v39-workspace\.js\?v=39\.0/);
});

test('protected Firebase, Drive and security rules remain byte-identical to the V38 base', async () => {
  assert.equal(await digest('firebase-config.js'), '5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86');
  assert.equal(await digest('google-drive-config.js'), '6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e');
  assert.equal(await digest('firestore.rules'), '7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1');
  assert.equal(await digest('storage.rules'), '7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8');
});

test('privacy page is explicitly updated for V40', async () => {
  const privacy = await read('privacy.html');
  assert.match(privacy, /V40\.0/);
  assert.match(privacy, /Google et ses pages de connexion/);
});

test('V39 integration preserves existing application modules, pack and the 21-app catalog', async () => {
  const [app, guide] = await Promise.all([read('app.js'), read('assets/v39-workspace.js')]);
  for (const id of ['jacopo-sheet','jacopo-slides','jacopo-text','jacopo-pdf','studio-photo','jacopo-draw','jacopo-video','translator','explorer','browser','notes','photos','music','calendar','reminders','weather','clock','calculator','wallet','shop','settings']) {
    assert.ok(guide.includes(`id:'${id}'`), `guide missing ${id}`);
    assert.ok(app.includes(`'${id}'`), `existing app registration missing ${id}`);
  }
  assert.match(app, /V6_PACK_APPS=\['jacopo-text','jacopo-sheet','jacopo-slides','jacopo-pdf'\]/);
  assert.match(app, /V8_NEW_APPS=\['studio-photo','jacopo-draw','jacopo-video','translator'\]/);
  assert.match(app, /function v39PinDockBottom/);
  assert.match(app, /safePatch\.dockPosition/);
});

test('V39 does not introduce escaped newline literals or duplicate v39 declarations', async () => {
  const app = await read('app.js');
  const block = app.split('/* Jacopo OS Portal V39').at(-1);
  const module = await read('assets/v39-workspace.js');
  const css = await read('assets/v39-golden-gate.css');
  assert.ok(!block.includes(BACKSLASH_N));
  assert.ok(!module.includes(BACKSLASH_N));
  assert.ok(!css.includes(BACKSLASH_N));
  const declarations = [...block.matchAll(/function\s+(v39[A-Za-z0-9_]+)/g)].map(match => match[1]);
  assert.equal(new Set(declarations).size, declarations.length);
  const variables = [...block.matchAll(/\b(?:const|let|var)\s+(v39[A-Za-z0-9_]+)/g)].map(match => match[1]);
  assert.equal(new Set(variables).size, variables.length);
});

test('V39 adds no external package import and keeps the existing lazy library loader', async () => {
  const app = await read('app.js');
  assert.match(app, /function v6LoadLib\(/);
  assert.match(app, /V6_LIB_URLS/);
  assert.match(app, /const v39TextRenderBase=v6RenderText/);
  assert.match(app, /buildCalendarIcsV39/);
  assert.match(app, /serializeCsvV39/);
  assert.doesNotMatch(await read('assets/v39-workspace.js'), /https?:\/\//);
});

test('V39 CSS provides opaque content surfaces and reduced-motion/contrast fallbacks', async () => {
  const css = await read('assets/v39-golden-gate.css');
  assert.match(css, /\.v39-help-body\{[^}]*background:#f7f8fb/s);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /prefers-reduced-transparency:reduce/);
  assert.match(css, /prefers-contrast:more/);
  assert.match(css, /forced-colors:active/);
});


test('la palette V39 conserve un contraste lisible en clair et en sombre', async () => {
  const css = await read('assets/v39-golden-gate.css');
  assert.match(css, /background:#eef1f6;color:#5b6880/);
  assert.match(css, /dark-window \.v39-doc-stats\{background:#2b384e;color:#d4deee\}/);
  assert.match(css, /\.v39-help-scrim\[data-theme="dark"\] \.v39-help-footer[^}]*color:#afbdd2/);
  assert.match(css, /v39-export-action\{color:var\(--gg-label\)/);
});
