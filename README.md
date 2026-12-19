# Jacopo OS Portal V9

**V9.0 — Bureau web personnel, avec verrouillage local fiabilisé, widgets configurables, navigateur à onglets et icônes Jacopo originales.**

Jacopo OS Portal est un site statique HTML/CSS/JavaScript publié sur GitHub Pages. L'interface est en français. Firebase Authentication Google et Cloud Firestore gèrent les comptes et les préférences isolées par UID ; Google Drive utilise l'autorisation OAuth `drive.file` et le dossier personnel « Jacopo OS Portal ».

La V9 est construite sur l'archive V8 fournie. Elle conserve les configurations Firebase/Drive, les règles de sécurité, le Shop, le Pack, les fichiers de création, les fonds d'écran et leurs crédits, le portefeuille, Genie, les effets du Dock, les sons et la PWA. Aucun secret, paiement ou service Firebase Blaze n'est ajouté.

## Nouveautés V9

### 1. Verrouillage : correction du déverrouillage V8

Le problème venait de plusieurs gestionnaires concurrents : l'écran hérité V7/V8 conservait un gestionnaire `keydown` sur tout le panneau qui appelait directement `v7Unlock`, tandis que le champ de mot de passe traitait lui-même la touche Entrée et que V8 avait réaffecté les fonctions de verrouillage/déverrouillage. Une même action clavier pouvait donc déclencher deux parcours, en parallèle de la vérification PBKDF2 coûteuse. L'écran pouvait également rester dans un état incohérent après une erreur.

La V9 reconstruit l'écran sans reprendre les gestionnaires hérités. Un seul formulaire reçoit la soumission, l'Entrée déclenche `requestSubmit()` une seule fois et un verrou `v9UnlockPending` empêche les vérifications concurrentes. Le bouton et la touche Entrée passent par la même validation. Le mauvais mot de passe déclenche un message explicite, une secousse et un son d'erreur.

Les enregistrements V8 sont compatibles : ils utilisent déjà PBKDF2-SHA-256, un sel aléatoire de 16 octets, un hash de 32 octets et 600 000 itérations. La V9 valide d'abord l'enregistrement existant ; après une validation réussie, elle tente une migration vers un enregistrement V2. Une panne de synchronisation pendant cette migration ne bloque plus l'accès au bureau.

Si un vérificateur est mal formé ou corrompu, le champ de mot de passe n'est pas présenté comme utilisable : le bouton « Récupérer l'accès avec Google » propose une réauthentification Firebase Google (avec `reauthenticateWithPopup` lorsque disponible). Le compte doit correspondre au même UID. Après réauthentification, le verrou local est retiré et l'utilisateur peut en définir un nouveau.

**Limite de sécurité essentielle :** ce mot de passe protège uniquement l'affichage local de l'interface. Il ne constitue pas une authentification serveur, ne remplace pas le verrouillage de l'ordinateur et ne protège pas les données déjà chargées dans le navigateur. Une personne contrôlant le profil du navigateur ou les outils développeur peut contourner ce verrou. Ne réutilisez pas un mot de passe important.

### 2. Widgets configurables

Le bouton « Modifier les widgets » ouvre une galerie où les widgets peuvent être ajoutés ou retirés. Chaque widget propose les tailles petit, moyen et grand. Les widgets peuvent être déplacés avec leur en-tête ; leur position et leur taille sont sauvegardées dans les préférences Firestore du compte.

| Widget | Fonction réelle / limite |
|---|---|
| Horloge | Heure et date locales, rafraîchies périodiquement. |
| Calendrier | Affiche les événements présents dans l'espace et ouvre Calendrier. |
| Rappels | Affiche les rappels non terminés et ouvre Rappels. |
| Stockage | État de connexion Drive et quota communiqué par Google, s'il est disponible. La taille Firestore facturée n'est pas mesurée. |
| Météo | Demande la géolocalisation uniquement après un clic, puis lit les conditions actuelles via Open-Meteo. |
| Musique | Raccourci vers le lecteur Jacopo Musique ; ce n'est pas un lecteur indépendant miniature. |
| Fichiers récents | Ouvre les éléments récents de l'espace. |
| Photos | Affiche le nombre d'images disponibles et ouvre Photos. |
| Batterie | Lit `navigator.getBattery()` si le navigateur expose cette API ; sinon affiche que l'information n'est pas disponible. |

Le panneau de widgets et les éléments interactifs restent dans la zone de bureau. Les données de calendrier, rappels, fichiers et compte viennent des données déjà disponibles pour la session.

### 3. Barre des menus, fenêtres et Dock

La barre des menus reçoit des règles de contraste renforcées pour les thèmes clair et sombre. Les menus et menus contextuels définissent leur origine de transformation depuis le bouton ou le point de clic. Les boutons affichent un état enfoncé. Les contrôles de fenêtre disposent de libellés accessibles.

Le Dock conserve sa position fixe en bas. Le déplacement des applications et le dépôt de fichiers utilisent les gestionnaires déjà présents dans le portail : réordonnancement des applications, ouverture d'éléments compatibles, import Drive, déplacement vers la corbeille et cibles d'applications. Le clic droit permet d'ouvrir, réduire, fermer ou retirer une application du Dock ; le menu contextuel de Launchpad permet de l'ajouter. La magnification utilise `requestAnimationFrame` et une courbe cosinus.

La fluidité dépend du navigateur, du matériel, de la taille des images, du nombre de fenêtres, de la charge GPU et de l'intensité du flou. **60 FPS est un objectif pour les animations légères, pas une garantie mesurée sur chaque appareil.** Les préférences et paramètres `prefers-reduced-motion` / `prefers-reduced-transparency` sont respectés autant que possible.

### 4. Navigateur refondu

- Barre d'adresse/recherche unifiée ; saisie d'un domaine reconnu comme adresse, sinon recherche web.
- Moteur sélectionnable dans Réglages > Navigateur : Google, DuckDuckGo, Bing ou Ecosia.
- Onglets, fermeture d'onglet, nouvel onglet, accueil, retour, avance, rechargement, favoris et historique récent.
- Les liens peuvent naviguer dans l'iframe lorsque le site l'autorise. Un bouton « Ouvrir dans le navigateur » ouvre le site dans le navigateur du système.
- L'état de chargement et l'impossibilité de lire les erreurs cross-origin sont expliqués.

**Limite :** ce navigateur est une vue Web intégrée à une page statique. De nombreux sites interdisent l'intégration par `X-Frame-Options` ou `Content-Security-Policy`. Il n'a pas accès au profil, aux mots de passe, aux extensions ou aux sessions d'un véritable Chrome et ne peut pas forcer un site à autoriser l'iframe. Dans ces cas, l'ouverture externe est la solution attendue.

Les recherches sont envoyées au moteur sélectionné. L'historique est conservé dans les préférences Firestore du compte.

### 5. Logos d'applications

Les icônes SVG autonomes sont maintenant présentes dans `assets/icons/apps/` et utilisées par le système d'icônes du portail (Shop, Launchpad, Spotlight, Dock et fenêtres lorsqu'une application a un logo dédié). Elles reprennent le langage visuel original Jacopo déjà défini par les formes vectorielles de la V8 et sont recréées comme fichiers SVG autonomes, car les images originales de logo ne sont pas jointes comme fichiers séparés à cette source. Aucun logo Apple, Microsoft ou CapCut n'est inclus et les icônes d'applications ne reposent pas sur des emoji.

### 6. Applications et compatibilité conservées

Le Shop continue à proposer Studio Photo, Jacopo Dessin, Jacopo Vidéo et Traducteur, avec leur installation par utilisateur. Le dépôt d'un fichier image dans Studio Photo et d'un fichier vidéo/audio/image dans Jacopo Vidéo ouvre l'élément correspondant depuis l'espace. Le Traducteur accepte le dépôt d'un document texte ou d'une note pour préremplir son champ.

Le Pack Jacopo OS conserve Texte, Tableur, Présentation et PDF sans remplacer ses formats ni ses flux de sauvegarde. Finder, Notes, Photos, Musique, Calendrier, Rappels, Calculatrice, Horloge, Météo, Portefeuille, Shop et Réglages restent dans le socle précédent.

## Données, permissions et services tiers

- Firebase Auth Google : identité et session.
- Firestore : données et préférences dans l'espace personnel `users/{uid}` ; les préférences de verrouillage et widgets restent propres au compte.
- Google Drive : autorisation `drive.file`, dossier personnel « Jacopo OS Portal », jeton Drive gardé en mémoire du navigateur.
- Recherche web : la requête saisie est transmise au moteur choisi.
- Météo : géolocalisation demandée uniquement au clic ; les coordonnées servent à interroger Open-Meteo.
- Traduction : le texte soumis est transmis à MyMemory. La disponibilité, la qualité et les quotas dépendent du fournisseur.
- Bibliothèques documentaires : chargement paresseux depuis les CDN et versions indiqués dans `THIRD_PARTY_NOTICES.md`.

Le site doit être servi en HTTPS pour Firebase, Web Crypto, le Service Worker et les API de navigateur sécurisées.

## Publication GitHub Pages

1. Décompresser l'archive et publier **tout le contenu** à la racine du dépôt Pages, sans placer `index.html` dans un sous-dossier.
2. Vérifier que le domaine GitHub Pages est autorisé dans Firebase Authentication (domaines autorisés).
3. Vérifier `firebase-config.js` et `google-drive-config.js` dans le dépôt. La V9 les conserve sans modification ; ne collez jamais de clé privée ou de secret dans ces fichiers.
4. Activer les règles Firestore et Storage présentes dans l'archive après vérification sur le projet Firebase visé. Ne remplacez pas aveuglément les règles de production.
5. Tester avec deux comptes Google distincts, puis tester le scope Drive `drive.file` et le dossier « Jacopo OS Portal ».
6. Après publication, effectuer un rechargement forcé si un ancien Service Worker est encore actif. Le cache de shell passe à `jacopo-os-v9-shell`.

Aucun service payant ou mode Blaze n'est requis par les changements V9. Les services tiers peuvent toutefois appliquer leurs propres quotas.

## Tests à faire sur le site publié

Voir `assets/checklist.md`. La syntaxe et la cohérence statique sont contrôlées dans la livraison ; les interactions graphiques, OAuth, Firestore, Drive, restrictions d'iframe et codecs ne peuvent être certifiés que sur le domaine publié dans les navigateurs cibles.
