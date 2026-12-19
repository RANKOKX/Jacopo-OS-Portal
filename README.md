# Jacopo OS Portal V10 — Golden Gate

**V10.0 · Bureau web personnel en français · GitHub Pages · Firebase Auth · Firestore · Google Drive**

La V10 part de l'archive V9 fournie et applique un audit d'interface « Golden Gate » surface par surface. L'ajout demandé par Gabriel renforce aussi les logiciels de création et de productivité, particulièrement Jacopo Tableur, Jacopo Présentation, Jacopo Texte et Jacopo PDF. La version reste un site statique : elle ne remplace pas macOS, Excel, PowerPoint, Chrome ou un logiciel vidéo natif.

## Préserver l'existant

- `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont conservés sans modification par rapport à V9.
- Les données existantes par compte Firebase `users/{uid}`, l'installation des applications, les préférences, les documents et les fichiers Drive restent dans leurs emplacements précédents.
- Le Dock demeure en bas et n'a aucun réglage de position.
- La politique de confidentialité, le Service Worker, le manifeste PWA, les fonds d'écran et leurs crédits sont conservés et mis à jour pour V10.
- Aucun secret, paiement ou mode Firebase Blaze n'est ajouté.
- Les projets de Présentation Jacopo sont de nouveaux fichiers `.jdeck.json` ; ils ne remplacent ni ne convertissent les PPTX existants.

## Audit d'interface Golden Gate

La référence de conception est le jeu de principes macOS : verre réservé à la navigation et aux contrôles, contenu de travail opaque, barres d'outils unifiées, sidebars affleurantes, rayon de fenêtre cohérent, symboles de fenêtre centrés, états d'interaction explicites, commandes clavier, réduction du mouvement et de la transparence.

| Surface | Audit / amélioration V10 | Limite honnête |
|---|---|---|
| Écran de connexion | Hiérarchie et panneau de connexion préservés ; cohérence de contraste et de focus. | Authentification via Firebase/Google, pas de compte local macOS. |
| Verrouillage | Parcours V9 conservé ; hash PBKDF2 salé, animation d'erreur, récupération Google. | Verrou visuel local uniquement. |
| Bureau | Icônes de bureau reliées aux SVG originaux ; fonds locaux conservés ; meilleure échelle système. | Pas de gestionnaire de fenêtres natif ni d'espaces système réels. |
| Barre de menus | Contraste clair/sombre renforcé ; commandes contextuelles selon l'application ; menus depuis leur déclencheur et raccourcis affichés. | Les menus restent ceux du portail, pas la barre système. |
| Dock | Position basse imposée ; icônes SVG, étiquettes, magnification rAF et gestion de dépôt V9 conservées. | Miniatures et dépôt dépendent des éléments connus du portail ; pas de lancement d'applications de l'ordinateur. |
| Fenêtres | Rayon commun, feux 12 px inactifs/gris, symboles au survol, déplacement rAF, redimensionnement 8 directions et focus conservés. | Les limites d'espace sont celles de la page web. |
| Finder | Contenu opaque, barre d'outils et sidebar unifiées ; navigation, tri, onglets/favoris/récents, étiquettes, recherche, Quick Look, corbeille et dépôt conservés. | Le Finder ne parcourt que les éléments du portail/Drive autorisés ; il ne remplace pas le Finder macOS. |
| Spotlight | Résultats avec icônes d'applications locales ; recherche d'apps/fichiers, calcul et actions existants conservés. | Recherche et conversions ne sont pas un index système complet. |
| Launchpad | Icônes SVG unifiées et états de contrôle homogènes. | Catalogue des applications connues par Jacopo OS. |
| Mission Control | Fenêtres et bureaux virtuels du portail conservés ; finition de surface harmonisée. | Pas de vrais bureaux virtuels macOS. |
| Centre de contrôle | Surfaces de commande vitrées, contenu lisible, contrôle de thème/son/Drive et options conservées. | Ne contrôle pas les réglages matériels de l'ordinateur. |
| Notifications et widgets | Panneau et widgets V9, tailles/positions synchronisées, styles de contrôle harmonisés. | Widgets météo, batterie et données distantes soumis aux API/permissions disponibles. |
| Réglages | Sidebar colorée, recherche, sections utiles et Jacopo OS en dernier ; accessibilité, moteur navigateur et verrou réels. | Certains paramètres décrivent une limite navigateur au lieu d'imiter un réglage matériel. |
| Shop | Cartes uniformisées, SVG Jacopo utilisés, version du Pack portée à 10.0, installation/désinstallation par utilisateur conservée. | Le Shop synchronise l'état installé ; les logiciels sont inclus dans le déploiement statique. |
| Pack — Tableau | Ruban, formule, classeur multi-feuilles, import XLSX/XLS/CSV/TSV, ajout de lignes/colonnes, format cellule, tri, filtre, annuler/rétablir, graphiques et export XLSX/CSV/impression. | Sous-ensemble de formules ; pas de macros/VBA, Power Query, pivot ou compatibilité de formules Excel exhaustive. Les formats numériques standard sont exportés dans XLSX ; remplissages et gras restent visuels dans la session et ne sont pas exportés. Grille visible limitée à 100 lignes et 26 colonnes par feuille, les autres données importées restent conservées à l'export. |
| Pack — Présentation | Espace de travail rail/canevas/inspecteur, thèmes, dispositions, notes, image, ajout/duplication/suppression/réordonnancement, projet `.jdeck.json`, export PPTX, impression PDF et diaporama. | Import/édition de PPTX tiers non disponible ; animations/transitions avancées et objets libres ne sont pas encore présents. |
| Pack — Texte | Barre d'outils existante, recherche/remplacement, sommaire, durée de lecture et exports HTML/Markdown/TXT, DOCX préservé. | Mise en page avancée, suivi des modifications et compatibilité DOCX parfaite non garantis. |
| Pack — PDF | Navigation, zoom, annotations et export annoté conservés ; commandes d'impression de la page affichée et plein écran. | L'impression ajoutée est limitée à la page rendue ; pas d'OCR, édition structurelle ni formulaire PDF professionnel complet. |
| Studio Photo | Surface et barre d'outils unifiées ; import, recadrage, rotation, filtres, texte, formes et export de la version précédente conservés. | Pas de traitement RAW, masques avancés ni édition non destructive multi-calques. |
| Jacopo Dessin | Toile et outils existants harmonisés ; pinceau, gomme, formes, texte, undo/redo et export PNG. | Une seule toile ; calques indépendants et outils vectoriels avancés absents. |
| Jacopo Vidéo | Timeline et panneau de prévisualisation habillés de manière cohérente ; import/montage/export natifs du navigateur conservés. | Pas d'encodeur natif, d'export garanti MP4, de mixage audio professionnel ni d'effets avancés. |
| Traducteur | Panneaux et champs harmonisés ; API MyMemory et historique conservés. | Traduction distante ; le texte est transmis à MyMemory, sans détection automatique garantie. |
| Navigateur | Barre unifiée, onglets, recherche par moteur, historique, favoris, retour/avance/rechargement et fallback pour iframe refusée. | Pas de moteur Chrome, extensions, profils, mots de passe ou contrôle des politiques iframe/CSP. |
| Notes | Éditeur et sidebar unifiés ; export TXT et impression ajoutés ; sauvegarde existante conservée. | Pas de collaboration temps réel ni de mise en page riche complète. |
| Photos | Sidebar/photothèque et vignettes harmonisées ; import Drive et visionneuse conservés. | Pas d'édition photo avancée dans Photos ; Studio Photo est l'éditeur. |
| Musique | Lecteur et playlist harmonisés ; lecture, navigation, répétition/aléatoire et volume conservés. | Lecture des médias importés ; pas de service de streaming ou catalogue musical. |
| Calendrier | Vue mois/semaine/jour et événements conservés ; export ICS ajouté. | Rappels locaux planifiés ne sont pas des notifications système garanties lorsque l'onglet est fermé. |
| Rappels | Création, modification, échéance et état terminé conservés ; export CSV ajouté. | Pas de synchronisation avec Rappels Apple ni de notification système garantie en arrière-plan. |
| Horloge | Horloges mondiales, chronomètre, minuteur et alarmes locales conservés ; surface harmonisée. | Alarmes actives seulement tant que l'onglet reste ouvert. |
| Météo | Interface harmonisée ; service Open-Meteo conservé avec demande de géolocalisation au besoin. | Dépend du réseau, du service et de la permission de localisation. |
| Calculatrice | Clavier et afficheur harmonisés ; calculs locaux conservés. | Pas de calcul symbolique ou de calculatrice graphique avancée. |
| Portefeuille | Cartes/pass conservés ; export CSV ajouté (nom, type, organisme, quatre derniers chiffres, expiration). | Ne stocke ni numéro bancaire complet, ni CVV, ni PIN, ni paiement. |
| Corbeille | Actions de suppression/restauration et style unifié conservés. | La suppression permanente dans Drive dépend des autorisations et actions existantes. |

## Logos et photos

Les fichiers images originaux générés auparavant dans la conversation ne sont pas présents comme fichiers joints récupérables dans les sources V9. Je ne les décris donc pas comme importés. Les 24 icônes SVG d'applications déjà présentes dans V9 sont conservées et utilisées par les vues d'applications. L'icône manquante du Pack `assets/icons/apps/jacopo-pack.svg` est recréée comme illustration vectorielle originale, cohérente avec les formes et couleurs Jacopo. Les cinq fonds d'écran JPEG et leurs miniatures sont de vrais fichiers locaux provenant de l'archive ; ils sont conservés et restent utilisés dans les Réglages et le choix de fond d'écran. Aucun logo Apple, Microsoft, Excel, PowerPoint ou CapCut n'est embarqué.

## Outils de création — détails fonctionnels

### Jacopo Tableur

L'éditeur V10 charge les classeurs via SheetJS au moment de l'ouverture/import. Il conserve les feuilles détectées, permet d'en ajouter, de les renommer par double-clic, de sélectionner des cellules, d'éditer la barre de formule, de coller des blocs TSV, de trier/filtrer, de formater les cellules prises en charge, de créer un graphique en barres ou courbe, d'annuler/rétablir et d'exporter XLSX/CSV ou d'imprimer la feuille active. L'enregistrement Drive écrit un classeur XLSX comportant toutes les feuilles.

Les formules Jacopo intégrées sont `SOMME`, `MOYENNE`, `MIN`, `MAX`, `NB`, `NBVAL`, `PRODUIT`, `ARRONDI`, `SI` et les références A1 prises en charge par le moteur existant. Les formats numériques reconnus lors de l’import sont conservés au rendu et à l’export XLSX. Les remplissages et le gras sont des aides de présentation locales à la session et ne sont pas préservés dans le fichier exporté. Les macros et les fonctions Excel avancées ne sont pas exécutées.

### Jacopo Présentation

Le projet éditable natif est `.jdeck.json`. Il conserve diapositives, titres, contenus, notes, images (intégrées au JSON avec une limite de 7 Mo par fichier image), thèmes et dispositions. Le projet peut être téléchargé localement ou enregistré dans Drive. L'export PPTX utilise PptxGenJS, l'impression passe par la boîte de dialogue du navigateur et un diaporama plein écran est intégré. Les fichiers PPTX tiers ne sont pas encore importables en projet éditable.

### Jacopo Texte et PDF

Texte garde le flux DOCX préexistant et ajoute les exports HTML, Markdown et texte brut, recherche/remplacement et sommaire. PDF garde PDF.js/pdf-lib et les annotations déjà présentes ; « Imprimer la page » imprime l'image de la page actuellement rendue, pas automatiquement toutes les pages du document.

## Données, permissions et services tiers

- Firebase Auth Google : identité et session.
- Firestore : données personnelles sous `users/{uid}` ; les documents d'application V5 conservent leurs sous-collections existantes.
- Google Drive : scope `drive.file` et dossier « Jacopo OS Portal ».
- SheetJS, Mammoth, docx, PptxGenJS, PDF.js, pdf-lib, html2canvas et SDK Firebase : chargement paresseux depuis les CDN/hosts indiqués dans `THIRD_PARTY_NOTICES.md`.
- MyMemory reçoit le texte de traduction après action de l'utilisateur.
- Open-Meteo reçoit la requête météo et, après autorisation, les coordonnées de géolocalisation.

Aucune dépendance CDN n'est requise pour dessiner l'écran de base du bureau ; si une bibliothèque documentaire n'est pas chargée, l'OS démarre toujours, mais la fonction qui en dépend affiche une erreur et n'est pas disponible tant que le CDN ne répond pas.

## Publication GitHub Pages

1. Décompresser l'archive et publier tous les fichiers à la racine du dépôt Pages.
2. Vérifier les domaines autorisés Firebase Authentication et le client ID Google Drive déjà configuré.
3. Vérifier les règles Firestore/Storage sur le projet Firebase destiné à la publication avant de les déployer. Ne remplacez pas aveuglément des règles de production.
4. Activer HTTPS et tester les connexions avec deux comptes distincts.
5. Après publication, recharger le site et vérifier que le cache passe à `jacopo-os-v10-shell`.
6. Vérifier les fonctionnalités nécessitant CDN, Drive, Firebase, géolocalisation ou codecs sur le navigateur cible.

## Tests prioritaires

Voir `assets/checklist.md` pour les contrôles statiques et le plan de test fonctionnel P0/P1/P2. La livraison vérifie les sources et les fichiers ; seule une session sur le site publié permet de certifier OAuth, Firestore, Drive, les restrictions iframe, les codecs média et l'expérience graphique réelle.
