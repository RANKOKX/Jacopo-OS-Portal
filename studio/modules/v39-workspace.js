/* Jacopo OS Portal V39 — outils transversaux, exports sûrs et aide applicative. */
export const JACOPO_V39_VERSION = '39.0.0';
export const JACOPO_V39_CACHE = 'jacopo-os-v39-shell';

export const V39_APPLICATION_GUIDE = Object.freeze([
  Object.freeze({id:'jacopo-sheet',name:'Tableur',category:'Productivité',summary:'Classeur multi-feuilles avec cellules, formules prises en charge, tri et filtres avancés non destructifs.',features:['Créer et organiser plusieurs feuilles.','Saisir des valeurs et utiliser les fonctions compatibles documentées dans l’aide du classeur.','Trier les lignes et combiner jusqu’à huit critères de filtre sans supprimer les données.','Enregistrer dans le Drive personnel et reprendre un classeur.'],exports:['XLSX','CSV','TSV','Impression / PDF du navigateur'],limits:'Ce n’est pas Microsoft Excel : la couverture des formules, macros, tableaux croisés et graphiques complexes est limitée. Les fichiers XLSX complexes peuvent perdre des éléments non pris en charge.'}),
  Object.freeze({id:'jacopo-slides',name:'Présentation',category:'Productivité',summary:'Éditeur de diapositives avec thèmes, notes, images, ordre des pages et mode présentateur.',features:['Créer, dupliquer, supprimer et réorganiser des diapositives.','Modifier les titres, textes, couleurs, images et notes.','Présenter avec les flèches du clavier et afficher les notes du présentateur.','Enregistrer un projet Jacopo pour continuer à le modifier.'],exports:['PPTX','Projet Jacopo JSON','PDF via impression'],limits:'Ce n’est pas PowerPoint : animations, transitions et mises en page complexes de fichiers externes ne sont pas toutes compatibles.'}),
  Object.freeze({id:'jacopo-text',name:'Texte',category:'Productivité',summary:'Traitement de texte avec mise en forme, tableaux, images, correction du navigateur et sauvegarde.',features:['Rédiger avec titres, paragraphes, listes, liens et tableaux simples.','Rechercher et remplacer du texte.','Ouvrir des fichiers texte/Markdown et importer DOCX avec la bibliothèque dédiée.','Enregistrer dans le Drive personnel et suivre le volume du document.'],exports:['DOCX','TXT','MD','PDF via impression'],limits:'La mise en page DOCX avancée, les macros et la compatibilité parfaite avec Word ne sont pas garanties. L’export PDF utilise la boîte de dialogue d’impression du navigateur.'}),
  Object.freeze({id:'jacopo-pdf',name:'PDF',category:'Productivité',summary:'Lecteur PDF avec navigation, recherche et annotations exportables dans une copie.',features:['Ouvrir et parcourir un PDF.','Rechercher dans le document et consulter les pages.','Ajouter des annotations prises en charge et exporter une copie annotée.','Garder le fichier original intact.'],exports:['PDF annoté'],limits:'La modification de la structure interne, l’OCR, les formulaires avancés, la signature qualifiée et les protections propriétaires ne sont pas prises en charge.'}),
  Object.freeze({id:'studio-photo',name:'Studio Photo',category:'Création',summary:'Retouche raster dans le navigateur avec réglages, transformations, recadrage et éléments ajoutés.',features:['Importer une image locale ou choisir une image du Drive personnel.','Ajuster luminosité, contraste, saturation et flou.','Pivoter, retourner, recadrer, ajouter du texte et des formes.','Annuler et rétablir les actions disponibles.'],exports:['PNG','JPG','Enregistrement dans le Drive personnel'],limits:'Les exports sont aplatis. Ce n’est pas un éditeur RAW ni un studio avec calques professionnels non destructifs.'}),
  Object.freeze({id:'jacopo-draw',name:'Dessin',category:'Création',summary:'Toile raster avec pinceau, gomme, formes, texte, historique et export.',features:['Dessiner au pointeur ou au tactile.','Utiliser pinceau, gomme, ligne, rectangle et ellipse.','Ajouter du texte et choisir couleur et épaisseur.','Annuler, rétablir et enregistrer dans le Drive personnel.'],exports:['PNG','Enregistrement dans le Drive personnel'],limits:'La toile de cette version est aplatie et ne remplace pas un logiciel vectoriel ou un outil de peinture avec gestion avancée des calques.'}),
  Object.freeze({id:'jacopo-video',name:'Vidéo',category:'Création',summary:'Montage léger sur timeline avec médias locaux, aperçu, découpe, ordre et filtres.',features:['Importer des clips vidéo, images et sons locaux.','Organiser les éléments sur la timeline et déplacer ou diviser les clips.','Régler vitesse, volume, filtre et texte affiché.','Exporter avec les codecs réellement disponibles dans le navigateur.'],exports:['WebM ou MP4 selon MediaRecorder','Sous-titres SRT'],limits:'La piste audio indépendante n’est pas mixée dans l’export actuel. Les codecs disponibles dépendent du navigateur ; pas de rendu accéléré ni de montage multipiste professionnel.'}),
  Object.freeze({id:'translator',name:'Traducteur',category:'Utilitaires',summary:'Traduction en ligne via MyMemory, avec sélection des langues, copie et synthèse vocale disponible.',features:['Choisir la langue source et la langue cible.','Découper les longues entrées en segments compatibles avec le service.','Copier, écouter ou exporter le résultat.','Retrouver l’historique récent synchronisé dans les préférences lorsque la session le permet.'],exports:['TXT'],limits:'Une connexion internet est nécessaire. Le texte envoyé est traité par MyMemory ; quota, disponibilité et qualité dépendent du service tiers.'}),
  Object.freeze({id:'explorer',name:'Finder',category:'Système',summary:'Explorateur des fichiers présents dans le Drive personnel connecté et des éléments disponibles localement.',features:['Parcourir, rechercher, trier et prévisualiser les fichiers accessibles.','Importer des fichiers locaux et télécharger les éléments.','Gérer les fichiers personnels accessibles selon les permissions Google.'],exports:['Téléchargement du fichier original'],limits:'L’explorateur affiche les fichiers disponibles dans le périmètre Drive autorisé par Google. Il ne parcourt pas tout le disque de l’ordinateur.'}),
  Object.freeze({id:'browser',name:'Navigateur',category:'Internet',summary:'Navigateur intégré avec adresse, favoris et historique de navigation local.',features:['Saisir une adresse et parcourir les pages compatibles avec l’intégration.','Gérer les favoris et l’historique de l’espace.','Ouvrir à l’extérieur les sites qui interdisent l’intégration en iframe.'],exports:['Aucun export de page universel'],limits:'Certains sites bloquent volontairement l’affichage intégré, les connexions ou les cookies tiers ; ouvrir dans un nouvel onglet reste alors nécessaire.'}),
  Object.freeze({id:'notes',name:'Notes',category:'Productivité',summary:'Notes personnelles synchronisées dans l’espace utilisateur.',features:['Créer, sélectionner et modifier des notes.','Retrouver les notes de son compte après reconnexion lorsque la synchronisation est disponible.','Imprimer et exporter le texte ou Markdown.'],exports:['TXT','Markdown','Impression / PDF du navigateur'],limits:'Les notes utilisent le stockage synchronisé prévu par l’application. La disponibilité dépend de la connexion Firebase.'}),
  Object.freeze({id:'photos',name:'Photos',category:'Médias',summary:'Galerie des images accessibles dans le Drive personnel.',features:['Parcourir les images détectées dans les fichiers personnels.','Ouvrir un aperçu, télécharger ou choisir une image comme fond lorsque possible.','Supprimer un élément depuis les commandes prévues, avec confirmation.'],exports:['Téléchargement de l’image originale'],limits:'La galerie ne remplace pas une photothèque complète et n’effectue pas de retouche avancée ; elle ne montre que les fichiers accessibles.'}),
  Object.freeze({id:'music',name:'Musique',category:'Médias',summary:'Lecteur audio avec file de lecture, progression et commandes usuelles.',features:['Lire les fichiers audio accessibles.','Contrôler lecture, pause, volume et progression.','Organiser une file de lecture avec les modes disponibles.'],exports:['Pas de conversion audio'],limits:'La lecture dépend du format décodé par le navigateur et des droits d’accès au fichier source.'}),
  Object.freeze({id:'calendar',name:'Calendrier',category:'Productivité',summary:'Gestion des événements personnels et export dans un format standard de calendrier.',features:['Créer, afficher et organiser les événements.','Exporter les événements existants et les importer dans une autre application compatible.'],exports:['ICS (iCalendar)'],limits:'La synchronisation et la sauvegarde dépendent de la session connectée. Les rappels système et invitations complexes ne sont pas équivalents à un agenda cloud complet.'}),
  Object.freeze({id:'reminders',name:'Rappels',category:'Productivité',summary:'Liste personnelle de tâches avec échéances, priorités et état terminé.',features:['Créer et suivre des tâches.','Renseigner une échéance, une priorité et marquer une tâche terminée.','Exporter la liste pour l’archiver ou la traiter ailleurs.'],exports:['CSV UTF-8'],limits:'Les alertes push et la répétition avancée ne sont pas garanties par cette version.'}),
  Object.freeze({id:'weather',name:'Météo',category:'Utilitaires',summary:'Conditions et prévisions récupérées depuis le service météo configuré.',features:['Actualiser les conditions et les prévisions.','Utiliser la position si le navigateur autorise la géolocalisation.'],exports:['Aucun export dédié'],limits:'La météo nécessite internet et peut demander l’autorisation de localisation. Les données proviennent d’un fournisseur externe.'}),
  Object.freeze({id:'clock',name:'Horloge',category:'Utilitaires',summary:'Horloge locale, minuteur et chronomètre.',features:['Consulter l’heure et la date locales.','Démarrer, mettre en pause et réinitialiser les outils de temps disponibles.'],exports:['Aucun export dédié'],limits:'Les notifications ou alarmes ne sont pas garanties lorsque l’onglet ou le navigateur est fermé.'}),
  Object.freeze({id:'calculator',name:'Calculatrice',category:'Utilitaires',summary:'Calculatrice intégrée avec commandes clavier et opérations courantes.',features:['Effectuer les opérations prises en charge par le moteur de calcul.','Utiliser le clavier pour saisir des chiffres, opérateurs, valider et effacer.'],exports:['Aucun export dédié'],limits:'Ce n’est pas un environnement de calcul symbolique ou de calcul formel.'}),
  Object.freeze({id:'wallet',name:'Portefeuille',category:'Personnel',summary:'Inventaire personnel de cartes et de passes avec export CSV.',features:['Enregistrer des libellés, types et informations descriptives limitées.','Retrouver les cartes de son espace et exporter les entrées.'],exports:['CSV UTF-8'],limits:'Aucun paiement, cryptomonnaie, numéro complet de carte bancaire ou authentification financière n’est traité. Ne pas saisir de données bancaires sensibles.'}),
  Object.freeze({id:'shop',name:'Shop',category:'Système',summary:'Catalogue des applications disponibles et gestion des installations liées au compte.',features:['Consulter les applications disponibles.','Installer ou désinstaller les modules compatibles.','Retrouver les applications installées dans son espace.'],exports:['Aucun export dédié'],limits:'Les achats payants et paiements ne sont pas activés. Les fonctions proposées sont celles du catalogue local.'}),
  Object.freeze({id:'settings',name:'Réglages',category:'Système',summary:'Préférences du bureau, apparence, personnalisation et connexions.',features:['Choisir le thème et les préférences visuelles accessibles.','Gérer les paramètres de l’espace et la connexion Drive.','Consulter les informations de confidentialité et de synchronisation.'],exports:['Aucun export dédié'],limits:'La position du Dock est fixée en bas. Les paramètres sensibles d’authentification restent gérés par Firebase et Google.'})
]);

export const V39_COMMON_SHORTCUTS = Object.freeze([
  Object.freeze({keys:'⌘ / Ctrl + S',label:'Enregistrer le document lorsque l’application le prend en charge.'}),
  Object.freeze({keys:'⌘ / Ctrl + F',label:'Activer la recherche de la vue ou de l’application active.'}),
  Object.freeze({keys:'⌘ / Ctrl + ⇧ + E',label:'Déclencher l’export disponible dans l’application active.'}),
  Object.freeze({keys:'F1',label:'Ouvrir l’aide de l’application active.'}),
  Object.freeze({keys:'Échap',label:'Fermer l’aide ou quitter le panneau/diaporama actif.'}),
  Object.freeze({keys:'⌘ / Ctrl + K',label:'Ouvrir Spotlight.'}),
  Object.freeze({keys:'⌘ / Ctrl + W',label:'Fermer la fenêtre active.'})
]);

export function getApplicationGuideV39(appId) {
  return V39_APPLICATION_GUIDE.find(entry => entry.id === String(appId || '')) || null;
}

export function normalizeFileNameV39(value, extension = '') {
  const ext = String(extension || '').replace(/^\.+/, '').replace(/[^a-z0-9]+/gi, '').toLowerCase();
  let name = String(value ?? '').normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
  name = name.replace(/^[. ]+/u, '').replace(/[. ]+$/g, '').slice(0, 120);
  if (!name) name = 'Sans titre';
  if (ext) {
    const suffix = `.${ext}`;
    if (name.toLowerCase().endsWith(suffix)) name = name.slice(0, -suffix.length);
    name = name.replace(/[. ]+$/g, '').slice(0, 120) || 'Sans titre';
    return `${name}${suffix}`;
  }
  return name;
}

export function analyzeDocumentTextV39(input) {
  const lineFeed = String.fromCharCode(10);
  const carriageReturn = String.fromCharCode(13);
  const text = String(input ?? '').replaceAll(carriageReturn + lineFeed, lineFeed).replaceAll(carriageReturn, lineFeed);
  const words = text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || [];
  const paragraphs = text.split(new RegExp(`${lineFeed}\\s*${lineFeed}`, 'u')).map(part => part.trim()).filter(Boolean).length;
  const sentences = (text.match(/[.!?…]+(?:\s|$)/gu) || []).length;
  const characters = Array.from(text).length;
  const charactersNoSpaces = Array.from(text.replace(/\s/gu, '')).length;
  const readingMinutes = words.length ? Math.max(1, Math.ceil(words.length / 220)) : 0;
  return Object.freeze({words:words.length,characters,charactersNoSpaces,paragraphs,sentences,readingMinutes});
}

export function serializeCsvV39(rows, options = {}) {
  const delimiter = [',',';','\t','|'].includes(options.delimiter) ? options.delimiter : ';';
  const protectFormulae = options.protectFormulae !== false;
  const bom = options.bom !== false ? '\uFEFF' : '';
  const recordSeparator = String.fromCharCode(13,10);
  const quote = value => {
    let cell = value === null || value === undefined ? '' : String(value);
    if (protectFormulae && typeof value === 'string' && /^[\s\u0000-\u001f]*[=+@-]/u.test(cell)) cell = `'${cell}`;
    return `"${cell.replace(/"/g,'""')}"`;
  };
  return bom + (Array.isArray(rows) ? rows : []).map(row => (Array.isArray(row) ? row : [row]).map(quote).join(delimiter)).join(recordSeparator);
}

function v39EscapeIcs(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replaceAll(String.fromCharCode(13) + String.fromCharCode(10), `${String.fromCharCode(92)}n`)
    .replaceAll(String.fromCharCode(13), `${String.fromCharCode(92)}n`)
    .replaceAll(String.fromCharCode(10), `${String.fromCharCode(92)}n`);
}

function v39IcsDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ''));
  if (!match) return null;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? `${match[1]}${match[2]}${match[3]}` : null;
}

function v39FoldIcsLine(line) {
  const chunks = [];
  let current = '';
  let bytes = 0;
  for (const character of String(line)) {
    const size = new TextEncoder().encode(character).length;
    if (bytes + size > 73 && current) {
      chunks.push(current);
      current = ` ${character}`;
      bytes = 1 + size;
    } else {
      current += character;
      bytes += size;
    }
  }
  chunks.push(current);
  return chunks.join(String.fromCharCode(13,10));
}

export function buildCalendarIcsV39(events, now = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  const stamp = date => `${date.getUTCFullYear()}${pad(date.getUTCMonth()+1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
  const dtStamp = stamp(now instanceof Date && Number.isFinite(now.getTime()) ? now : new Date());
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jacopo OS//Calendar V39//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
  const source = Array.isArray(events) ? events : [];
  source.forEach((event, index) => {
    if (!event || typeof event !== 'object') return;
    const date = v39IcsDate(event.date);
    const title = String(event.title ?? '').trim();
    if (!date || !title) return;
    const uidValue = String(event.id || `event-${index}-${date}`).replace(/[^a-z0-9._-]/gi, '-').slice(0, 100);
    lines.push('BEGIN:VEVENT',`UID:${uidValue}@jacopo-os`,`DTSTAMP:${dtStamp}`);
    const timeMatch = /^(\d{2}):(\d{2})$/.exec(String(event.time ?? ''));
    if (timeMatch && Number(timeMatch[1]) < 24 && Number(timeMatch[2]) < 60) {
      const startMinute = Number(timeMatch[1]) * 60 + Number(timeMatch[2]);
      const duration = Math.max(1, Math.min(24 * 60, Number(event.durationMinutes) || 60));
      const endMinute = startMinute + duration;
      const endDate = new Date(Date.UTC(Number(date.slice(0,4)), Number(date.slice(4,6))-1, Number(date.slice(6,8)), Math.floor(endMinute/60), endMinute%60));
      const startValue = `${date}T${timeMatch[1]}${timeMatch[2]}00`;
      const endValue = `${endDate.getUTCFullYear()}${pad(endDate.getUTCMonth()+1)}${pad(endDate.getUTCDate())}T${pad(endDate.getUTCHours())}${pad(endDate.getUTCMinutes())}00`;
      lines.push(`DTSTART:${startValue}`,`DTEND:${endValue}`);
    } else {
      const endDate = new Date(Date.UTC(Number(date.slice(0,4)), Number(date.slice(4,6))-1, Number(date.slice(6,8))+1));
      const endValue = `${endDate.getUTCFullYear()}${pad(endDate.getUTCMonth()+1)}${pad(endDate.getUTCDate())}`;
      lines.push(`DTSTART;VALUE=DATE:${date}`,`DTEND;VALUE=DATE:${endValue}`);
    }
    lines.push(`SUMMARY:${v39EscapeIcs(title)}`);
    if (event.description) lines.push(`DESCRIPTION:${v39EscapeIcs(event.description)}`);
    if (event.location) lines.push(`LOCATION:${v39EscapeIcs(event.location)}`);
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  const crlf = String.fromCharCode(13,10);
  return lines.map(v39FoldIcsLine).join(crlf) + crlf;
}
