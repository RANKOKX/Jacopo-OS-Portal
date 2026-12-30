import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V18_VERSION,
  JACOPO_V18_CACHE,
  V18_SHEET_MAX_ROWS,
  V18_SHEET_MAX_COLUMNS,
  searchWorkspaceCommandsV18,
  sheetColumnLabelV18,
  getSheetViewportV18,
  getSheetPageForCellV18
} from '../../studio/modules/v18-workspace.js';
import { parseDelimitedTextV14 } from '../../studio/modules/v14-workspace.js';

test('V18 : version et cache uniques', () => {
  assert.equal(JACOPO_V18_VERSION, '18.0.0');
  assert.equal(JACOPO_V18_CACHE, 'jacopo-os-v18-shell');
});

test('recherche V18 : synonymes génériques pour lancer une application', () => {
  const commands = [{ id: 'app:jacopo-sheet', title: 'Tableur', type: 'app', keywords: ['excel', 'classeur'] }];
  assert.equal(searchWorkspaceCommandsV18(commands, 'ouvrir excel')[0].id, 'app:jacopo-sheet');
  assert.equal(searchWorkspaceCommandsV18(commands, 'lancer tableur')[0].id, 'app:jacopo-sheet');
});

test('recherche V18 : accents, ponctuation et petite faute de frappe', () => {
  const commands = [
    { id: 'app:settings', title: 'Réglages', type: 'app', keywords: ['préférences'] },
    { id: 'app:calendar', title: 'Calendrier', type: 'app', keywords: ['agenda'] }
  ];
  assert.equal(searchWorkspaceCommandsV18(commands, 'reglages')[0].id, 'app:settings');
  assert.equal(searchWorkspaceCommandsV18(commands, 'calandrier')[0].id, 'app:calendar');
});

test('recherche V18 : tous les termes contribuent et les éléments désactivés sont exclus', () => {
  const commands = [
    { id: 'a', title: 'Exporter CSV', type: 'action', keywords: ['tableur'] },
    { id: 'b', title: 'Exporter PDF', type: 'action', keywords: ['document'] },
    { id: 'c', title: 'Exporter CSV désactivé', type: 'action', disabled: true }
  ];
  assert.equal(searchWorkspaceCommandsV18(commands, 'tableur csv')[0].id, 'a');
  assert.ok(!searchWorkspaceCommandsV18(commands, 'tableur csv').some(item => item.id === 'c'));
});

test('recherche V18 : borne les résultats et accepte les requêtes vides', () => {
  const commands = Array.from({ length: 30 }, (_, index) => ({ id: `c${index}`, title: `Commande ${index}` }));
  assert.equal(searchWorkspaceCommandsV18(commands, '', 4).length, 4);
  assert.equal(searchWorkspaceCommandsV18(commands, 'commande', 5).length, 5);
});

test('colonnes du tableur : étiquettes A, Z, AA, AZ, BA et GR', () => {
  assert.deepEqual([0, 25, 26, 51, 52, 199].map(sheetColumnLabelV18), ['A', 'Z', 'AA', 'AZ', 'BA', 'GR']);
  assert.equal(sheetColumnLabelV18(200), '');
});

test('pagination V18 : parcourt les 10 000 lignes par pages de 100', () => {
  const first = getSheetViewportV18(10000, 200, 0, 0);
  const last = getSheetViewportV18(10000, 200, 999, 999);
  assert.equal(first.rowPages, 100);
  assert.equal(first.columnPages, 8);
  assert.deepEqual([first.rowStart, first.rowEnd, first.columnStart, first.columnEnd], [0, 100, 0, 26]);
  assert.deepEqual([last.rowPage, last.columnPage, last.rowStart, last.rowEnd, last.columnStart, last.columnEnd], [99, 7, 9900, 10000, 182, 200]);
});

test('pagination V18 : les pages invalides sont bornées et les feuilles vides restent navigables', () => {
  const empty = getSheetViewportV18(0, 0, 20, 20);
  assert.equal(empty.rowPages, 1);
  assert.equal(empty.columnPages, 1);
  assert.equal(empty.visibleRows, 0);
  assert.equal(empty.visibleColumns, 0);
  const bounded = getSheetViewportV18(1200, 42, 999, 999);
  assert.equal(bounded.rowPage, 11);
  assert.equal(bounded.columnPage, 1);
});

test('pagination V18 : retrouve la page d’une cellule dans la limite 10 000 × 200', () => {
  assert.deepEqual(getSheetPageForCellV18(0, 0), { rowPage: 0, columnPage: 0 });
  assert.deepEqual(getSheetPageForCellV18(9999, 199), { rowPage: 99, columnPage: 7 });
  assert.deepEqual(getSheetPageForCellV18(20000, 500), { rowPage: 99, columnPage: 7 });
  assert.equal(V18_SHEET_MAX_ROWS, 10000);
  assert.equal(V18_SHEET_MAX_COLUMNS, 200);
});


test('imports CSV/TSV : rejette les lignes au-delà de 10 000', () => {
  const tooManyRows = Array.from({ length: 10001 }, () => 'x').join(String.fromCharCode(10));
  assert.throws(() => parseDelimitedTextV14(tooManyRows, ';', { maxRows: V18_SHEET_MAX_ROWS }), /dépasse 10000 lignes/);
});

test('imports CSV/TSV : rejette les colonnes au-delà de 200', () => {
  const tooManyColumns = Array.from({ length: V18_SHEET_MAX_COLUMNS + 1 }, (_, index) => String(index)).join(';');
  assert.throws(() => parseDelimitedTextV14(tooManyColumns, ';', { maxColumns: V18_SHEET_MAX_COLUMNS }), /dépasse 200 colonnes/);
});
