# Jacopo OS Portal — V4 macOS 27 Golden Gate

V4 fait évoluer la base V3.1 sans modifier le modèle de données personnel. Le projet reste un site statique HTML/CSS/JavaScript vanilla, publiable directement sur GitHub Pages, sans build, framework, serveur ni Firebase Storage.

## Nouveautés V4

- Direction visuelle Golden Gate : tokens `assets/golden-gate-tokens.css`, Liquid Glass limité aux surfaces de contrôle, fenêtres à rayon cohérent, barre de menus translucide, Dock vitré et états actifs/inactifs.
- Fonds d'écran Unsplash du pack Golden Gate copiés avec leurs miniatures et crédits : Golden Gate au coucher du soleil, baie, Yosemite, McWay Falls et Big Sur dans le brouillard.
- Fenêtres avec ouverture/fermeture animées, feux tricolores, déplacement via le helper de référence `gg-window-drag.js`, mémorisation de géométrie par application dans `users/{uid}/settings/preferences`, et redimensionnement sur huit bords/coins.
- Dock avec magnification continue calculée en `requestAnimationFrame`, rebond de lancement, indicateurs d'applications ouvertes et menus contextuels.
- Menus textuels Jacopo OS, Fichier, Édition, Format, Présentation, Fenêtre et Aide. Spotlight avec `⌘/Ctrl + Espace`, Mission Control (F3) et Launchpad (F4).
- Sélection rectangulaire du bureau, aperçu rapide des fichiers de l'Explorateur avec Espace, glisser-déposer de fichiers depuis l'ordinateur vers l'Explorateur.
- Apparence automatique/clair/sombre, accent, intensité Liquid Glass, animations réduites, taille et masquage du Dock.
- Garde-fou de démarrage : si Firebase ne répond pas à temps, l'écran de démarrage est remplacé par la connexion avec une action Réessayer.
- Cache GitHub Pages versionné : `styles.css?v=4.0`, `app.js?v=4.0`, imports Firebase/Drive en `?v=4.0`.

## Architecture et compatibilité des données

- Firebase Authentication Google identifie l'utilisateur.
- Firestore conserve le schéma existant :
  - `users/{uid}/items/{itemId}`
  - `users/{uid}/settings/preferences`
  - `users/{uid}/bookmarks/{bookmarkId}`
- Les abonnements `onSnapshot` continuent de synchroniser les éléments, préférences et favoris.
- Les positions des icônes de bureau restent dans `desktopPosition` pour les éléments et `preferences.desktopPositions` pour les applications.
- La géométrie des fenêtres est ajoutée dans `preferences.windowGeometry` ; les anciens champs sont conservés.
- Google Drive personnel reste le stockage binaire. Le scope demandé reste `https://www.googleapis.com/auth/drive.file`, le dossier de l'utilisateur reste « Jacopo OS Portal », et le Client ID est public. Aucun secret OAuth n'est présent.
- `firebase-config.js` et `google-drive-config.js` sont conservés depuis l'archive V3.1 fournie. Si les valeurs de ton dépôt publié sont différentes, garde tes fichiers de configuration de production et ne les remplace pas.
- `storage.rules` refuse tout accès Firebase Storage : aucun stockage Firebase Storage ni plan Blaze n'est utilisé.

## Raccourcis clavier

| Raccourci | Action |
|---|---|
| `⌘/Ctrl + Espace` | Ouvrir Spotlight |
| `⌘/Ctrl + F` | Rechercher dans l'application active |
| `⌘/Ctrl + N` | Nouvelle note |
| `⌘/Ctrl + W` | Fermer la fenêtre active |
| `⌘/Ctrl + M` | Réduire la fenêtre active |
| `⌘/Ctrl + Q` | Fermer l'application/fenêtre active sans quitter le navigateur |
| `F3` | Mission Control |
| `F4` | Launchpad |
| `Espace` dans l'Explorateur | Aperçu rapide du fichier sélectionné |
| `Échap` | Fermer les menus, panneaux et aperçus |

Les raccourcis d'édition natifs du navigateur sont préservés dans les champs de saisie.

## Publication GitHub Pages

1. Décompresser l'archive à la racine du dépôt `Jacopo-OS-Portal`.
2. Conserver la vraie configuration Firebase déjà publiée : comparer `firebase-config.js` avec le dépôt et ne pas écraser la version de production.
3. Vérifier `google-drive-config.js` : il doit exporter `GOOGLE_DRIVE_CLIENT_ID` avec le Client ID Web public prévu. Aucun secret client ne doit être ajouté.
4. Vérifier que le domaine `rankokx.github.io` est autorisé dans Firebase Authentication.
5. Vérifier le consentement OAuth, l'API Google Drive activée et le scope `drive.file`.
6. Publier `firestore.rules` dans Firebase Console. Les règles isolent strictement les données sous `users/{uid}`.
7. Laisser Firebase Storage désactivé si tu ne l'utilises pas ; les règles `storage.rules` sont volontairement fermées.
8. Publier les fichiers sur la branche configurée pour GitHub Pages (par exemple `main`, dossier `/root`).
9. Ouvrir `https://rankokx.github.io/Jacopo-OS-Portal/` et faire un rechargement forcé si le navigateur conserve une ancienne version.
10. Vérifier `https://rankokx.github.io/Jacopo-OS-Portal/privacy.html`.

## Tests conseillés après publication

1. Démarrage sans session, connexion Google et reconnexion.
2. Tester une erreur réseau Firebase : le garde-fou doit afficher Réessayer.
3. Ouvrir plusieurs applications, déplacer/redimensionner/réduire/restaurer les fenêtres, puis recharger et vérifier leur géométrie.
4. Déplacer une icône du bureau ; ouvrir le même compte sur un second navigateur et vérifier sa position.
5. Tester menus, Spotlight, Mission Control, Launchpad, Dock et raccourcis.
6. Tester Finder : tri, grille/liste, recherche, aperçu rapide, import par bouton et glisser-déposer, téléchargement, corbeille et restauration.
7. Tester Notes, Photos, Musique, navigateur à onglets, Réglages et compte.
8. Connecter Drive, importer une photo, un audio et un document ; vérifier le quota, lecture, renommage, corbeille et suppression définitive.
9. Déconnecter Drive : le bureau, les notes et les réglages Firestore doivent rester accessibles ; les opérations de fichiers doivent expliquer qu'une reconnexion est nécessaire.
10. Se connecter avec un autre compte Google et vérifier l'isolation des espaces.
11. Tester apparence claire/sombre/automatique, fond lumineux/sombre, transparence à 0 et 1, contraste renforcé et réduction des animations.

## Limites honnêtes

- Un site statique ne peut pas intégrer la session de Chrome ni contourner les protections `X-Frame-Options` / `frame-ancestors`. Le bouton externe ouvre le navigateur par défaut ; l'application ne peut pas garantir qu'il s'agit de Chrome.
- La détection automatique d'un refus iframe n'est pas fiable pour les pages cross-origin. Le portail présente donc toujours une aide d'ouverture externe.
- Les transferts Drive résumables sont utilisés pour les fichiers volumineux, mais la reprise automatique d'un transfert après fermeture de l'onglet n'est pas implémentée.
- Firestore et Drive ne partagent pas de transaction atomique. Le code tente de supprimer le fichier Drive si l'écriture de métadonnées échoue, mais une panne réseau au mauvais moment peut nécessiter une vérification manuelle.
- La synchronisation est multi-appareil mais n'est pas une collaboration multi-curseur. En cas de déplacements concurrents, la dernière écriture Firestore prévaut.
- Mission Control utilise des aperçus schématiques plutôt que des captures miniatures en direct. Le déplacement d'icônes entre dossiers par glisser-déposer et l'historique persistant des notifications ne sont pas encore implémentés.
- Les fenêtres et préférences sont synchronisées ; les onglets du navigateur et les états de lecture ne sont pas synchronisés.
- Les fonds intégrés sont synchronisables via les préférences. Une image personnalisée importée directement dans le sélecteur de fond reste locale au navigateur (clé locale isolée par UID) ; pour un fond photo partagé entre appareils, utiliser une photo déjà importée dans Drive.
- Le test de syntaxe et les contrôles de fichiers ne remplacent pas un test réel OAuth/Firebase/Drive sur deux navigateurs. La checklist détaillée et ses écarts connus sont dans `hig-review.md`.

## Crédits

Les fonds d'écran fournis par Gabriel sont conservés dans `assets/wallpapers/`. Les crédits Unsplash complets, noms des photographes, liens sources et licence sont dans [`assets/wallpapers/CREDITS.md`](assets/wallpapers/CREDITS.md). Les tokens et scripts Golden Gate sont fournis dans `assets/` et adaptés uniquement pour l'intégration et la traduction de l'interface. La checklist source est conservée dans `assets/checklist.md` ; son audit V4 annoté est dans `hig-review.md`.
