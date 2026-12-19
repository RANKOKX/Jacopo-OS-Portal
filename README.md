# Jacopo OS Portal V8

**V8.0 — Un bureau web plus proche de macOS, avec création photo, dessin, vidéo et traduction.**

Jacopo OS Portal est un site statique HTML/CSS/JavaScript publié sur GitHub Pages. L'interface reste en français. Firebase Authentication Google et Cloud Firestore gèrent les comptes et les préférences isolées par UID ; Google Drive utilise le scope OAuth `drive.file` et le dossier personnel « Jacopo OS Portal ».

La V8 reprend les fonctionnalités stables de la V7.1 et conserve les configurations Firebase/Drive, les règles de sécurité, le Shop, le Pack, les fonds d'écran/crédits, Genie, Dock drop, sons, Portefeuille et PWA. Aucun secret, paiement ou service Firebase Blaze n'est ajouté.

## Nouveautés V8

### Bureau et Dock
- Dock centré et fixé en bas de l'écran pour tous les comptes. Les anciennes préférences `dockPosition`/`dockSide` sont ignorées et la V8 ne propose aucun réglage haut/gauche/droite.
- Taille, magnification et masquage automatique restent réglables ; ces options n'affectent pas sa position.
- Magnification du Dock calculée avec une courbe cosinus et `requestAnimationFrame`, étiquette au survol et rebond au lancement.
- Feux tricolores de fenêtres avec fermeture `×`, réduction `−` et agrandissement `+`, symboles visibles au survol/focus, commandes accessibles au clavier et état grisé des fenêtres inactives.
- Barre de menus renforcée en clair et sombre : icônes SVG, date, heure, notifications, recherche, Centre de contrôle et compte conservent une couleur contrastée.
- Les animations héritées de Genie, ouverture/fermeture de fenêtres, Launchpad, Spotlight, menus, notifications et tuilage sont conservées et harmonisées. La réduction des animations système ou utilisateur coupe les transitions décoratives.

### Verrouillage local
- Réglages > Jacopo OS : définir, changer ou retirer un mot de passe, verrouiller immédiatement et demander le verrouillage automatique au démarrage.
- Le navigateur calcule un hash `PBKDF2-SHA-256` avec sel aléatoire (600 000 itérations). Seul l'enregistrement salé est stocké dans les préférences Firestore de l'UID connecté ; le mot de passe en clair n'est jamais envoyé ni enregistré.
- Une saisie incorrecte déclenche un retour visuel et une courte secousse.

**Limite de sécurité essentielle :** le verrouillage est une barrière visuelle locale de l'interface, pas une authentification serveur, pas le verrouillage du système hôte, et pas une protection des données déjà chargées dans le navigateur. Une personne contrôlant le profil du navigateur ou les outils de développement peut contourner ce verrou. Il ne faut pas utiliser ce mot de passe comme mot de passe de compte ni comme protection de données sensibles.

### Liquid Glass et animations
- Matériau de base avec flou, saturation, luminosité, bord lumineux, reflet spéculaire et ombres internes/externes.
- Sous Chromium compatible, une carte de déplacement Canvas calculée depuis une distance signée de rectangle arrondi alimente un filtre SVG `feDisplacementMap`, appliqué aux surfaces ciblées par `backdrop-filter: url(#lens)`.
- Safari, Firefox et les moteurs ne prenant pas en charge cette chaîne reçoivent un repli propre en verre dépoli CSS. L'intensité est réglable ; la réduction de transparence neutralise les effets de réfraction.
- Les surfaces fortement réfractives sont limitées aux commandes et panneaux système, pas à tout le contenu des fenêtres.

### Réglages système
La nouvelle présentation reprend une barre latérale de catégories avec recherche et icônes colorées originales. Ordre : Compte, Apparence, Bureau et Dock, Fond d'écran, Économiseur d'écran, Notifications, Sons, Concentration, Accessibilité, Clavier et raccourcis, Langue et région, Date et heure, Confidentialité et sécurité, Stockage, Sauvegarde et export, Mises à jour, À propos, puis **Jacopo OS en dernier**.

Les catégories matérielles inutiles pour un bureau web, dont la batterie, sont retirées. Les réglages de Dock ne contiennent aucun choix de position. Lorsque le navigateur ne contrôle pas un matériel ou une fonction système, l'interface le précise au lieu d'afficher un faux interrupteur. Le choix « English (partiel) » n'internationalise pas l'interface : Jacopo OS Portal reste en français.

### Finder
- Organisation visuelle affinée : sidebar translucide, barre d'outils unifiée, chemin visible, actions et recherche clairement identifiées.
- Onglets, favoris, récents, tags, recherche, renommage par lot, corbeille, glisser-déposer et associations avec le Pack sont conservés.
- Quick Look et actions clavier hérités restent disponibles.

### Quatre nouvelles applications du Shop
Les applications sont installées/désinstallées par utilisateur et synchronisées avec `users/{uid}`. Leurs identifiants sont dans la liste blanche du code ; aucune application arbitraire issue de Firestore n'est exécutée. Leurs icônes SVG sont originales.

| Application | Fonctionnalités V8 | Permissions / limites |
|---|---|---|
| **Studio Photo** | Import d'images locales ou depuis les éléments Finder/Drive disponibles dans la session ; recadrage par coordonnées, rotation, miroir, luminosité, contraste, saturation, N&B, sépia, flou, texte, rectangle, annuler/refaire, export PNG/JPG, sauvegarde Drive. | Traitement Canvas local. Sauvegarde Drive uniquement après action et connexion. Les fonctions d'édition sont volontairement simples ; pas de détourage automatique ni de retouche IA. |
| **Jacopo Dessin** | Toile Canvas, pinceau, gomme, couleur, épaisseur, ligne, rectangle, ellipse, texte, annuler/refaire, effacer, export PNG et sauvegarde Drive. | Une seule toile/calque dans cette version ; pas de gestion multi-calques. |
| **Jacopo Vidéo** | Import local de clips vidéo, audio et images ; pistes visuelle/audio/texte, sélection, déplacement dans l'ordre, division et suppression, aperçu du clip, titre/sous-titre, vitesse, volume d'aperçu, filtre, fondu simple, export avec MediaRecorder. | Timeline simple : aperçu par clip, sans lecture continue synchronisée de toute la séquence. La piste audio est listée et prévisualisable, mais n'est **pas mixée dans l'export**. Découpe par division à la position de lecture ou au milieu, pas de poignées de trim. MP4 dépend du navigateur ; WebM est souvent le repli. Aucun export si le navigateur n'expose pas MediaRecorder/captureStream ou un codec pris en charge. Ce n'est pas un remplacement de CapCut ou d'un logiciel de montage natif. |
| **Traducteur** | Traduction par MyMemory dans 12 langues principales, copie, synthèse vocale si disponible, historique récent synchronisé dans les préférences, raccourci Spotlight `traduire …`. | Langue source choisie manuellement ; pas de détection automatique. Le texte est transmis à MyMemory et les quotas/disponibilités dépendent de ce service tiers. En cas d'échec, aucune traduction fictive n'est affichée. |

Le Pack Jacopo OS conserve uniquement ses quatre applications : Texte, Tableur, Présentation et PDF. L'ajout des quatre outils de création au catalogue n'étend pas le bundle du Pack.

### Pack et services V7.1 conservés
- Texte, Tableur, Présentation et PDF restent des applications distinctes du Pack ; seules des retouches visuelles légères sont incluses.
- Les fonctionnalités précédentes de Shop, Portefeuille, Genie, Dock drop, fonds d'écran, sons, widgets, sauvegarde Drive, Finder, Spotlight, fenêtres, bureaux virtuels et historique d'installation sont conservées.
- Les marqueurs de version du Shop sont des métadonnées d'installation, pas des binaires indépendants : le code des applications est servi avec le portail statique et se met à jour lors de la publication du site.

## Raccourcis principaux

| Raccourci | Action |
|---|---|
| `Ctrl/⌘ + K` ou `Ctrl/⌘ + Espace` | Spotlight |
| `Ctrl/⌘ + N` | Nouvelle note |
| `Ctrl/⌘ + W` | Fermer la fenêtre active |
| `Ctrl/⌘ + Alt + L` | Verrouiller Jacopo OS |
| `Ctrl/⌘ + Alt + ←/→/↑/↓` | Tuiler la fenêtre active |
| `Ctrl/⌘ + Shift + V` | Historique du presse-papiers V6 |
| `Ctrl/⌘ + Shift + S` | Capture PNG V6 |
| `Ctrl/⌘ + Shift + M` | Stage Manager V6 |
| `Ctrl/⌘ + Alt + 1…6` | Changer de bureau virtuel |
| `Ctrl/⌘ + Shift + W` | Widgets |
| `F3` | Mission Control |
| `F4` | Launchpad |
| `Espace` | Quick Look dans Finder |
| `Échap` | Fermer les panneaux temporaires |

## Architecture, données et compatibilité

- Site statique à publier à la racine d'un dépôt GitHub Pages, en HTTPS.
- Firebase Authentication Google et Firestore sous `users/{uid}` ; les préférences vont dans `users/{uid}/settings/preferences`.
- Les règles Firestore existantes limitent les données à l'UID authentifié. Les configurations Firebase et OAuth Drive de l'archive source sont conservées sans modification.
- Google Drive API v3 avec scope `drive.file` et dossier « Jacopo OS Portal ».
- Les nouveaux outils Photo/Dessin/Vidéo travaillent localement dans l'onglet jusqu'à une action d'enregistrement explicite. Traducteur transmet les textes à MyMemory ; l'historique revient dans les préférences personnelles.
- Les bibliothèques du Pack sont chargées à la demande depuis CDN ; leur indisponibilité ne doit pas bloquer le démarrage du bureau.
- Aucun secret, service Blaze, paiement ou stockage Firebase Storage ajouté. `storage.rules` est conservé.

## Publication GitHub Pages

1. Décompresser l'intégralité de `Jacopo-OS-Portal-V8.zip` à la racine du dépôt, sans aplatir ni omettre les dossiers `assets/`.
2. Garder `firebase-config.js` et `google-drive-config.js` intacts ; vérifier qu'ils contiennent les configurations de production attendues.
3. Vérifier le domaine GitHub Pages dans Firebase Authentication et les origines OAuth de Google Drive.
4. Vérifier ou publier `firestore.rules` dans Firebase Console ; ne pas élargir les règles à tous les utilisateurs.
5. Publier depuis la racine du dépôt avec HTTPS.
6. Recharger sans cache ; les ressources versionnées utilisent `v=8.0` et le Service Worker a le nom `jacopo-os-v8-shell`.
7. Effectuer les tests prioritaires de `assets/checklist.md`, notamment les comptes séparés, le mot de passe, les exports, les services CDN et les navigateurs cibles.

## Dépendances et licences

Les dépendances du Pack sont importées à la demande depuis des CDN et ne sont pas incluses dans l'archive. Le SDK Firebase est importé depuis gstatic. Traducteur utilise un service HTTP tiers MyMemory sans clé API ; ce n'est pas une bibliothèque embarquée. Voir `THIRD_PARTY_NOTICES.md`.

## Tests et limites de certification

Les contrôles statiques, l'intégrité de l'archive et les tests unitaires locaux sont listés dans `assets/checklist.md`. Les parcours graphiques, OAuth, Firestore multi-comptes, Drive, Service Worker, codecs vidéo et PWA doivent être testés sur le domaine de production. Une analyse statique ne prouve pas l'absence de régression visuelle ou de problème de quota externe.

## Fichiers

L'archive fournit le site complet, les configurations et règles source, les notices, le manifeste PWA, le Service Worker, les icônes Jacopo, les fonds d'écran et leurs crédits. La liste exacte figure dans le récapitulatif de livraison.
