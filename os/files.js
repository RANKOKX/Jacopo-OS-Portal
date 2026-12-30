// Types de fichiers, associations d'apps et icônes de documents (module pur, testé).
const EXT = {
  image: 'png jpg jpeg gif webp svg avif bmp heic', audio: 'mp3 wav ogg m4a aac flac opus', video: 'mp4 webm mov m4v ogv', pdf: 'pdf', sheet: 'xlsx xls csv tsv ods', slides: 'pptx ppt jdeck', doc: 'docx doc rtf odt',
  text: 'txt md json js mjs ts css html htm xml yml yaml log ini sh py java c cpp h srt', zip: 'zip rar 7z gz tar'
};
const MAP = Object.fromEntries(Object.entries(EXT).flatMap(([k, v]) => v.split(' ').map(e => [e, k])));
export const extOf = (name = '') => { const m = /\.([a-z0-9]{1,8})$/i.exec(name); return m ? m[1].toLowerCase() : ''; };
export function kindOf(it) {
  if (!it) return 'other'; if (it.type === 'folder') return 'folder'; if (it.type === 'note') return 'note';
  if (/\.jdeck\.json$/i.test(it.name || '')) return 'slides';
  const k = MAP[extOf(it.name)]; if (k) return k;
  const m = it.mime || ''; if (m.startsWith('image/')) return 'image'; if (m.startsWith('audio/')) return 'audio'; if (m.startsWith('video/')) return 'video'; if (m === 'application/pdf') return 'pdf'; if (m.startsWith('text/')) return 'text';
  return 'other';
}
export const KIND_LABEL = { folder: 'Dossier', note: 'Note', image: 'Image', audio: 'Audio', video: 'Vidéo', pdf: 'Document PDF', sheet: 'Classeur', slides: 'Présentation', doc: 'Document texte', text: 'Texte', zip: 'Archive', other: 'Fichier' };
const OPEN = { folder: ['explorer'], note: ['notes'], text: ['notes', 'jacopo-text'], image: ['preview', 'photos', 'studio-photo'], audio: ['music'], video: ['preview', 'jacopo-video'], pdf: ['jacopo-pdf', 'preview'], sheet: ['jacopo-sheet'], slides: ['jacopo-slides'], doc: ['jacopo-text'] };
/** Apps capables d'ouvrir l'élément, la première étant celle par défaut (modifiable par l'utilisateur). */
export function appsFor(it, defaults = {}) { const k = kindOf(it), l = [...(OPEN[k] || [])], d = defaults?.[k]; return d && l.includes(d) ? [d, ...l.filter(x => x !== d)] : l; }
export const accepts = (app, it) => (OPEN[kindOf(it)] || []).includes(app);
const TINT = { folder: ['#7cc4ff', '#2f86ef'], note: ['#ffe27a', '#f0b429'], image: ['#7be0c9', '#1f9e8a'], audio: ['#ff9bb5', '#e8416f'], video: ['#b9a2ff', '#6d4fe0'], pdf: ['#ff9f97', '#dc3b32'], sheet: ['#86e0a4', '#1f9d55'], slides: ['#ffc58a', '#ec7a1c'], doc: ['#8fbcff', '#2f6fe4'], text: ['#c9d2df', '#7e8ba0'], zip: ['#d8c6a4', '#a08250'], other: ['#ccd4df', '#8793a6'] };
const GLYPH = { note: 'M22 34h20M22 41h20M22 48h12', image: 'M19 49l8-9 6 6 5-5 7 8zM26 33a3 3 0 1 1 0-.1', audio: 'M28 48V33l13-3v15M28 48a4 4 0 1 1-4-4 4 4 0 0 1 4 4zM41 45a4 4 0 1 1-4-4 4 4 0 0 1 4 4z', video: 'M27 32v15l13-7.500z', pdf: 'M22 34h20M22 41h20M22 48h12', sheet: 'M21 32h22v17H21zM21 38h22M21 43.500h22M29 32v17', slides: 'M20 32h24v14H20zM32 46v5', doc: 'M22 32h20M22 38h20M22 44h20M22 50h12', text: 'M22 34h20M22 41h20M22 48h12', zip: 'M32 28v4M32 35v4M32 42v4M29 49h6', other: 'M24 40h16' };
let n = 0;
/** Icône de document (SVG généré, aucune image externe). */
export function docIcon(it) {
  const k = kindOf(it), [a, b] = TINT[k] || TINT.other, id = 'd' + (++n), t = document.createElement('template');
  t.innerHTML = k === 'folder'
    ? `<svg class="doc-ic" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path fill="${b}" d="M5 17a5 5 0 0 1 5-5h13.500a5 5 0 0 1 3.500 1.500L30.500 17H54a5 5 0 0 1 5 5v25H5z"/><path fill="url(#${id})" d="M4 27a5 5 0 0 1 5-5h46a5 5 0 0 1 5 5v21a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z"/><path fill="#fff" opacity=".45" d="M9 22h46a5 5 0 0 1 5 5v1.200a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5V27a5 5 0 0 1 5-5z"/></svg>`
    : `<svg class="doc-ic" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#eef1f6"/></linearGradient></defs><path fill="url(#${id})" stroke="#000" stroke-opacity=".12" d="M13 9a5 5 0 0 1 5-5h20l13 13v38a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5z"/><path fill="${b}" opacity=".28" d="M38 4l13 13H42a4 4 0 0 1-4-4z"/><path d="${GLYPH[k] || GLYPH.other}" fill="${k === 'video' ? b : 'none'}" stroke="${b}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return t.content.firstChild;
}
