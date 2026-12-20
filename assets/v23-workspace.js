/* Jacopo OS Portal V23 — outils métiers complémentaires, sans dépendance distante. */
export const JACOPO_V23_VERSION = '23.0';
const LF = String.fromCharCode(10);
const CR = String.fromCharCode(13);

export function parseJacopoCellAddressV23(value) {
  const match = /^\$?([A-Z]{1,3})\$?([1-9]\d*)$/i.exec(String(value || '').trim());
  if (!match) return null;
  let column = 0;
  for (const letter of match[1].toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64;
  const row = Number(match[2]);
  if (!Number.isSafeInteger(row) || row > 10000 || column > 200) return null;
  return { row: row - 1, column: column - 1 };
}

export function parseJacopoRangeV23(value) {
  const parts = String(value || '').trim().split(':');
  if (parts.length > 2) return null;
  const start = parseJacopoCellAddressV23(parts[0]);
  const end = parseJacopoCellAddressV23(parts[1] || parts[0]);
  if (!start || !end || end.row < start.row || end.column < start.column) return null;
  if ((end.row - start.row + 1) * (end.column - start.column + 1) > 250000) return null;
  return { start, end };
}

export function parseJacopoDelimitedV23(input, delimiter) {
  const source = String(input ?? '').replace(/^\uFEFF/, '');
  if (!source) return [];
  let separator = delimiter;
  if (!separator) {
    const candidates = ['\t', ';', ','];
    const counts = new Map(candidates.map(candidate => [candidate, 0]));
    let inQuotes = false;
    for (let index = 0; index < source.length; index += 1) {
      const char = source[index];
      if (char === '"') {
        if (inQuotes && source[index + 1] === '"') index += 1;
        else inQuotes = !inQuotes;
      } else if ((char === LF || char === CR) && !inQuotes) break;
      else if (!inQuotes && counts.has(char)) counts.set(char, counts.get(char) + 1);
    }
    separator = candidates.sort((left, right) => counts.get(right) - counts.get(left))[0];
  }
  if (typeof separator !== 'string' || separator.length !== 1 || separator === '"' || separator === LF || separator === CR) throw new Error('Séparateur CSV invalide.');
  const rows = [];
  let row = [], cell = '', quoted = false, afterQuote = false;
  const finishRow = () => { row.push(cell); rows.push(row); row = []; cell = ''; afterQuote = false; };
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') { cell += '"'; index += 1; }
        else { quoted = false; afterQuote = true; }
      } else cell += char;
      continue;
    }
    if (char === separator) { row.push(cell); cell = ''; afterQuote = false; continue; }
    if (char === LF || char === CR) {
      if (char === CR && source[index + 1] === LF) index += 1;
      finishRow();
      continue;
    }
    if (afterQuote) {
      if (char === ' ' || char === '\t') continue;
      throw new Error('Texte inattendu après un champ CSV entre guillemets.');
    }
    if (char === '"') {
      if (cell.length) throw new Error('Guillemet inattendu au milieu d’un champ CSV.');
      quoted = true;
      continue;
    }
    cell += char;
  }
  if (quoted) throw new Error('Champ CSV entre guillemets non terminé.');
  if (row.length || cell !== '' || afterQuote || rows.length === 0) { row.push(cell); rows.push(row); }
  const width = Math.max(0, ...rows.map(entry => entry.length));
  return rows.map(entry => Array.from({ length: width }, (_, index) => entry[index] ?? ''));
}

export function analyseJacopoRangeV23(matrix) {
  const cells = Array.isArray(matrix) ? matrix.flat() : [];
  const formulas = cells.filter(value => typeof value === 'string' && value.trim().startsWith('='));
  const constants = cells.filter(value => !(typeof value === 'string' && value.trim().startsWith('=')) && value !== '' && value !== null && value !== undefined);
  const numbers = constants.map(value => typeof value === 'number' ? value : String(value).trim() !== '' ? Number(String(value).replace(',', '.')) : NaN).filter(Number.isFinite);
  const sorted = [...numbers].sort((a, b) => a - b);
  const sum = numbers.reduce((total, value) => total + value, 0);
  const mean = numbers.length ? sum / numbers.length : null;
  const median = !sorted.length ? null : sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
  const variance = mean === null ? null : numbers.reduce((total, value) => total + (value - mean) ** 2, 0) / numbers.length;
  return {
    total: cells.length,
    filled: constants.length + formulas.length,
    empty: cells.length - constants.length - formulas.length,
    formulas: formulas.length,
    text: constants.filter(value => typeof value === 'string' && value.trim() !== '' && !Number.isFinite(Number(value.replace(',', '.')))).length,
    numeric: numbers.length,
    sum,
    mean,
    median,
    min: sorted.length ? sorted[0] : null,
    max: sorted.length ? sorted[sorted.length - 1] : null,
    standardDeviation: variance === null ? null : Math.sqrt(variance)
  };
}

export function serialiseJacopoCsvV23(rows, delimiter = ';') {
  return (rows || []).map(row => (row || []).map(value => {
    let text = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(text)) text = `'${text}`;
    if (text.includes('"') || text.includes(delimiter) || text.includes(LF) || text.includes(CR)) text = `"${text.replace(/"/g, '""')}"`;
    return text;
  }).join(delimiter)).join(LF);
}

function fileBase(value, fallback = 'jacopo-export') {
  const clean = String(value || fallback).replace(/\.[^.]+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
  return clean || fallback;
}

function downloadV23(content, name, mime = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function showV23Report(title, lines) {
  const dialog = document.createElement('dialog');
  dialog.className = 'v23-report-dialog';
  const heading = document.createElement('header');
  const titleNode = document.createElement('strong');
  titleNode.textContent = title;
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'tool-button'; close.textContent = 'Fermer';
  close.addEventListener('click', () => { if (typeof dialog.close === 'function') dialog.close(); else dialog.remove(); });
  heading.append(titleNode, close);
  const body = document.createElement('pre');
  body.textContent = lines.join(LF);
  dialog.append(heading, body);
  document.body.append(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
}

function makeV23Actions(target, label, entries) {
  if (target.querySelector(':scope > .v23-workbench')) return;
  const bar = document.createElement('section');
  bar.className = 'v23-workbench';
  bar.setAttribute('aria-label', label);
  const caption = document.createElement('span');
  caption.className = 'v23-workbench-label'; caption.textContent = 'OUTILS V23';
  bar.append(caption);
  entries.forEach(([text, action, title]) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'tool-button v23-tool-button';
    button.textContent = text; button.title = title || text;
    button.addEventListener('click', () => {
      try { action(); } catch (error) { console.error('Outil V23 indisponible', error); showV23Report('Action impossible', [error?.message || 'Une erreur inattendue est survenue.']); }
    });
    bar.append(button);
  });
  const toolbar = target.querySelector('.v6-doc-toolbar,.v10-sheet-ribbon,.v6-pdf-tools,.v8-editor-head,.app-toolbar,.browser-top,.v8-editor-foot');
  if (toolbar) toolbar.append(bar); else target.prepend(bar);
}

function getVisibleFinderRows(target) {
  return [...target.querySelectorAll('#file-grid .file-card[data-id]')].filter(card => card.getClientRects().length).map(card => {
    const name = card.querySelector('.file-name')?.textContent?.trim() || 'Sans nom';
    const details = card.querySelector('small')?.textContent?.trim() || '';
    return [name, details, card.dataset.id || ''];
  });
}

function installForWindow(win) {
  if (!win?.isConnected) return;
  const app = win.dataset.app;
  const target = win.querySelector('.window-content');
  if (!target || target.querySelector(':scope > .v23-workbench')) return;
  if (app === 'jacopo-sheet') {
    makeV23Actions(target, 'Outils avancés du Tableur', [
      ['Analyser plage', () => {
        const api = target.__v13WorkbookApi;
        if (!api) throw new Error('Le classeur n’est pas encore prêt.');
        const project = api.getProject();
        const sheet = project.sheets?.[project.activeSheet || 0];
        const data = sheet?.data || [];
        const maxRow = Math.max(1, data.length);
        const maxCol = Math.max(1, ...data.map(row => row.length));
        const defaultRange = `A1:${columnName(maxCol)}${maxRow}`;
        const address = prompt('Plage à analyser (ex. A1:D50). Les formules seront comptées séparément.', defaultRange);
        if (!address) return;
        const range = parseJacopoRangeV23(address);
        if (!range) throw new Error('Plage invalide ou trop grande. Limite : 250 000 cellules, lignes 1 à 10 000 et colonnes A à GRH (200).');
        const matrix = [];
        for (let row = range.start.row; row <= range.end.row; row += 1) matrix.push(Array.from({ length: range.end.column - range.start.column + 1 }, (_, offset) => data[row]?.[range.start.column + offset] ?? ''));
        const result = analyseJacopoRangeV23(matrix);
        const number = value => value === null ? '—' : new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 }).format(value);
        const lines = [`Feuille : ${sheet?.name || 'Feuille active'}`, `Plage : ${address.toUpperCase()}`, `Cellules : ${result.total}`, `Renseignées : ${result.filled}`, `Vides : ${result.empty}`, `Formules (comptées, non recalculées ici) : ${result.formulas}`, `Textes : ${result.text}`, `Constantes numériques : ${result.numeric}`, `Somme : ${number(result.sum)}`, `Moyenne : ${number(result.mean)}`, `Médiane : ${number(result.median)}`, `Minimum : ${number(result.min)}`, `Maximum : ${number(result.max)}`, `Écart-type population : ${number(result.standardDeviation)}`, '', 'Note : les statistiques numériques portent sur les constantes numériques. Les résultats des formules ne sont pas recalculés par cet outil.'];
        showV23Report('Analyse de plage', lines);
        downloadV23(lines.join(LF), `${fileBase(api.getName(), 'classeur')}-analyse.txt`);
      }, 'Rapport statistique sur la plage choisie'],
      ['Importer CSV / TSV', () => {
        const api = target.__v13WorkbookApi;
        if (!api) throw new Error('Le classeur n’est pas encore prêt.');
        const picker = document.createElement('input'); picker.type = 'file'; picker.accept = '.csv,.tsv,.txt,text/csv,text/tab-separated-values';
        picker.addEventListener('change', async () => {
          const file = picker.files?.[0]; if (!file) return;
          try {
            const rows = parseJacopoDelimitedV23(await file.text());
            if (!rows.length) throw new Error('Le fichier ne contient aucune donnée.');
            const selection = api.getActiveSelection();
            const start = prompt('Cellule de départ (A1, B3…).', `${columnName(selection.column + 1)}${selection.row + 1}`);
            if (!start) return;
            const point = parseJacopoCellAddressV23(start);
            if (!point) throw new Error('Adresse de départ invalide.');
            if (rows.length + point.row > 10000 || rows[0].length + point.column > 200 || rows.reduce((total, entry) => total + entry.length, 0) > 200000) throw new Error('Import trop volumineux pour la feuille (maximum 10 000 lignes, 200 colonnes et 200 000 cellules collées).');
            const count = api.pasteMatrix(point.row, point.column, rows);
            if (count === false) throw new Error('Le collage a été refusé par le classeur.');
            showV23Report('Import terminé', [`Fichier : ${file.name}`, `Lignes : ${rows.length}`, `Colonnes : ${rows[0].length}`, `Cellules collées : ${count}`, `Départ : ${start.toUpperCase()}`, 'Le collage est effectué dans la feuille active. Enregistrez ensuite le classeur.']);
          } catch (error) { showV23Report('Import CSV / TSV impossible', [error?.message || 'Le fichier ne peut pas être importé.']); }
        }, { once: true });
        picker.click();
      }, 'Importer un fichier CSV ou TSV à partir de la cellule active'],
      ['Remplir vers le bas / droite', () => {
        const api = target.__v13WorkbookApi;
        if (!api) throw new Error('Le classeur n’est pas prêt.');
        const selection = api.getActiveSelection();
        const start = `${columnName(selection.column + 1)}${selection.row + 1}`;
        const end = prompt(`Cellule de fin depuis ${start} (même colonne ou même ligne).`, `${columnName(selection.column + 1)}${selection.row + 10}`);
        if (!end) return;
        const point = parseJacopoCellAddressV23(end);
        if (!point) throw new Error('Adresse de fin invalide.');
        const direction = point.column === selection.column && point.row > selection.row ? 'down' : point.row === selection.row && point.column > selection.column ? 'right' : null;
        if (!direction) throw new Error('La destination doit être située sous la cellule ou à sa droite.');
        const count = api.fillRange(end, direction);
        if (count === false) throw new Error('Remplissage impossible pour cette destination.');
        showV23Report('Remplissage terminé', [`Cellule source : ${start}`, `Destination : ${end.toUpperCase()}`, `Cellules alimentées : ${count}`, 'Les références relatives des formules sont décalées par le moteur du classeur.']);
      }, 'Recopier une valeur ou une formule avec translation relative']
    ]);
  } else if (app === 'jacopo-slides') {
    makeV23Actions(target, 'Outils de présentation', [
      ['Exporter les notes', () => {
        const api = target.__v14DeckApi;
        if (!api) throw new Error('La présentation n’est pas prête.');
        const notes = api.exportNotes();
        downloadV23(notes, `${fileBase(target.querySelector('[data-v10-deck-name]')?.value, 'presentation')}-notes.txt`);
        showV23Report('Notes exportées', [`Diapositives : ${api.getSlideCount()}`, `Caractères exportés : ${notes.length}`, 'Les notes restent également dans le projet Jacopo.']);
      }, 'Exporter les notes du présentateur dans un fichier texte'],
      ['Fiche de présentation', () => {
        const api = target.__v14DeckApi;
        if (!api) throw new Error('La présentation n’est pas prête.');
        const count = api.getSlideCount();
        const lines = [`Présentation : ${target.querySelector('[data-v10-deck-name]')?.value || 'Sans titre'}`, `Nombre de diapositives : ${count}`, `Notes exportées : ${api.exportNotes().length} caractères`, 'Formats de sortie déjà disponibles : projet Jacopo (.jdeck.json), PPTX et impression PDF.'];
        downloadV23(lines.join(LF), `${fileBase(target.querySelector('[data-v10-deck-name]')?.value, 'presentation')}-fiche.txt`);
      }, 'Créer une fiche récapitulative de la présentation']
    ]);
  } else if (app === 'jacopo-text') {
    makeV23Actions(target, 'Outils éditoriaux', [
      ['Insérer une structure', () => {
        const editor = target.querySelector('[data-editor]');
        if (!editor) throw new Error('Éditeur de texte introuvable.');
        const html = '<h1>Titre du document</h1><p>Résumé introductif.</p><h2>Contexte</h2><p>Présentez le contexte et les objectifs.</p><h2>Développement</h2><p>Organisez les idées et les éléments de preuve.</p><h2>Conclusion</h2><p>Synthétisez les points essentiels.</p>';
        editor.focus();
        if (document.queryCommandSupported?.('insertHTML')) document.execCommand('insertHTML', false, html);
        else editor.insertAdjacentHTML('beforeend', html);
        editor.dispatchEvent(new Event('input', { bubbles: true }));
      }, 'Insérer une structure éditoriale à l’emplacement du curseur'],
      ['Statistiques du document', () => {
        const editor = target.querySelector('[data-editor]');
        if (!editor) throw new Error('Éditeur introuvable.');
        const text = editor.innerText || '';
        const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
        const paragraphs = [...editor.querySelectorAll('p')].length;
        const headings = [...editor.querySelectorAll('h1,h2,h3')].length;
        const lines = [`Document : ${target.querySelector('[data-doc-name]')?.value || 'Sans titre'}`, `Mots : ${words}`, `Caractères : ${text.length}`, `Paragraphes : ${paragraphs}`, `Titres : ${headings}`, `Temps de lecture estimé : ${Math.max(1, Math.ceil(words / 220))} min`];
        showV23Report('Statistiques éditoriales', lines);
        downloadV23(lines.join(LF), `${fileBase(target.querySelector('[data-doc-name]')?.value, 'document')}-statistiques.txt`);
      }, 'Compter mots, caractères, paragraphes, titres et temps de lecture']
    ]);
  } else if (app === 'jacopo-pdf') {
    makeV23Actions(target, 'Outils PDF', [
      ['Exporter la page en PNG', () => {
        const canvas = target.querySelector('[data-pdf-canvas]');
        if (!canvas || canvas.width < 2 || canvas.height < 2) throw new Error('Ouvrez d’abord un PDF et affichez la page à exporter.');
        canvas.toBlob(blob => { if (!blob) { showV23Report('Export PNG impossible', ['Le navigateur n’a pas pu générer le PNG de cette page.']); return; } downloadV23(blob, `jacopo-pdf-page-${target.querySelector('[data-page-value]')?.textContent?.split('/')[0]?.trim() || '1'}.png`); }, 'image/png');
      }, 'Exporter la page actuellement rendue en image PNG'],
      ['Exporter les notes', () => {
        const notes = target.querySelector('[data-pdf-notes]')?.value || '';
        if (!notes.trim()) throw new Error('Aucune note n’a été saisie pour ce PDF.');
        downloadV23(notes, 'jacopo-pdf-notes.txt');
      }, 'Exporter séparément les notes et annotations textuelles']
    ]);
  } else if (app === 'studio-photo') {
    makeV23Actions(target, 'Outils photo', [
      ['Fiche image', () => {
        const canvas = target.querySelector('[data-v11-photo-canvas]');
        if (!canvas) throw new Error('Toile photo indisponible.');
        const empty = target.querySelector('[data-v11-photo-empty]');
        if (empty && !empty.hidden) throw new Error('Importez une image avant de créer sa fiche.');
        const lines = [`Dimensions de la composition : ${canvas.width} × ${canvas.height} px`, `Pixels : ${(canvas.width * canvas.height).toLocaleString('fr-FR')}`, `Calques : ${target.querySelectorAll('[data-v11-photo-layers] .v11-layer-row').length}`, `Luminosité : ${target.querySelector('[data-v11-brightness]')?.value ?? '—'} %`, `Contraste : ${target.querySelector('[data-v11-contrast]')?.value ?? '—'} %`, `Saturation : ${target.querySelector('[data-v11-saturation]')?.value ?? '—'} %`, `Flou : ${target.querySelector('[data-v11-blur]')?.value ?? '—'}`];
        showV23Report('Fiche image', lines);
        downloadV23(lines.join(LF), 'jacopo-studio-photo-fiche.txt');
      }, 'Exporter les dimensions et réglages de la composition']
    ]);
  } else if (app === 'jacopo-draw') {
    makeV23Actions(target, 'Outils de dessin', [
      ['Fiche de la toile', () => {
        const canvas = target.querySelector('[data-v11-draw-composite]');
        if (!canvas) throw new Error('Toile de dessin introuvable.');
        const rows = [...target.querySelectorAll('[data-v11-layer-list] .v11-layer-row')];
        const lines = [`Dimensions : ${canvas.width} × ${canvas.height} px`, `Calques : ${rows.length}`, `Calque actif : ${target.querySelector('[data-v11-layer-list] .v11-layer-row.active button')?.textContent || 'Non identifié'}`, 'L’export PNG existant produit une image aplatie, pas un fichier vectoriel.'];
        showV23Report('Fiche de la toile', lines);
        downloadV23(lines.join(LF), 'jacopo-dessin-fiche.txt');
      }, 'Récapitulatif des dimensions et calques de dessin']
    ]);
  } else if (app === 'jacopo-video') {
    makeV23Actions(target, 'Outils de montage', [
      ['Exporter la liste de montage', () => {
        const rows = [];
        for (const [lane, selector] of [['Vidéo / image', '[data-video-lane="visual"] .v8-clip'], ['Audio', '[data-video-lane="audio"] .v8-clip']]) {
          target.querySelectorAll(selector).forEach((clip, index) => {
            const name = clip.querySelector('b')?.textContent?.trim() || 'Clip';
            const time = clip.querySelector('small')?.textContent?.trim() || '';
            rows.push([lane, index + 1, name, time]);
          });
        }
        if (!rows.length) throw new Error('La timeline ne contient aucun média.');
        downloadV23('\uFEFF' + serialiseJacopoCsvV23([['Piste', 'Ordre', 'Média', 'Plage affichée'], ...rows]), 'jacopo-montage.csv', 'text/csv;charset=utf-8');
        showV23Report('Liste de montage exportée', [`Médias : ${rows.length}`, 'Le fichier décrit les éléments visibles de la timeline. Il ne contient pas les médias eux-mêmes.']);
      }, 'Exporter la liste visible des clips en CSV']
    ]);
  } else if (app === 'translator') {
    makeV23Actions(target, 'Outils de traduction', [
      ['Exporter la traduction', () => {
        const input = target.querySelector('[data-translate-input]')?.value || '';
        const output = target.querySelector('[data-translate-output]')?.value || '';
        if (!output.trim()) throw new Error('Aucune traduction disponible à exporter.');
        const from = target.querySelector('[data-translate-from]')?.selectedOptions?.[0]?.textContent || 'Source';
        const to = target.querySelector('[data-translate-to]')?.selectedOptions?.[0]?.textContent || 'Cible';
        const payload = [`Traduction : ${from} → ${to}`, '', 'TEXTE SOURCE', input, '', 'TRADUCTION', output].join(LF);
        downloadV23(payload, 'jacopo-traduction.txt');
      }, 'Exporter ensemble le texte source et la traduction reçue']
    ]);
  } else if (app === 'explorer') {
    makeV23Actions(target, 'Outils Finder', [
      ['Exporter cette vue en CSV', () => {
        const rows = getVisibleFinderRows(target);
        if (!rows.length) throw new Error('Aucun élément visible dans ce dossier ou cette recherche.');
        downloadV23('\uFEFF' + serialiseJacopoCsvV23([['Nom', 'Type / date affichés', 'Identifiant local'], ...rows]), 'jacopo-finder-vue.csv', 'text/csv;charset=utf-8');
        showV23Report('Inventaire exporté', [`Éléments visibles : ${rows.length}`, 'L’export porte uniquement sur le dossier ou les résultats actuellement visibles, pas sur tout le Drive.']);
      }, 'Exporter le contenu actuellement affiché dans Finder']
    ]);
  } else if (app === 'notes') {
    makeV23Actions(target, 'Outils de notes', [
      ['Exporter en Markdown', () => {
        const body = target.querySelector('#note-text')?.value;
        if (body === undefined) throw new Error('Aucune note n’est sélectionnée.');
        const title = target.querySelector('#note-title')?.value || 'Sans titre';
        downloadV23(`# ${title}${LF}${LF}${body}`, `${fileBase(title, 'note')}.md`, 'text/markdown;charset=utf-8');
      }, 'Exporter la note active dans un fichier Markdown']
    ]);
  } else if (app === 'browser') {
    makeV23Actions(target, 'Outils Navigateur', [
      ['Copier l’adresse', async () => {
        const address = target.querySelector('#browser-address')?.value?.trim();
        if (!address) throw new Error('Aucune adresse à copier.');
        try { await navigator.clipboard.writeText(address); }
        catch { showV23Report('Adresse à copier', [address]); }
      }, 'Copier l’URL de l’onglet actif']
    ]);
  } else if (app === 'calculator') {
    makeV23Actions(target, 'Outils Calculatrice', [
      ['Exporter l’historique', () => {
        const values = [...target.querySelectorAll('#calc-history .v5-list-item')].map(row => [row.textContent.trim()]);
        if (!values.length) throw new Error('Aucun calcul enregistré dans cette session.');
        downloadV23('\uFEFF' + serialiseJacopoCsvV23([['Calcul'], ...values]), 'jacopo-calculatrice-historique.csv', 'text/csv;charset=utf-8');
      }, 'Exporter les calculs de la session en CSV']
    ]);
  }
}

function columnName(number) {
  let n = Math.max(1, Number(number) || 1), result = '';
  while (n > 0) { const remainder = (n - 1) % 26; result = String.fromCharCode(65 + remainder) + result; n = Math.floor((n - 1) / 26); }
  return result;
}

export function installJacopoV23() {
  if (typeof document === 'undefined' || document.documentElement.dataset.v23Installed === 'true') return;
  document.documentElement.dataset.jacopoVersion = JACOPO_V23_VERSION;
  document.documentElement.dataset.v23Installed = 'true';
  document.documentElement.classList.add('v23-workspace');
  const dock = document.getElementById('dock');
  const pinDock = () => {
    const element = document.getElementById('dock');
    if (!element) return;
    element.classList.remove('v6-dock-left', 'v6-dock-right');
    element.style.setProperty('position', 'fixed', 'important');
    element.style.setProperty('top', 'auto', 'important');
    element.style.setProperty('bottom', '13px', 'important');
    element.style.setProperty('left', '50%', 'important');
    element.style.setProperty('right', 'auto', 'important');
    element.style.setProperty('transform', 'translateX(-50%)', 'important');
    element.dataset.position = 'bottom';
    element.setAttribute('aria-label', 'Dock — position fixe en bas');
  };
  pinDock();
  const enhance = () => {
    pinDock();
    document.querySelectorAll('.os-window[data-app]').forEach(installForWindow);
  };
  enhance();
  const observer = new MutationObserver(() => {
    if (installJacopoV23.pending) return;
    installJacopoV23.pending = true;
    queueMicrotask(() => { installJacopoV23.pending = false; try { enhance(); } catch (error) { console.warn('V23 amélioration facultative ignorée', error); } });
  });
  observer.observe(document.getElementById('window-layer') || document.body, { childList: true, subtree: true });
  document.addEventListener('click', event => {
    if (event.target.closest('#dock-position-left,#dock-position-right,[data-dock-position="left"],[data-dock-position="right"]')) {
      event.preventDefault(); event.stopImmediatePropagation(); pinDock();
    }
  }, true);
  document.addEventListener('keydown', event => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
    const app = document.querySelector('.os-window.is-active[data-app]');
    if (!app) return;
    if (event.key.toLowerCase() === 's') {
      const button = app.querySelector('[data-v6-action="save"],[data-v10-project-save],[data-photo-save],[data-v11-photo-save],[data-v11-draw-save]');
      if (button && !button.disabled) { event.preventDefault(); button.click(); }
    }
  });
  return { version: JACOPO_V23_VERSION, observer, dock };
}
