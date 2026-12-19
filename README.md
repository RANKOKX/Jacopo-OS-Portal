# Jacopo OS Portal V7

**Thème V7 : beau, rapide, cohérent, utile tous les jours.**

Jacopo OS Portal V7 est un bureau web statique HTML/CSS/JavaScript destiné à GitHub Pages. La V7 affine le bureau V6 plutôt que d'empiler des applications fictives. Elle conserve Liquid Glass, Genie, Dock, les logos Jacopo OS, les fonds d'écran, les sons, le Portefeuille, Réglages, Shop, Pack Jacopo OS, Firebase et Google Drive.

## Nouveautés V7

### Design et identité
- Hiérarchie visuelle, arrondis, ombres, boutons, menus et états de focus harmonisés.
- Liquid Glass conservé avec des effets courts et un repli pour les préférences de réduction de transparence et de mouvement.
- Logos SVG Jacopo OS de la V6 conservés dans le Dock, Launchpad, Spotlight, le Shop et les fenêtres.
- États d'erreur d'application isolés avec une commande Réessayer ; les erreurs asynchrones ne doivent pas arrêter le bureau.

### Écran de verrouillage
- Verrouillage manuel depuis le cadenas de la barre de menus ou `Ctrl/⌘ + Alt + L`.
- Heure, date, avatar Google, nom du compte et petits indicateurs de l'espace personnel.
- Déverrouillage par bouton et retour au bureau.
- Réglage facultatif de verrouillage au démarrage.

**Limite de sécurité :** c'est un verrouillage visuel de l'interface web, pas une authentification supplémentaire ni un verrouillage de l'ordinateur. Une personne ayant accès à l'onglet peut déverrouiller le portail.

### Bureau vivant
- Widgets déplaçables : heure/date, calendrier, rappels, espace Drive, accès Météo, accès Musique et fichiers récemment modifiés.
- Positions enregistrées dans les préférences Firestore de l'utilisateur.
- Le calendrier et les rappels reprennent les données V5 disponibles ; le stockage indique l'usage Drive lorsque l'API le fournit.
- Clic droit sur le fond du bureau : nouveau dossier, nouveau document, widgets, piles, Finder, Spotlight, verrouillage et actualisation.
- Piles intelligentes V6 conservées.

**Limites des widgets :** les cartes Météo et Musique ouvrent leurs applications ; elles ne reproduisent pas un flux météo ou un lecteur musical indépendant. Les données de stockage exactes dépendent de la réponse Google Drive.

### Fenêtres et session
- Tuilage par glisser vers les bords avec aperçu visuel.
- Raccourcis `Ctrl/⌘ + Alt + ←/→/↑/↓`.
- Restauration des fenêtres ouvertes et de leur bureau virtuel après rechargement, si l'option est activée.
- Bureaux virtuels et groupes Stage Manager V6 conservés.
- Géométrie des fenêtres conservée par les préférences existantes.

Les bureaux et le tuilage sont des espaces internes à Jacopo OS, pas des espaces de travail du système hôte.

### Finder
- Onglets persistants, barre de chemin cliquable, favoris et accès aux récents.
- Recherche avancée, étiquettes, sélection multiple et renommage par lot conservés.
- Aperçu rapide avec la barre d'espace sur un élément sélectionné.
- Corbeille avec restauration et vidage confirmé.

Les favoris sont des métadonnées sur les éléments de l'espace personnel. Les onglets sont synchronisés dans les préférences utilisateur.

### Spotlight
- Recherche des applications disponibles et des fichiers personnels.
- Résultats groupés et navigation clavier avec les flèches et Entrée.
- Calculatrice locale avec opérations arithmétiques simples et parenthèses.
- Conversions de longueur, masse, volume et température.
- Définitions locales courantes et actions rapides : Réglages, Shop, widgets et verrouillage.

Le dictionnaire est volontairement réduit et les conversions ne comprennent pas les taux de change actualisés.

### Shop V2
- Pack Jacopo OS conservé en première position et en vedette.
- Visuels des applications, catégories, recommandations et historique d'installation/désinstallation.
- Badge de version et action de mise à jour pour les applications déjà installées avec un ancien marqueur de version.
- Pas de fausses notes, de faux compteurs de téléchargements ni de code arbitraire chargé depuis Firestore.

**Limite importante :** les applications sont servies par le même portail statique. Le bouton de mise à jour synchronise le marqueur de version et les métadonnées d'installation dans Firestore ; il ne télécharge pas un binaire séparé. La mise à jour réelle du code se fait lors de la publication d'une nouvelle version du site.

### Pack Jacopo OS
- Modèles de document (compte rendu, cours, lettre), modèles de tableur (budget, suivi de projet) et modèle de présentation.
- Liste de documents Office récents dans les applications du Pack.
- État d'enregistrement visible et sauvegarde automatique Drive existante.
- Tableur : fonctions supplémentaires `NB`/`COUNT`, `NBVAL`/`COUNTA`, `PRODUIT`/`PRODUCT`, `ARRONDI`/`ROUND`, plus fonctions V6 ; graphiques histogramme et courbe affichés dans le portail.
- Export DOCX, XLSX, CSV, PPTX et PDF selon l'application.

**PPTX :** l'import et l'édition de présentations PPTX existantes ne sont pas pris en charge. La création et l'export PPTX restent disponibles. Les formules et graphiques Tableur ne remplacent pas Excel.

### PWA et mode hors ligne
- `manifest.webmanifest` et `service-worker.js` ajoutés pour proposer l'installation PWA lorsque le navigateur et l'hébergement le permettent.
- Le Service Worker met en cache le shell statique et les ressources locales du portail.
- Une indication réseau distingue l'état hors ligne.

**Limite hors ligne :** le cache ne rend pas Firebase Authentication, Firestore, Google Drive ni les bibliothèques CDN disponibles sans réseau. Il n'y a pas de file d'attente de modifications cloud hors ligne ni de synchronisation différée garantie. Le mode hors ligne permet surtout de retrouver le shell statique et d'afficher clairement l'indisponibilité des services distants.

## Raccourcis principaux

| Raccourci | Action |
|---|---|
| `Ctrl/⌘ + K` | Spotlight |
| `Ctrl/⌘ + N` | Nouvelle note (raccourci V5) |
| `Ctrl/⌘ + W` | Fermer la fenêtre active (raccourci V5) |
| `Ctrl/⌘ + Alt + L` | Verrouiller Jacopo OS |
| `Ctrl/⌘ + Alt + ←/→/↑/↓` | Tuiler la fenêtre active |
| `Ctrl/⌘ + Shift + V` | Historique du presse-papiers V6 |
| `Ctrl/⌘ + Shift + S` | Capture PNG V6 |
| `Ctrl/⌘ + Shift + M` | Stage Manager V6 |
| `Ctrl/⌘ + Alt + 1…6` | Changer de bureau virtuel V6 |
| `Ctrl/⌘ + Shift + W` | Widgets V6 |
| `F3` | Mission Control |
| `F4` | Launchpad |
| `Espace` | Aperçu rapide du fichier sélectionné |
| `Échap` | Fermer les panneaux temporaires |

## Architecture et compatibilité

- Site statique publié à la racine d'un dépôt GitHub Pages.
- Firebase Authentication Google et Firestore sous `users/{uid}`.
- Les données des utilisateurs restent séparées par UID via `firestore.rules`.
- `installedApps` et `installedAppVersions` sont conservés sur le document `users/{uid}`.
- Les préférences (widgets, onglets Finder, session, apparence, etc.) sont enregistrées dans `users/{uid}/settings/preferences`.
- Google Drive API v3 avec scope `drive.file` et dossier personnel `Jacopo OS Portal`.
- Les fichiers du Pack sont enregistrés dans le Drive de l'utilisateur lorsque Drive est connecté.
- `firebase-config.js` et `google-drive-config.js` sont conservés byte-for-byte depuis l'archive V6 reçue. Gardez les configurations de production si elles sont plus récentes.
- Aucun secret, paiement, service Blaze ou Firebase Storage ajouté.
- `storage.rules` reste en refus d'accès.

## Publication GitHub Pages

1. Décompresser l'intégralité de `Jacopo-OS-Portal-V7.zip` à la racine du dépôt.
2. Conserver les configurations Firebase et Google Drive de production si elles sont plus récentes que celles de l'archive.
3. Publier `firestore.rules` dans Firebase Console si la version de production n'est pas déjà identique.
4. Vérifier le domaine GitHub Pages dans Firebase Authentication et les origines OAuth Google.
5. Publier depuis la racine du dépôt en HTTPS.
6. Recharger sans cache ; les ressources locales utilisent `v=7.0`.
7. Tester l'authentification, les préférences Firestore, l'installation des applications et l'enregistrement Drive avec des comptes de test.
8. Autoriser le Service Worker et tester l'installation PWA sur un navigateur compatible.

## Bibliothèques tierces

Les bibliothèques du Pack et de capture sont chargées à la demande depuis jsDelivr. Elles ne sont pas nécessaires au démarrage du bureau. Voir `THIRD_PARTY_NOTICES.md` pour les versions et licences. Une panne CDN doit affecter uniquement la fonction qui demande la bibliothèque.

## Tests prioritaires

Voir `assets/checklist.md`. Les parcours graphiques, OAuth, Firestore multi-comptes, Drive, Service Worker et PWA doivent être testés sur le domaine de production.

## Limites honnêtes

- Le verrouillage est visuel, pas une protection d'accès sécurisée.
- Les widgets Météo et Musique sont des raccourcis vers les applications existantes.
- Les bureaux virtuels et le tuilage sont internes au navigateur.
- Le presse-papiers système et les API de partage restent soumis aux permissions et capacités du navigateur.
- Le dictionnaire local n'est pas exhaustif ; aucune conversion monétaire live n'est proposée.
- Le Shop ne télécharge pas de binaires distincts : les mises à jour de code arrivent avec la publication du portail.
- PPTX existant : import/édition non pris en charge.
- Tableur : moteur de formules et graphiques simplifiés, une seule feuille active ; ne remplace pas Excel.
- Le PWA cache le shell, pas les services cloud ; les écritures hors ligne ne sont pas mises en file d'attente.
- Les images externes, iframes et ressources soumises à CORS peuvent ne pas être présentes dans les captures.
- Les services Firebase, Google Drive et les CDN nécessitent une connexion réseau.
- Les animations Liquid Glass et Genie dépendent du navigateur, du GPU et des préférences d'accessibilité.

## Fichiers

L'archive contient les sources complètes, les règles, les notices de licences, le Service Worker, le manifeste PWA, les fonds d'écran et leurs crédits. La liste exacte est fournie dans la réponse de livraison.
