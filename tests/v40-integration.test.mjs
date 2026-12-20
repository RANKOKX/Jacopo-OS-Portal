import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const text = async path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('le formulaire de déverrouillage V40 est unique et sans double gestion Entrée', async () => {
  const app = await text('app.js');
  const start = app.indexOf('/* Déverrouillage V40');
  const end = app.indexOf('/* Corbeille V40', start);
  assert.ok(start >= 0 && end > start);
  const source = app.slice(start, end);
  assert.equal((source.match(/id="v40-unlock-form"/g) || []).length, 1);
  assert.equal((source.match(/form\.addEventListener\('submit'/g) || []).length, 1);
  assert.doesNotMatch(source, /addEventListener\(['"]keydown['"]|requestSubmit\(/);
  assert.match(source, /v7Lock=v40LockNow/);
  assert.match(source, /v7Unlock=v40Unlock/);
  assert.match(source, /normalizePasswordRecordV40/);
  assert.match(source, /verifyPasswordRecordV40/);
});

test('les formulaires de mot de passe ont un verrou anti-double soumission', async () => {
  const app = await text('app.js');
  const start = app.indexOf('function v40BindPasswordForm');
  const end = app.indexOf('v8BindPasswordForm=v40BindPasswordForm', start);
  const source = app.slice(start, end);
  assert.match(source, /form\.dataset\.v40Busy==='1'/);
  assert.match(source, /remove\.dataset\.v40Busy==='1'/);
  assert.match(source, /v9SavePasswordRecord\(record\)/);
  assert.match(source, /v9SavePasswordRecord\(null\)/);
});

test('le dépôt pointeur identifie la cible réelle du Dock et annule hors cible', async () => {
  const app = await text('app.js');
  const start = app.indexOf('/* Bureau V40');
  const end = app.indexOf('/* Navigateur V40', start);
  const source = app.slice(start, end);
  assert.match(source, /setPointerCapture/);
  assert.match(source, /elementFromPoint\(event\.clientX,event\.clientY\)/);
  assert.match(source, /#dock-trash/);
  assert.match(source, /#dock \.dock-app\[data-app\]/);
  assert.match(source, /v5HandleItemDrop\(button\.dataset\.id,\{type:'trash'/);
  assert.match(source, /Déplacement annulé/);
});

test('le rendu navigateur refuse Google avant de créer une iframe', async () => {
  const app = await text('app.js');
  const start = app.indexOf('function renderBrowserV40');
  const end = app.indexOf('renderBrowser=renderBrowserV40', start);
  const source = app.slice(start, end);
  const blocked = source.indexOf('if(!classification.allowed)');
  const iframe = source.indexOf("document.createElement('iframe')");
  const setSrc = source.indexOf('frame.src=url');
  assert.ok(blocked >= 0 && iframe > blocked && setSrc > iframe);
  assert.match(source, /Ouvrir dans Chrome/);
  assert.match(source, /wikipediaSearchUrlV40\(query\)/);
  assert.match(source, /Ouvrir Google/);
  assert.doesNotMatch(source, /igu=1/);
});

test('l’URL Google n’est plus la page par défaut ni la cible d’un iframe', async () => {
  const app = await text('app.js');
  const stateStart = app.indexOf('const state = {');
  const stateEnd = app.indexOf('};', stateStart);
  const stateBlock = app.slice(stateStart, stateEnd);
  assert.match(stateBlock, /browserUrl:''/);
  const start = app.indexOf('function v40BrowserTab');
  const end = app.indexOf('function v40BrowserTitle', start);
  assert.match(app.slice(start, end), /url:''/);
  assert.doesNotMatch(app.slice(start, end), /google\.com/);
});

test('toutes les surfaces de lancement consomment les logos SVG physiques', async () => {
  const app = await text('app.js');
  const source = app.slice(app.indexOf('function v40PhysicalAppIcon'), app.indexOf('/* Déverrouillage V40'));
  for (const selector of ['.desktop-icon[data-kind="app"][data-id]', '#dock .dock-app[data-app]', '.search-result[data-app]', '.launch-app[data-launch]', '.os-window[data-app]']) {
    assert.ok(source.includes(selector), `Surface non couverte : ${selector}`);
  }
  assert.match(source, /appIconPathV40\(appId\)/);
  assert.match(source, /jacopo-app-logo/);
  const icons = await readdir(new URL('../assets/icons/apps/', import.meta.url));
  assert.ok(icons.filter(name => name.endsWith('.svg')).length >= 24);
});

test('la version cache et la politique de Dock sont cohérentes', async () => {
  const app = await text('app.js');
  const html = await text('index.html');
  const sw = await text('service-worker.js');
  assert.match(app, /service-worker\.js\?v=40\.0/);
  assert.match(html, /v40-golden-gate\.css\?v=40\.0/);
  assert.match(sw, /jacopo-os-v40-shell/);
  assert.match(sw, /v40-workspace\.js\?v=40\.0/);
  assert.match(app, /delete safe\.dockPosition/);
  assert.match(app, /setProperty\('bottom','13px','important'\)/);
  assert.match(html, /jacopo-system-logo[^>]+trash\.svg/);
});

test('les configurations et règles protégées restent présentes', async () => {
  for (const path of ['firebase-config.js', 'google-drive-config.js', 'firestore.rules', 'storage.rules', 'privacy.html']) {
    const value = await text(path);
    assert.ok(value.length > 100, `${path} semble incomplet`);
  }
  const app = await text('app.js');
  assert.match(app, /scope:'https:\/\/www\.googleapis\.com\/auth\/drive\.file'/);
  const privacy = await text('privacy.html');
  assert.match(privacy, /V40\.0/);
  assert.match(privacy, /Wikipédia/);
});


test('les anciens timers V39 ne rétrogradent jamais les métadonnées du bureau V40', async () => {
  const app = await text('app.js');
  const start = app.indexOf('function v39ApplyWorkspace');
  const end = app.indexOf('const v39SavePrefsBase', start);
  const source = app.slice(start, end);
  assert.match(source, /root\.classList\.contains\('v40-workspace'\)/);
  assert.match(source, /v40ApplyWorkspace\(\);.*return;/s);
});

test('le moteur de corbeille met bien à jour les éléments Firestore et rafraîchit les fenêtres', async () => {
  const app = await text('app.js');
  const start = app.indexOf('async function v40TrashItem');
  const end = app.indexOf('trashItem=v40TrashItem', start);
  const source = app.slice(start, end);
  assert.match(source, /updateDoc\(state\.fb\.doc\(itemsRef\(\),id\)/);
  assert.match(source, /serverTimestamp\(\)/);
  assert.match(source, /renderDesktopIcons\(\)/);
  assert.match(source, /refreshOpenWindows\(\)/);
});

test('la reprise au démarrage et le verrouillage manuel passent par la même implémentation V40', async () => {
  const app = await text('app.js');
  assert.match(app, /v7Lock=v40LockNow/);
  assert.match(app, /if\(state\.prefs\.v7LockOnStart===true\)setTimeout\(v7Lock,250\)/);
  assert.match(app, /overlay\.style\.pointerEvents='none'/);
  assert.match(app, /v40UnlockPending/);
});
