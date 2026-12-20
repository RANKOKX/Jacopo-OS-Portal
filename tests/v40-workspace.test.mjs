import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import {
  JACOPO_V40_VERSION,
  JACOPO_V40_CACHE,
  V40_APP_ICON_FILES,
  appIconPathV40,
  normalizePasswordRecordV40,
  verifyPasswordRecordV40,
  classifyEmbeddedUrlV40,
  resolveBrowserInputV40,
  wikipediaSearchUrlV40,
  browserSearchExternalUrlsV40,
  trashItemOptimisticV40
} from '../assets/v40-workspace.js';

const base64 = bytes => Buffer.from(bytes).toString('base64');
async function makeRecord(password, { hash = 'SHA-256', iterations = 100_000, version = undefined, algorithm = undefined } = {}) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const key = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const digest = new Uint8Array(await webcrypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash }, key, 256));
  return { salt: base64(salt), hash: base64(digest), iterations, ...(algorithm ? { algorithm } : {}), ...(version ? { version } : {}) };
}

test('la version et le nom du cache sont V40', () => {
  assert.equal(JACOPO_V40_VERSION, '40.0');
  assert.equal(JACOPO_V40_CACHE, 'jacopo-os-v40-shell');
});

test('toutes les applications V17 possèdent un logo SVG physique', async () => {
  const registry = await readFile(new URL('../assets/v17-workspace.js', import.meta.url), 'utf8');
  const ids = [...registry.matchAll(/id:\s*'([a-z0-9-]+)'/g)].map(match => match[1]);
  assert.equal(ids.length, 21, 'Le catalogue V17 doit toujours compter 21 applications');
  for (const id of ids) {
    assert.ok(V40_APP_ICON_FILES[id], `Mapping manquant : ${id}`);
    const path = appIconPathV40(id);
    assert.ok(path?.startsWith('assets/icons/apps/'), `Chemin invalide : ${id}`);
    const svg = await readFile(new URL(`../${path}`, import.meta.url), 'utf8');
    assert.match(svg, /<svg[\s>]/i, `Le fichier n'est pas un SVG : ${id}`);
  }
  for (const [id, file] of Object.entries(V40_APP_ICON_FILES)) {
    const svg = await readFile(new URL(`../assets/icons/apps/${file}`, import.meta.url), 'utf8');
    assert.match(svg, /<svg[\s>]/i, `Fichier de logo invalide : ${id}`);
  }
});

test('les anciens vérificateurs PBKDF2 V8 sans version restent valides', async () => {
  const record = await makeRecord('Jacopo-test-2026', { iterations: 600_000 });
  assert.equal(normalizePasswordRecordV40(record).status, 'valid');
  assert.equal(await verifyPasswordRecordV40('Jacopo-test-2026', record, webcrypto), true);
  assert.equal(await verifyPasswordRecordV40('mauvais-mot-de-passe', record, webcrypto), false);
});

test('les variantes V8 legacy Base64 et SHA-256 sont normalisées', async () => {
  const record = await makeRecord('AncienMotDePasse', { iterations: 100_000, algorithm: 'PBKDF2-SHA-256' });
  const legacy = { saltBase64: record.salt, hashBase64: record.hash, rounds: record.iterations };
  assert.equal(normalizePasswordRecordV40(legacy).status, 'valid');
  assert.equal(await verifyPasswordRecordV40('AncienMotDePasse', legacy, webcrypto), true);
});

test('les paramètres crypto invalides sont refusés sans bloquer le parcours normal', () => {
  assert.equal(normalizePasswordRecordV40(null).status, 'none');
  assert.equal(normalizePasswordRecordV40({ salt: 'abc', hash: 'abc', iterations: 1 }).status, 'corrupt');
  assert.equal(normalizePasswordRecordV40({ salt: '!!!!', hash: '!!!!', iterations: 600_000 }).status, 'corrupt');
});

test('Google et les domaines de connexion connus ne sont jamais intégrables', () => {
  for (const url of [
    'https://google.com', 'https://www.google.com/search?q=jacopo',
    'https://accounts.google.com/signin', 'https://google.fr',
    'https://google.co.uk', 'https://fonts.googleapis.com',
    'https://www.gstatic.com/app', 'https://youtube.com'
  ]) assert.equal(classifyEmbeddedUrlV40(url).allowed, false, url);
  assert.equal(classifyEmbeddedUrlV40('https://fr.wikipedia.org').allowed, true);
  assert.equal(classifyEmbeddedUrlV40('https://example.org').allowed, true);
  assert.equal(classifyEmbeddedUrlV40('javascript:alert(1)').allowed, false);
});

test('la barre d’adresse distingue URL, domaine et recherche', () => {
  assert.deepEqual(resolveBrowserInputV40(''), { kind: 'home', value: '' });
  assert.deepEqual(resolveBrowserInputV40('https://example.org/a'), { kind: 'url', url: 'https://example.org/a' });
  assert.deepEqual(resolveBrowserInputV40('example.org'), { kind: 'url', url: 'https://example.org' });
  assert.deepEqual(resolveBrowserInputV40('Jacopo OS'), { kind: 'search', query: 'Jacopo OS' });
});

test('la recherche Wikipédia encode le texte et expose CORS explicitement', () => {
  const url = new URL(wikipediaSearchUrlV40('formules tableur & calcul')); 
  assert.equal(url.hostname, 'fr.wikipedia.org');
  assert.equal(url.searchParams.get('origin'), '*');
  assert.equal(url.searchParams.get('gsrsearch'), 'formules tableur & calcul');
  assert.deepEqual(Object.keys(browserSearchExternalUrlsV40('test')).sort(), ['duckduckgo', 'google']);
});

test('le dépôt optimiste retire immédiatement le fichier puis confirme Drive et Firestore', async () => {
  const session = { items: [{ id: 'a', name: 'rapport.pdf', driveFileId: 'drive-a', deleted: false }] };
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const driveCalls = [], firestoreCalls = [], renders = [], notices = [];
  const operation = trashItemOptimisticV40({
    session, itemId: 'a', hasDriveToken: () => true,
    driveApi: async (path, options) => { driveCalls.push([path, JSON.parse(options.body)]); return pending; },
    updateFirestore: async (id, snapshot) => firestoreCalls.push([id, snapshot.name]),
    render: () => renders.push(session.items.some(item => item.id === 'a' && !item.deleted)),
    notify: (...args) => notices.push(args)
  });
  assert.equal(session.items.find(item => item.id === 'a').deleted, true);
  assert.equal(renders.length, 1, 'l’affichage doit être actualisé avant le retour réseau');
  release({ ok: true });
  const result = await operation;
  assert.equal(result.ok, true);
  assert.deepEqual(driveCalls, [['files/drive-a', { trashed: true }]]);
  assert.deepEqual(firestoreCalls, [['a', 'rapport.pdf']]);
  assert.equal(session.items[0].deleted, true);
  assert.equal(notices.at(-1)[2], 'success');
});

test('un échec Firestore annule le déplacement Drive et rétablit le fichier', async () => {
  const original = { id: 'b', name: 'notes.txt', driveFileId: 'drive-b', deleted: false };
  const session = { items: [original] };
  const driveCalls = [], renders = [];
  const result = await trashItemOptimisticV40({
    session, itemId: 'b', hasDriveToken: () => true,
    driveApi: async (path, options) => driveCalls.push([path, JSON.parse(options.body)]),
    updateFirestore: async () => { throw new Error('Firestore indisponible'); },
    render: () => renders.push(session.items[0].deleted), notify: () => {}
  });
  assert.equal(result.ok, false);
  assert.deepEqual(driveCalls, [['files/drive-b', { trashed: true }], ['files/drive-b', { trashed: false }]]);
  assert.equal(session.items[0].deleted, false);
  assert.equal(renders.length, 2);
});

test('un fichier Drive sans jeton ne reste pas masqué et n’écrit pas Firestore', async () => {
  const session = { items: [{ id: 'c', name: 'photo.jpg', driveFileId: 'drive-c', deleted: false }] };
  let writes = 0;
  const result = await trashItemOptimisticV40({
    session, itemId: 'c', hasDriveToken: () => false,
    driveApi: async () => assert.fail('L’API Drive ne doit pas être appelée'),
    updateFirestore: async () => { writes += 1; }, render: () => {}, notify: () => {}
  });
  assert.equal(result.ok, false);
  assert.equal(session.items[0].deleted, false);
  assert.equal(writes, 0);
});

test('un identifiant absent ne modifie aucun élément', async () => {
  const session = { items: [{ id: 'x', deleted: false }] };
  const result = await trashItemOptimisticV40({ session, itemId: 'absent' });
  assert.equal(result.reason, 'not-found');
  assert.equal(session.items[0].deleted, false);
});


function extractFunction(source, signature) {
  const start = source.indexOf(signature);
  assert.ok(start >= 0, `Fonction absente : ${signature}`);
  const open = source.indexOf('{', start);
  let depth = 0, quote = '', escaped = false, lineComment = false, blockComment = false;
  for (let index = open; index < source.length; index += 1) {
    const char = source[index], next = source[index + 1];
    if (lineComment) { if (char.charCodeAt(0) === 10) lineComment = false; continue; }
    if (blockComment) { if (char === '*' && next === '/') { blockComment = false; index += 1; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (char === '\\') { escaped = true; continue; }
      if (char === quote) quote = '';
      continue;
    }
    if (char === '/' && next === '/') { lineComment = true; index += 1; continue; }
    if (char === '/' && next === '*') { blockComment = true; index += 1; continue; }
    if (char === '"' || char === "'" || char === '`') { quote = char; continue; }
    if (char === '{') depth += 1;
    if (char === '}' && --depth === 0) return source.slice(start, index + 1);
  }
  throw new Error(`Fonction non terminée : ${signature}`);
}

function makeUnlockHarness(record, password, verify = (value, saved) => verifyPasswordRecordV40(value, saved, webcrypto)) {
  const input = { value: password, focus() {} };
  const error = { textContent: '' };
  const button = { disabled: false };
  const form = {
    classList: { remove() {}, add() {} },
    get offsetWidth() { return 10; }
  };
  const overlay = {
    style: {}, isConnected: true,
    classList: { add() {} },
    querySelector(selector) {
      return ({ '#v40-unlock-form': form, '#v40-lock-password': input, '#v40-lock-error': error, '#v40-unlock-submit': button })[selector] || null;
    }
  };
  const shell = { classList: { remove() {} } };
  const state = { v7Locked: true, prefs: { v8LockPassword: record }, v40LockClock: null };
  const context = {
    state,
    document: { getElementById: id => id === 'v7-lock-screen' ? overlay : id === 'desktop-shell' ? shell : null },
    window: { setTimeout() { return 1; } },
    v40PasswordStatus: value => normalizePasswordRecordV40(value).status,
    v40VerifyPassword: verify,
    v9MakePasswordRecord: async () => record,
    v9SavePasswordRecord: async () => {},
    sound() {}, activeWindow: () => null, focusWindow() {}, console,
    Uint8Array, TextEncoder, atob
  };
  const source = extractFunction(globalThis.__v40AppSource, 'async function v40Unlock()');
  vm.runInNewContext(`let v40UnlockPending=false; ${source}; globalThis.runUnlock=v40Unlock;`, context);
  return { runUnlock: context.runUnlock, state, input, error, button, overlay };
}

test('le parcours V40 réel refuse le mauvais mot de passe puis déverrouille avec le bon', async () => {
  const record = await makeRecord('Jacopo-unlock-v40', { iterations: 100_000, algorithm: 'PBKDF2-SHA-256', version: 1 });
  const source = await readFile(new URL('../app.js', import.meta.url), 'utf8');
  globalThis.__v40AppSource = source;
  try {
    const wrong = makeUnlockHarness(record, 'incorrect');
    assert.equal(await wrong.runUnlock(), false);
    assert.equal(wrong.state.v7Locked, true);
    assert.match(wrong.error.textContent, /Mot de passe incorrect/);
    const valid = makeUnlockHarness(record, 'Jacopo-unlock-v40');
    assert.equal(await valid.runUnlock(), true);
    assert.equal(valid.state.v7Locked, false);
    assert.equal(valid.overlay.style.pointerEvents, 'none');
  } finally { delete globalThis.__v40AppSource; }
});

test('le garde anti-double déverrouillage V40 empêche deux vérifications simultanées', async () => {
  const record = await makeRecord('Jacopo-double-v40', { iterations: 100_000, algorithm: 'PBKDF2-SHA-256', version: 1 });
  const source = await readFile(new URL('../app.js', import.meta.url), 'utf8');
  globalThis.__v40AppSource = source;
  let release;
  const delayed = new Promise(resolve => { release = resolve; });
  let calls = 0;
  try {
    const harness = makeUnlockHarness(record, 'Jacopo-double-v40', async () => { calls += 1; await delayed; return true; });
    const first = harness.runUnlock();
    const second = await harness.runUnlock();
    assert.equal(second, false);
    assert.equal(calls, 1);
    release();
    assert.equal(await first, true);
    assert.equal(harness.state.v7Locked, false);
  } finally { delete globalThis.__v40AppSource; }
});
