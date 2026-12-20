import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const read = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8');
const readBytes = relative => readFile(fileURLToPath(new URL(`../${relative}`, import.meta.url)));
const sha256 = value => createHash('sha256').update(value).digest('hex');

const protectedHashes = {
  'firebase-config.js': '5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86',
  'google-drive-config.js': '6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e',
  'firestore.rules': '7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1',
  'storage.rules': '7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8'
};

test('la version active V40 est cohérente entre application, HTML, manifeste et cache', async () => {
  const [app, html, manifestText, sw, module] = await Promise.all([
    read('app.js'), read('index.html'), read('manifest.webmanifest'), read('service-worker.js'), read('assets/v38-workspace.js')
  ]);
  const manifest = JSON.parse(manifestText);
  assert.match(app, /JACOPO_V39_VERSION/);
  assert.match(app, /root\.dataset\.jacopoVersion=JACOPO_V39_VERSION/);
  assert.match(app, /root\.dataset\.jacopoCache=JACOPO_V39_CACHE/);
  assert.match(html, /Jacopo OS Portal — V40 Golden Gate/);
  assert.equal(manifest.name, 'Jacopo OS Portal V40');
  assert.equal(manifest.lang, 'fr-FR');
  assert.match(sw, /const VERSION='jacopo-os-v40-shell'/);
  assert.match(module, /38\.0\.0/);
});

test('le moteur V38 est chargé comme module local et réutilise les analyseurs V36', async () => {
  const app = await read('app.js');
  const module = await read('assets/v38-workspace.js');
  assert.match(app, /assets\/v38-workspace\.js\?v=38\.0/);
  assert.match(module, /from '\.\/v36-workspace\.js\?v=36\.0'/);
  assert.match(module, /export function normalizeFilterConfigV38/);
  assert.match(module, /export function filterMatrixRowsV38/);
  assert.doesNotMatch(module, /https?:\/\//i);
});

test('les filtres avancés sont branchés au moteur de classeur existant', async () => {
  const app = await read('app.js');
  assert.match(app, /columnFiltersBySheet=\{\}/);
  assert.match(app, /visibleSheetRowIndexes\(\)/);
  assert.match(app, /getFiltersV38:\(\)=>v10Clone\(activeColumnFilters\(\)\)/);
  assert.match(app, /previewFiltersV38:options=>filterMatrixRowsV38\(current\(\)\.data/);
  assert.match(app, /setFiltersV38:options=>/);
  assert.match(app, /filterMatrixRowsV38\(current\(\)\.data,normalized/);
});

test('les critères combinables sont bornés, uniques et validés avant application', async () => {
  const module = await read('assets/v38-workspace.js');
  const app = await read('app.js');
  assert.match(module, /V38_MAX_FILTER_RULES = 8/);
  assert.match(module, /Chaque critère doit utiliser une colonne différente/);
  assert.match(module, /source\.logic === 'or' \? 'or' : 'and'/);
  assert.match(app, /Toutes les conditions \(ET\)/);
  assert.match(app, /Au moins une condition \(OU\)/);
  assert.match(app, /Maximum de 8 critères atteint/);
});

test('les opérateurs texte, nombres, dates, plages et cellules vides sont exposés dans le dialogue', async () => {
  const app = await read('app.js');
  for (const token of ['contains','not-contains','equals','not-equals','starts-with','ends-with','gt','gte','lt','lte','between','empty','not-empty']) {
    assert.ok(app.includes(`['${token}'`), `opérateur absent du dialogue : ${token}`);
  }
  assert.match(app, /\['auto','Automatique'\].*\['text','Texte'\].*\['number','Nombre'\].*\['date','Date'\]/s);
});

test('les filtres restent non destructifs et les exports complets utilisent la matrice source', async () => {
  const module = await read('assets/v38-workspace.js');
  const app = await read('app.js');
  assert.match(module, /matrice source n’est jamais mutée/);
  assert.match(module, /const allRows = matrix\.map/);
  assert.match(app, /const values=current\(\)\.data\.map/);
  assert.match(app, /const rows=current\(\)\.data\.map/);
  assert.match(app, /columnFiltersBySheet\[active\]=normalized;rowPage=0/);
  assert.doesNotMatch(app.slice(app.indexOf('getFiltersV38:'), app.indexOf('getFiltersV38:') + 1300), /markDirty\(\)|snapshot\(\)/);
});

test('les filtres sont isolés par feuille et remis à zéro à l’import ou à la création', async () => {
  const app = await read('app.js');
  assert.match(app, /columnFiltersBySheet\[active\]\|\|\{filters:\[\],logic:'and',hasHeader:true\}/);
  assert.ok((app.match(/columnFiltersBySheet=\{\};/g) || []).length >= 3, 'réinitialisation à la création/import attendue');
  assert.match(app, /activeColumnFilters\(\)/);
});

test('la commande de filtre, le dialogue accessible et les styles V38 restent chargés dans V39', async () => {
  const [app, html, css] = await Promise.all([read('app.js'), read('index.html'), read('assets/v38-golden-gate.css')]);
  assert.match(app, /Filtres avancés…/);
  assert.match(app, /role:'dialog','aria-modal':'true'/);
  assert.match(app, /event\.key==='Escape'/);
  assert.match(app, /focusable\.at\(-1\)/);
  assert.match(html, /assets\/v38-golden-gate\.css\?v=39\.0/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css, /@media\(forced-colors:active\)/);
  assert.match(css, /html\.dark-ui/);
});

test('le Service Worker précache les nouvelles ressources et les dépendances historiques sans doublon', async () => {
  const sw = await read('service-worker.js');
  const body = sw.match(/const SHELL=\[(.*?)\];/s)?.[1] || '';
  const paths = [...body.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.ok(paths.includes('./assets/v38-workspace.js?v=38.0'));
  assert.ok(paths.includes('./assets/v38-golden-gate.css?v=39.0'));
  assert.ok(paths.includes('./assets/v37-workspace.js?v=37.0'));
  assert.ok(paths.includes('./assets/v36-workspace.js?v=36.0'));
  assert.equal(paths.length, new Set(paths).size);
  assert.match(sw, /const VERSION='jacopo-os-v40-shell'/);
});

test('Firebase, Google Drive et les règles restent identiques à la base V37', async () => {
  for (const [path, expected] of Object.entries(protectedHashes)) {
    assert.equal(sha256(await read(path)), expected, `${path} modifié`);
  }
});

test('privacy, Dock fixe, fonds/crédits et documentation V38 restent présents', async () => {
  const [app, privacy, readme, notices] = await Promise.all([read('app.js'), read('privacy.html'), read('README.md'), read('THIRD_PARTY_NOTICES.md')]);
  for (const path of ['privacy.html','assets/wallpapers/CREDITS.md','V37_CHECKLIST.md','V37_FILE_MANIFEST.txt','V38_CHECKLIST.md','V38_FILE_MANIFEST.txt']) assert.ok((await read(path)).length > 0, `fichier absent : ${path}`);
  assert.match(app, /dock\.style\.setProperty\('bottom','13px','important'\)/);
  assert.match(app, /dock\.dataset\.position='bottom'/);
  assert.match(privacy, /Service Worker V38/);
  assert.match(privacy, /Filtres du Tableur V38/);
  assert.match(privacy, /drive\.file/);
  assert.match(readme, /Filtres avancés non destructifs/i);
  assert.match(notices, /V38 n’ajoute aucune bibliothèque tierce/);
});

test('le manifeste historique V38 conserve ses 189 entrées et les empreintes des fichiers restés inchangés', async () => {
  const manifest = await read('V38_FILE_MANIFEST.txt');
  assert.match(manifest, /# Total : 189 fichiers \| ajoutés : 6 \| modifiés : 12 \| inchangés : 171 \| supprimés : 0\./);
  const entries = [...manifest.matchAll(/^(Ajouté|Modifié|Inchangé) \| ([a-f0-9]{64}|—) \| (.+)$/gm)];
  assert.equal(entries.length, 189);
  assert.equal(entries.filter(([, , hash]) => hash !== '—').length, 188);
  const added = entries.filter(([, status]) => status === 'Ajouté');
  const modified = entries.filter(([, status]) => status === 'Modifié');
  const unchanged = entries.filter(([, status]) => status === 'Inchangé');
  assert.equal(added.length, 6);
  assert.equal(modified.length, 12);
  assert.equal(unchanged.length, 171);
  const updatedByV39 = new Set([
    'README.md', 'THIRD_PARTY_NOTICES.md', 'app.js', 'index.html', 'manifest.webmanifest', 'privacy.html',
    'service-worker.js', 'tests/v33-integration.test.mjs', 'tests/v34-integration.test.mjs',
    'tests/v35-integration.test.mjs', 'tests/v36-integration.test.mjs', 'tests/v37-integration.test.mjs',
    'tests/v38-integration.test.mjs'
  ]);
  for (const [, , expected, path] of entries) {
    if (path === 'V38_FILE_MANIFEST.txt' || updatedByV39.has(path)) continue;
    assert.equal(sha256(await readBytes(path)), expected, `empreinte du manifeste V38 incorrecte : ${path}`);
  }
  assert.match(await read('privacy.html'), /Dernière mise à jour : 20 décembre 2026 — V40\.0/);
  assert.match(await read('privacy.html'), /Google et ses pages de connexion/);
});
