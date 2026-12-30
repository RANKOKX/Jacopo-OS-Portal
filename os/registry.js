// Catalogue des apps. Chaque app est un module chargé seulement à sa première ouverture.
import { S } from './store.js';
const n = f => () => import(`./apps/${f}.js`), studio = n('studio');
export const APPS = {
  explorer: { name: 'Finder', cat: 'Système', load: n('finder'), size: [900, 560], multi: true, side: true, words: 'explorateur fichiers dossiers' },
  browser: { name: 'Navigateur', cat: 'Internet', load: n('browser'), size: [1000, 640], words: 'web internet site safari chrome' },
  notes: { name: 'Notes', cat: 'Productivité', load: n('notes'), size: [880, 560], side: true, words: 'bloc-notes mémo' },
  photos: { name: 'Photos', cat: 'Médias', load: n('photos'), size: [920, 600], side: true, words: 'galerie images photothèque' },
  music: { name: 'Musique', cat: 'Médias', load: n('music'), size: [860, 560], side: true, words: 'audio lecteur chansons' },
  calendar: { name: 'Calendrier', cat: 'Productivité', load: n('calendar'), size: [960, 640], side: true, words: 'agenda événements date' },
  reminders: { name: 'Rappels', cat: 'Productivité', load: n('reminders'), size: [760, 540], side: true, words: 'tâches todo liste' },
  weather: { name: 'Météo', cat: 'Utilitaires', load: n('weather'), size: [780, 600], words: 'temps prévisions pluie' },
  clock: { name: 'Horloge', cat: 'Utilitaires', load: n('clock'), size: [640, 520], words: 'heure minuteur chronomètre alarme' },
  calculator: { name: 'Calculatrice', cat: 'Utilitaires', load: n('calculator'), size: [300, 480], min: [270, 430], words: 'calcul mathématiques' },
  translator: { name: 'Traducteur', cat: 'Utilitaires', load: n('translator'), size: [820, 500], words: 'traduction langues anglais' },
  wallet: { name: 'Portefeuille', cat: 'Personnel', load: n('wallet'), size: [720, 560], words: 'cartes passes fidélité' },
  preview: { name: 'Aperçu', cat: 'Médias', load: n('preview'), size: [820, 600], multi: true, hidden: true, words: 'visionneuse image vidéo pdf' },
  terminal: { name: 'Terminal', cat: 'Système', load: n('terminal'), size: [700, 430], multi: true, words: 'commande console' },
  shop: { name: 'Shop', cat: 'Système', load: n('shop'), size: [940, 640], side: true, words: 'boutique applications installer' },
  settings: { name: 'Réglages', cat: 'Système', load: n('settings'), size: [860, 620], side: true, words: 'paramètres préférences configuration' },
  trash: { name: 'Corbeille', cat: 'Système', load: n('finder'), size: [820, 500], side: true, hidden: true, words: 'supprimés' },
  'jacopo-text': { name: 'Texte', cat: 'Productivité', load: studio, size: [1040, 700], store: true, words: 'word document docx rédaction', desc: 'Rédigez, mettez en page, exportez en DOCX, PDF, HTML ou Markdown.' },
  'jacopo-sheet': { name: 'Tableur', cat: 'Productivité', load: studio, size: [1100, 700], store: true, words: 'excel classeur xlsx formules', desc: 'Formules françaises, tris, filtres, graphiques, export XLSX et CSV.' },
  'jacopo-slides': { name: 'Présentation', cat: 'Productivité', load: studio, size: [1100, 700], store: true, words: 'powerpoint diaporama pptx', desc: 'Diapositives, notes du présentateur, plein écran et export PPTX.' },
  'jacopo-pdf': { name: 'PDF', cat: 'Productivité', load: studio, size: [980, 720], store: true, words: 'acrobat lecteur annoter', desc: 'Lisez, annotez, signez et fusionnez vos PDF.' },
  'studio-photo': { name: 'Studio Photo', cat: 'Création', load: studio, size: [1080, 720], store: true, words: 'retouche photoshop', desc: 'Retouche sur calques : lumière, couleurs, filtres, texte, recadrage.' },
  'jacopo-draw': { name: 'Dessin', cat: 'Création', load: studio, size: [1040, 700], store: true, words: 'paint illustration canvas', desc: 'Toile multicalque pour dessiner et annoter, export PNG.' },
  'jacopo-video': { name: 'Vidéo', cat: 'Création', load: studio, size: [1100, 720], store: true, words: 'montage film capcut', desc: 'Montage de clips et photos sur plusieurs pistes, sous-titres.' }
};
for (const [id, a] of Object.entries(APPS)) { a.id = id; a.min ||= [340, 280]; }
export const ALWAYS = new Set(['translator']); // livrées d'office depuis la V41
export const installed = id => APPS[id] && (!APPS[id].store || S.installed.includes(id));
export const visibleApps = () => Object.values(APPS).filter(a => !a.hidden && installed(a.id));
