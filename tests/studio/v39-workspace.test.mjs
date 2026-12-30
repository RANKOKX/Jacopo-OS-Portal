import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JACOPO_V39_VERSION,
  JACOPO_V39_CACHE,
  V39_APPLICATION_GUIDE,
  V39_COMMON_SHORTCUTS,
  getApplicationGuideV39,
  normalizeFileNameV39,
  analyzeDocumentTextV39,
  serializeCsvV39,
  buildCalendarIcsV39
} from '../../studio/modules/v39-workspace.js';

const LF = String.fromCharCode(10);
const CRLF = String.fromCharCode(13,10);
const slash = String.fromCharCode(92);

test('V39 exposes the expected version and shell cache identity', () => {
  assert.equal(JACOPO_V39_VERSION, '39.0.0');
  assert.equal(JACOPO_V39_CACHE, 'jacopo-os-v39-shell');
});

test('all 21 expected applications have one distinct and useful guide', () => {
  const expected = [
    'jacopo-sheet','jacopo-slides','jacopo-text','jacopo-pdf','studio-photo','jacopo-draw','jacopo-video','translator',
    'explorer','browser','notes','photos','music','calendar','reminders','weather','clock','calculator','wallet','shop','settings'
  ];
  const ids = V39_APPLICATION_GUIDE.map(item => item.id);
  assert.equal(ids.length, 21);
  assert.deepEqual(ids, expected);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of expected) {
    const guide = getApplicationGuideV39(id);
    assert.ok(guide);
    assert.ok(guide.name.length > 1);
    assert.ok(guide.summary.length > 20);
    assert.ok(guide.features.length > 0);
    assert.ok(guide.exports.length > 0);
    assert.ok(guide.limits.length > 20);
  }
  assert.equal(getApplicationGuideV39('missing'), null);
});

test('common shortcut catalogue is explicit and non-empty', () => {
  assert.ok(V39_COMMON_SHORTCUTS.length >= 6);
  assert.ok(V39_COMMON_SHORTCUTS.some(item => item.keys === 'F1'));
  assert.ok(V39_COMMON_SHORTCUTS.some(item => item.keys.includes('Ctrl')));
});

test('filename normalization retains French characters and strips unsafe path syntax', () => {
  assert.equal(normalizeFileNameV39('  Réunion: été / budget?.xlsx  ', 'xlsx'), 'Réunion été budget.xlsx');
  assert.equal(normalizeFileNameV39('rapport.PDF', 'pdf'), 'rapport.pdf');
  assert.equal(normalizeFileNameV39('   ', 'md'), 'Sans titre.md');
  assert.equal(normalizeFileNameV39('../photos\\vacances', ''), 'photos vacances');
  assert.ok(normalizeFileNameV39('a'.repeat(200), 'txt').length <= 124);
});

test('document statistics count accents, apostrophes, paragraphs and reading time', () => {
  const result = analyzeDocumentTextV39(`L’été n’est pas fini. Deuxième phrase !${LF}${LF}Déjà 25 élèves.`);
  assert.equal(result.words, 9);
  assert.equal(result.paragraphs, 2);
  assert.equal(result.sentences, 3);
  assert.equal(result.characters, Array.from(`L’été n’est pas fini. Deuxième phrase !${LF}${LF}Déjà 25 élèves.`).length);
  assert.equal(result.charactersNoSpaces, result.characters - 10);
  assert.equal(result.readingMinutes, 1);
  assert.deepEqual(analyzeDocumentTextV39(''), {
    words:0,characters:0,charactersNoSpaces:0,paragraphs:0,sentences:0,readingMinutes:0
  });
});

test('CSV serializes quotes, delimiters, Unicode and rows using CRLF plus UTF-8 BOM', () => {
  const csv = serializeCsvV39([['Nom','Note'],['Élève','dit "bonjour"; puis part']]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"dit ""bonjour""; puis part"'));
  assert.ok(csv.includes(CRLF));
  assert.equal(csv.split(LF).length - 1, 1);
  assert.ok(!csv.replaceAll(CRLF, '').includes(LF));
});

test('CSV formula-injection guard neutralizes formula-leading strings but not numeric cells', () => {
  const csv = serializeCsvV39([['=1+1','+SUM(A1:A2)','@import','-cmd',-42,42]], {bom:false});
  assert.equal(csv, '"\'=1+1";"\'+SUM(A1:A2)";"\'@import";"\'-cmd";"-42";"42"');
});

test('CSV accepts supported separators and can disable BOM or formula protection', () => {
  assert.equal(serializeCsvV39([['a','b']], {delimiter:'|',bom:false}), '"a"|"b"');
  assert.equal(serializeCsvV39([['=1']], {bom:false,protectFormulae:false}), '"=1"');
  assert.equal(serializeCsvV39([['a','b']], {delimiter:'? ',bom:false}), '"a";"b"');
});

test('calendar export creates a valid VCALENDAR with timed and all-day events', () => {
  const output = buildCalendarIcsV39([
    {id:'meeting-1',title:'Réunion équipe',date:'2027-01-06',time:'09:30',durationMinutes:90},
    {id:'holiday',title:'Jour férié',date:'2027-01-07'}
  ], new Date('2027-01-01T10:20:30Z'));
  assert.ok(output.startsWith('BEGIN:VCALENDAR' + CRLF));
  assert.ok(output.includes('VERSION:2.0'));
  assert.ok(output.includes('DTSTAMP:20270101T102030Z'));
  assert.ok(output.includes('DTSTART:20270106T093000'));
  assert.ok(output.includes('DTEND:20270106T110000'));
  assert.ok(output.includes('DTSTART;VALUE=DATE:20270107'));
  assert.ok(output.includes('DTEND;VALUE=DATE:20270108'));
  assert.ok(output.endsWith('END:VCALENDAR' + CRLF));
});

test('calendar export escapes text fields and strips injected line breaks', () => {
  const output = buildCalendarIcsV39([{
    id:'event-2',title:`Réunion, plan; suite${LF}BEGIN:VEVENT`,date:'2027-01-03',description:`Ligne 1${CRLF}SUMMARY:injectée`,location:'Salle A, étage 2'
  }], new Date('2027-01-01T00:00:00Z'));
  assert.ok(output.includes(`SUMMARY:Réunion${slash}, plan${slash}; suite${slash}nBEGIN:VEVENT`));
  assert.ok(output.includes(`DESCRIPTION:Ligne 1${slash}nSUMMARY:injectée`));
  assert.ok(output.includes(`LOCATION:Salle A${slash}, étage 2`));
  assert.equal(output.split('BEGIN:VEVENT').length - 1, 2);
});

test('calendar export ignores invalid dates, empty titles and non-record entries', () => {
  const output = buildCalendarIcsV39([
    null,
    {id:'bad-date',title:'Date invalide',date:'2027-02-30'},
    {id:'empty',title:'   ',date:'2027-01-01'},
    {id:'valid',title:'Conservé',date:'2027-02-28'}
  ]);
  assert.equal(output.split('BEGIN:VEVENT').length - 1, 1);
  assert.ok(output.includes('SUMMARY:Conservé'));
});

test('calendar export folds long content lines without splitting UTF-8 code points', () => {
  const output = buildCalendarIcsV39([{id:'long',title:'é'.repeat(120),date:'2027-02-28'}]);
  const physicalLines = output.split(CRLF);
  assert.ok(physicalLines.some(line => line.startsWith(' ')));
  assert.ok(physicalLines.every(line => new TextEncoder().encode(line).length <= 75));
});
