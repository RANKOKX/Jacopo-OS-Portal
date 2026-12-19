# Jacopo OS Portal V11 — Golden Gate

**V11.0 · Bureau web personnel en français · GitHub Pages · Firebase Auth · Firestore · Google Drive**

La V11 part de l'archive V10 fournie et donne la priorité au défaut de contraste constaté sur l'écran de connexion. Elle renforce ensuite les outils de productivité et de création : Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo et Calculatrice. Les autres applications héritent de la finition visuelle commune, sans prétendre transformer leurs fonctions existantes en logiciels natifs macOS.

Jacopo OS Portal reste un site statique. Il ne remplace ni macOS, ni Excel, PowerPoint, Word, Acrobat, Photoshop, un éditeur vidéo natif ou Chrome.

## Préserver l'existant

- `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont conservés sans modification par rapport à V10.
- Les données existantes par compte Firebase `users/{uid}`, les applications installées, les préférences, les documents et les fichiers Drive conservent leurs emplacements et schémas antérieurs.
- Le Dock demeure fixé en bas ; aucun réglage de position n'est ajouté.
- `privacy.html`, le manifeste PWA, le Service Worker, les fonds d'écran et leurs crédits sont conservés et mis à jour pour V11.
- Aucun secret, paiement, service Blaze ou nouvelle dépendance n'est ajouté.
- Les bibliothèques externes existantes restent chargées à la demande ; l'échec d'un CDN ne doit pas empêcher le shell de démarrer.

## Correction prioritaire : contraste de connexion

Dans V10, la carte de connexion était volontairement bleu nuit, tandis que certaines couleurs de texte provenaient de variables globales liées au thème. En apparence claire, une couleur d'encre sombre pouvait donc se retrouver sur la carte sombre. L'heure et le titre perdaient fortement en lisibilité.

V11 donne à l'écran de connexion une palette dédiée, indépendante du thème du bureau : texte clair explicite, heure et date très contrastées, carte bleu nuit opaque, lien de confidentialité visible, focus clavier blanc et bouton Google clair avec texte sombre. Le verrouillage conserve également une palette dédiée. La barre de menus, les widgets et notifications utilisent une couleur adaptée au thème clair ou sombre au lieu d'hériter du fond d'écran.

## Améliorations V11

### Jacopo Tableur

- Recherche dans les valeurs affichées de la grille de la feuille active, navigation entre résultats sans perdre le focus de saisie et raccourci `Ctrl/⌘ + F`.
- Gel/dégel de la première colonne de données ; la ligne d'en-tête demeure déjà collante pendant le défilement.
- Mise en forme conditionnelle simple par seuil `>=`, `<=` ou recherche de texte, appliquée à la feuille active.
- Validation simple d'une cellule : nombre avec limites, date ISO ou liste de valeurs autorisées.
- Classeur multi-feuilles, formules prises en charge, barre de formule, tri, filtre, graphiques, import XLSX/XLS/XLSM/CSV/TSV, export XLSX/CSV, impression et sauvegarde Drive conservés.

**Limites Tableur :** la recherche et la grille ciblent la zone rendue (jusqu'à 100 lignes et 26 colonnes par vue). Les règles de mise en forme conditionnelle et de validation ajoutées en V11 sont temporaires à la session de l'éditeur et ne sont pas incluses dans le fichier XLSX. Les fonctions sont un sous-ensemble ; pas de macros VBA, Power Query, tableaux croisés dynamiques ni couverture complète des formules Excel. Les formats numériques pris en charge sont exportés, mais pas toutes les mises en forme avancées.

### Jacopo Présentation

- Chaque diapositive peut choisir une transition locale : aucune, fondu, glissement ou zoom doux.
- Le diaporama présente les diapositives avec navigation clavier et un panneau Notes activable.
- Les notes, le thème, la disposition, les images et les transitions sont conservés dans le projet Jacopo `.jdeck.json`.
- Export PPTX, impression/PDF, ajout, duplication, suppression et réordonnancement des diapositives conservés.

**Limites Présentation :** le panneau Notes est un volet sur le même écran, pas une console présentateur multi-écran. Les transitions sont jouées dans le diaporama web ; elles ne sont pas exportées comme animations PowerPoint. L'import et l'édition de PPTX tiers ne sont pas disponibles.

### Jacopo Texte

- Commandes de styles sémantiques : Titre 1, Titre 2, corps et liste.
- Insertion de tableaux simples, d'images locales (8 Mo maximum par image) et de séparateurs de page.
- Recherche/remplacement, sommaire, durée de lecture, statistiques, flux DOCX et exports HTML/Markdown/TXT de V10 conservés.

**Limites Texte :** le saut de page est un marqueur de mise en page imprimable ; il ne constitue pas un moteur de pagination Word exact. Le résultat DOCX dépend des fonctions de conversion déjà présentes. Le suivi des modifications et la compatibilité parfaite avec toute mise en page Office ne sont pas fournis.

### Jacopo PDF

- Miniatures des pages dans une barre latérale ; leur rendu est différé à l'approche de la zone visible.
- Recherche de texte, navigation, zoom, annotations et export annoté conservés.
- Fusion locale de plusieurs PDF dans l'ordre de sélection, sans envoi au serveur ; limite de 60 Mo par fichier dans l'outil de fusion.

**Limites PDF :** les miniatures sont limitées aux 250 premières pages pour maîtriser les ressources. La navigation et la lecture restent possibles au-delà. Pas d'OCR, de réorganisation avancée, d'édition du texte PDF, de formulaires professionnels ni de signature cryptographique.

### Studio Photo

- Calques raster simples, visibilité et opacité par calque.
- Réglages de l'image de base : luminosité, contraste, saturation et flou ; rotation et miroir.
- Pinceau, gomme, rectangle, texte, annuler/rétablir, export PNG/JPG et enregistrement Drive.

**Limites Studio Photo :** l'export et la sauvegarde Drive aplatissent les calques en image composite. Il n'y a pas d'export PSD, de RAW, de masque avancé ou de correction colorimétrique professionnelle. Les images importées sont limitées à 35 Mo et redimensionnées jusqu'à 2 200 × 1 600 pixels maximum.

### Jacopo Dessin

- Toile multi-calque avec création/suppression, visibilité et opacité.
- Pinceau, gomme, ligne, rectangle, ellipse, texte, historique par calque, export PNG et sauvegarde Drive.

**Limites Dessin :** les calques sont raster et l'export PNG est aplati. Pas de calques vectoriels, courbes de Bézier, animation ou format de projet multicouche réouvrable.

### Jacopo Vidéo

- Timeline vidéo/image, audio et texte existante, import, déplacement, division, suppression, aperçu, vitesse, volume, filtres et export WebM/MP4 selon les codecs.
- Raccourcis Espace pour lecture/pause et Suppr/Retour arrière pour supprimer le clip sélectionné.
- Export d'un fichier SRT à partir du texte saisi, avec une durée initiale de cinq secondes.

**Limites Vidéo :** le SRT V11 contient un seul sous-titre généré depuis le champ texte, avec une durée initiale fixe à ajuster dans un autre outil. Il n'existe pas encore de piste de sous-titres multi-segments synchronisée. La piste audio indépendante n'est pas mixée professionnellement dans l'export. Le MP4 dépend de `MediaRecorder` et des codecs du navigateur ; WebM est généralement plus disponible. Pas d'accélération matérielle garantie.

### Calculatrice scientifique

Ajout de `tan`, `ln`, `log`, carré, inverse, exponentielle, puissance de dix, factorielle, valeur absolue et constante `e`. `tan` interprète l'entrée en degrés ; les résultats non finis sont signalés par « Erreur ». Les raccourcis clavier de base restent disponibles.

### Autres applications

Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Portefeuille, Shop et Réglages bénéficient de la palette système V11, des contrôles homogènes, du focus visible et des adaptations de contraste. Les fonctions V10 préexistantes restent : navigateur intégré avec moteurs de recherche et repli pour sites refusant les iframes, Finder avec onglets et favoris, Notes avec export TXT/impression, Calendrier ICS, Rappels CSV, Portefeuille CSV limité aux champs non sensibles, widgets et synchronisation.

La V11 ne prétend pas ajouter des capacités natives fictives à ces applications. Certaines fonctions dépendent des API du navigateur, du réseau, des permissions ou des services cloud.

## Cohérence Golden Gate et accessibilité

- Liquid Glass réservé aux commandes, menus, barres de navigation, Dock et panneaux système ; contenu de travail opaque.
- Contraste clair/sombre explicite pour l'écran de connexion, le bureau, la barre de menus, les notifications et les widgets.
- Les préférences de contraste élevé, de réduction de transparence et de réduction des animations sont respectées, ainsi que les préférences système disponibles.
- Focus clavier visible et états hover/pressed/disabled plus cohérents.
- Styles d'outils, sidebars, calques et contrôles harmonisés.

Les animations privilégient `transform` et `opacity` lorsque possible, mais 60 FPS est un objectif et non une garantie mesurée sur chaque appareil.

## Mise en ligne GitHub Pages

1. Décompresser l'archive et publier le contenu de son dossier racine à la racine du dépôt GitHub Pages.
2. Vérifier que les fichiers réels `firebase-config.js` et `google-drive-config.js` correspondent à votre projet Firebase et au Client ID Google Drive déjà configurés.
3. Vérifier les domaines autorisés OAuth/Firebase, les règles Firestore/Storage déployées et le scope Google Drive `drive.file`.
4. Publier sur HTTPS et effectuer les tests prioritaires de `assets/checklist.md`.
5. Recharger le site après activation du Service Worker `jacopo-os-v11-shell`. Au besoin, supprimer les anciennes données du site dans le navigateur pour réinitialiser son cache local ; cela ne supprime pas les fichiers cloud.

## Bibliothèques et licences

Aucune nouvelle bibliothèque n'est ajoutée en V11. Le portail conserve les dépendances existantes chargées paresseusement : Firebase JS SDK 10.14.1, SheetJS 0.18.5, Mammoth 1.8.0, docx 8.5.0, PptxGenJS 3.12.0, pdfjs-dist 4.10.38, pdf-lib 1.17.1 et html2canvas 1.4.1, avec les licences détaillées dans `THIRD_PARTY_NOTICES.md`. Les services Google, MyMemory et Open-Meteo ont leurs propres conditions et politiques.

## Fichiers importants

- `index.html` : shell et références V11.
- `app.js` : logique applicative et fonctions V11.
- `styles.css`, `assets/v10-golden-gate.css`, `assets/v11-golden-gate.css` : styles historiques et finition visuelle.
- `service-worker.js`, `manifest.webmanifest` : PWA et cache V11.
- `privacy.html` : informations de confidentialité.
- `hig-review.md` : audit Golden Gate et écarts.
- `assets/checklist.md` : contrôles exécutés et tests à réaliser sur le site publié.
