/* Jacopo OS Portal V17 — index global, recherche tolérante et diagnostics non sensibles. */
export const JACOPO_V17_VERSION = '17.0.0';
export const JACOPO_V17_CACHE = 'jacopo-os-v17-shell';

export const V17_APPLICATIONS = Object.freeze([
  Object.freeze({ id: 'jacopo-sheet', name: 'Tableur', category: 'Productivité', aliases: ['excel', 'classeur', 'feuille de calcul', 'spreadsheet'] }),
  Object.freeze({ id: 'jacopo-slides', name: 'Présentation', category: 'Productivité', aliases: ['powerpoint', 'diaporama', 'slides', 'diapositives'] }),
  Object.freeze({ id: 'jacopo-text', name: 'Texte', category: 'Productivité', aliases: ['word', 'document', 'traitement de texte', 'rédaction'] }),
  Object.freeze({ id: 'jacopo-pdf', name: 'PDF', category: 'Productivité', aliases: ['lecteur pdf', 'acrobat', 'document pdf'] }),
  Object.freeze({ id: 'studio-photo', name: 'Studio Photo', category: 'Création', aliases: ['retouche photo', 'image', 'photo editor'] }),
  Object.freeze({ id: 'jacopo-draw', name: 'Dessin', category: 'Création', aliases: ['paint', 'canvas', 'illustration'] }),
  Object.freeze({ id: 'jacopo-video', name: 'Vidéo', category: 'Création', aliases: ['montage', 'éditeur vidéo', 'video editor'] }),
  Object.freeze({ id: 'translator', name: 'Traducteur', category: 'Utilitaires', aliases: ['traduction', 'translate', 'traduire', 'langues'] }),
  Object.freeze({ id: 'explorer', name: 'Finder', category: 'Système', aliases: ['explorateur', 'fichiers', 'dossiers', 'recherche de fichiers'] }),
  Object.freeze({ id: 'browser', name: 'Navigateur', category: 'Internet', aliases: ['web', 'internet', 'browser', 'site'] }),
  Object.freeze({ id: 'notes', name: 'Notes', category: 'Productivité', aliases: ['bloc-notes', 'mémo', 'note'] }),
  Object.freeze({ id: 'photos', name: 'Photos', category: 'Médias', aliases: ['photothèque', 'galerie', 'images'] }),
  Object.freeze({ id: 'music', name: 'Musique', category: 'Médias', aliases: ['lecteur audio', 'musique', 'playlist'] }),
  Object.freeze({ id: 'calendar', name: 'Calendrier', category: 'Productivité', aliases: ['agenda', 'événements', 'date'] }),
  Object.freeze({ id: 'reminders', name: 'Rappels', category: 'Productivité', aliases: ['tâches', 'todo', 'liste de tâches'] }),
  Object.freeze({ id: 'weather', name: 'Météo', category: 'Utilitaires', aliases: ['temps', 'prévisions'] }),
  Object.freeze({ id: 'clock', name: 'Horloge', category: 'Utilitaires', aliases: ['heure', 'minuteur', 'chronomètre'] }),
  Object.freeze({ id: 'calculator', name: 'Calculatrice', category: 'Utilitaires', aliases: ['calcul', 'calculer', 'mathématiques'] }),
  Object.freeze({ id: 'wallet', name: 'Portefeuille', category: 'Personnel', aliases: ['cartes', 'passes', 'fidélité'] }),
  Object.freeze({ id: 'shop', name: 'Shop', category: 'Système', aliases: ['boutique', 'applications', 'installer'] }),
  Object.freeze({ id: 'settings', name: 'Réglages', category: 'Système', aliases: ['paramètres', 'préférences', 'configuration'] })
]);

const isRecord = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const cleanText = (value, max = 180) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const fold = value => cleanText(value, 500).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');

export function normalizeWorkspaceCommandsV17(commands, limit = 120) {
  const max = Math.max(1, Math.min(200, Math.trunc(Number(limit) || 120)));
  const seen = new Set();
  const normalized = [];
  for (const command of Array.isArray(commands) ? commands : []) {
    if (!isRecord(command)) continue;
    const id = cleanText(command.id, 100);
    const title = cleanText(command.title, 120);
    if (!id || !title || seen.has(id)) continue;
    const type = ['app', 'document', 'action'].includes(command.type) ? command.type : 'action';
    const keywords = Array.isArray(command.keywords) ? command.keywords.map(value => cleanText(value, 80)).filter(Boolean).slice(0, 12) : [];
    const entry = {
      id,
      title,
      subtitle: cleanText(command.subtitle, 160),
      type,
      appId: /^[a-z0-9-]{1,64}$/i.test(String(command.appId || '')) ? String(command.appId) : '',
      keywords,
      disabled: Boolean(command.disabled),
      action: typeof command.action === 'function' ? command.action : null
    };
    seen.add(id);
    normalized.push(entry);
    if (normalized.length >= max) break;
  }
  return normalized;
}

export function searchWorkspaceCommandsV17(commands, query, limit = 12) {
  const normalized = normalizeWorkspaceCommandsV17(commands);
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const max = Math.max(1, Math.min(50, Math.trunc(Number(limit) || 12)));
  if (!terms.length) return normalized.filter(entry => !entry.disabled).slice(0, max).map(entry => ({ ...entry, score: 0 }));
  const scored = [];
  normalized.forEach((entry, order) => {
    if (entry.disabled) return;
    const title = fold(entry.title);
    const subtitle = fold(entry.subtitle);
    const keywords = entry.keywords.map(fold);
    const fields = [title, subtitle, ...keywords];
    let score = 0;
    let matched = 0;
    for (const term of terms) {
      let best = 0;
      if (title === term) best = 1000;
      else if (title.startsWith(term)) best = 800;
      else if (title.includes(term)) best = 600;
      else if (title.split(/\s+/).some(word => word.startsWith(term))) best = 500;
      if (!best && keywords.some(word => word === term)) best = 450;
      if (!best && keywords.some(word => word.startsWith(term))) best = 360;
      if (!best && keywords.some(word => word.includes(term))) best = 260;
      if (!best && subtitle.includes(term)) best = 120;
      if (best) { score += best; matched++; }
    }
    if (matched === terms.length) score += 100;
    if (matched) scored.push({ ...entry, score, _order: order });
  });
  return scored.sort((a, b) => b.score - a.score || a._order - b._order).slice(0, max).map(({ _order, ...entry }) => entry);
}

const DIAGNOSTIC_LABELS = Object.freeze({
  version: 'Version',
  online: 'Connexion réseau',
  firebase: 'Configuration Firebase',
  account: 'Session Google',
  firestore: 'Synchronisation Firestore',
  drive: 'Google Drive',
  serviceWorker: 'Service Worker',
  applications: 'Applications accessibles',
  documents: 'Fichiers connus dans cet espace'
});

export function formatWorkspaceDiagnosticsV17(report) {
  const source = isRecord(report) ? report : {};
  return Object.entries(DIAGNOSTIC_LABELS)
    .map(([key, label]) => `${label} : ${cleanText(source[key] ?? 'Non vérifié', 100)}`)
    .join(String.fromCharCode(10));
}

export function normalizeWorkspaceDiagnosticsV17(report) {
  const source = isRecord(report) ? report : {};
  return Object.fromEntries(Object.keys(DIAGNOSTIC_LABELS).map(key => [key, cleanText(source[key] ?? 'Non vérifié', 100)]));
}
