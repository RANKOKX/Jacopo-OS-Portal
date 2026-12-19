# Jacopo OS Portal V5

Jacopo OS Portal est un bureau web personnel multi-utilisateur, statique et sans étape de build. La V5 conserve l'identité Firebase, les chemins Firestore et le stockage des fichiers dans le Google Drive individuel de chaque utilisateur.

## Nouveautés V5

- Réduction des fenêtres avec animation Genie vers l'icône du Dock, restauration animée et miniatures des fenêtres réduites.
- Dépôt des fichiers du bureau et du Finder sur la Corbeille ou sur certaines applications du Dock.
- Feux tricolores avec symboles au survol.
- Sons d'interface générés localement par Web Audio, après la première interaction, réglage du volume et retour haptique facultatif.
- Liquid Glass réfractif : filtre SVG `feDisplacementMap`, carte de déplacement Canvas avec marge neutre, bord chromatique et reflet spéculaire. Chrome/Edge compatibles avec `backdrop-filter: url(#lens)` obtiennent la réfraction ; les autres navigateurs utilisent un verre dépoli de repli.
- Import d'un fond d'écran personnel dans le Drive de l'utilisateur, utilisation d'une URL d'image et choix du mode Remplir / Centrer / Étirer.
- Applications personnelles V5 : Portefeuille (cartes de fidélité/passes), Calendrier (mois/semaine/jour), Rappels, Calculatrice scientifique simple, Horloge, Météo, Terminal sandbox et Centre de notifications.
- Données V5 enregistrées sous `users/{uid}/appData`, sans modifier les collections V4.
- Dock personnalisable : ajout depuis Launchpad, retrait par clic droit et réorganisation par glisser-déposer ; ordre conservé dans les préférences Firestore.
- Cache GitHub Pages `v=5.0`.

## Architecture et compatibilité

- HTML/CSS/JavaScript vanilla, compatible GitHub Pages.
- Firebase Authentication Google.
- Firestore : `users/{uid}/items`, `users/{uid}/settings/preferences`, `users/{uid}/bookmarks` et `users/{uid}/appData`.
- Synchronisation Firestore temps réel par `onSnapshot`.
- Google Drive API v3 et Google Identity Services, scope `drive.file` uniquement.
- Chaque utilisateur stocke ses propres fichiers dans son dossier Drive `Jacopo OS Portal`.
- Aucun Firebase Storage n'est utilisé par l'application. `storage.rules` refuse explicitement tout accès Storage.
- Les règles Firestore isolent toutes les données sous `users/{uid}/` selon l'UID Firebase.

Les fichiers `firebase-config.js` et `google-drive-config.js` sont repris à l'identique depuis l'archive V4 fournie. Si la configuration du dépôt de production a été mise à jour depuis, conservez celle de production plutôt que de l'écraser.

## Applications V5

### Portefeuille
Cartes de fidélité, billets, passes et cartes cadeaux. Le champ facultatif n'accepte que quatre derniers chiffres. Le code-barres/QR peut être conservé sous forme de texte. **Ne saisissez et ne stockez jamais de numéro bancaire complet, CVV, PIN ou mot de passe.** Cette application n'est pas un portefeuille de paiement et ne traite aucune transaction.

### Calendrier
Vue mois, semaine et jour, événements, date, heure et choix d'un rappel. Les événements sont synchronisés sous `users/{uid}/appData`.

### Rappels
Création de tâches, échéance, priorité, validation et suppression.

### Calculatrice
Opérations usuelles, pourcentage, signe, racine carrée, sinus et cosinus (angles en degrés), constante pi et historique de la session.

### Horloge
Horloges mondiales, chronomètre, minuteur et alarmes locales. Les alarmes ne fonctionnent que tant que l'onglet du portail reste ouvert et que le navigateur ne suspend pas son exécution.

### Météo
Recherche de ville et prévisions Open-Meteo sans clé API. La géolocalisation est uniquement demandée après clic sur « Ma position ». Une connexion réseau est nécessaire.

### Terminal
Terminal simulé et limité à `help`, `ls`, `cd`, `open`, `echo`, `date`, `clear`, `whoami` et `neofetch`. Il n'exécute pas de commandes système, de scripts ou de code arbitraire et n'accède pas au système de fichiers de l'ordinateur.

## Raccourcis

| Raccourci | Action |
|---|---|
| `⌘/Ctrl + Espace` | Spotlight |
| `⌘/Ctrl + K` | Spotlight |
| `⌘/Ctrl + N` | Nouvelle fenêtre Bloc-notes |
| `⌘/Ctrl + W` | Fermer la fenêtre active |
| `⌘/Ctrl + M` | Réduire la fenêtre active vers le Dock |
| `⌘/Ctrl + F` | Rechercher dans l'application active |
| `F3` | Mission Control |
| `F4` | Launchpad |
| `Espace` dans l'Explorateur | Aperçu rapide du fichier sélectionné |
| `Échap` | Fermer les menus, panneaux et aperçus |

Les raccourcis d'édition natifs sont préservés dans les champs de saisie.

## Publication GitHub Pages

1. Décompresser l'archive V5 à la racine du dépôt `Jacopo-OS-Portal`.
2. Conserver les vrais fichiers `firebase-config.js` et `google-drive-config.js` du dépôt si les valeurs de production sont plus récentes. La copie de livraison est byte-for-byte celle de la V4 fournie.
3. Vérifier que `index.html` référence `styles.css?v=5.0`, `app.js?v=5.0`, `assets/golden-gate-tokens.css?v=5.0`, `assets/gg-wallpaper.js?v=5.0` et `assets/gg-window-drag.js?v=5.0`.
4. Vérifier que les imports de `app.js` utilisent `firebase-config.js?v=5.0` et `google-drive-config.js?v=5.0`.
5. Publier `firestore.rules` dans Firebase Console. Les nouvelles données `appData` sont déjà couvertes par la règle UID sous `users/{uid}/`.
6. Ne pas déployer Firebase Storage : le portail ne l'utilise pas et `storage.rules` refuse tous les accès.
7. Publier sur la branche `main` avec GitHub Pages depuis la racine.
8. Effectuer un rechargement forcé du navigateur.

## Tests prioritaires

1. Connexion Google, déconnexion et reconnexion.
2. Deux navigateurs connectés au même UID : vérifier bureau, fenêtres, notes, favoris et préférences.
3. Deux UID distincts : vérifier l'isolation des données.
4. Réduction Genie d'une fenêtre, restauration depuis la miniature du Dock et réduction via `⌘/Ctrl + M`.
5. Glisser un fichier du bureau vers la Corbeille du Dock ; vérifier qu'il apparaît dans la corbeille Firestore et Drive.
6. Glisser un fichier sur Photos, Musique, Notes et Explorateur.
7. Feux tricolores, menus contextuels, Spotlight, Launchpad, Mission Control et raccourcis.
8. Importer une image comme fond d'écran avec Drive connecté ; recommencer Drive déconnecté puis reconnecté.
9. Tester le Portefeuille sans données bancaires sensibles, le Calendrier, les Rappels et la Calculatrice.
10. Tester Horloge et alarmes avec l'onglet ouvert ; tester Météo en ligne et hors ligne.
11. Tester le Terminal : seules les commandes listées doivent être acceptées.
12. Tester thème clair/sombre, préférence de réduction des animations, transparence réduite du système et largeur de fenêtre réduite.

## Limites honnêtes

- Le Genie est une animation de clone DOM avec WAAPI, pas une déformation native du compositeur de fenêtres macOS.
- Les miniatures du Dock sont des aperçus DOM simplifiés, pas des captures vidéo continues.
- Le dépôt vers les applications du Dock prend en charge les types utiles (image, audio, note/texte, Explorateur). Il ne reproduit pas toutes les règles de glisser-déposer inter-applications de macOS.
- Les opérations Firestore et Google Drive ne forment pas une transaction distribuée : une coupure réseau au milieu d'une opération peut demander une vérification manuelle.
- La reconnexion OAuth Drive peut nécessiter un clic utilisateur après expiration du jeton.
- Les alarmes et minuteurs locaux dépendent de l'onglet ouvert et du comportement de suspension du navigateur.
- Le Terminal est volontairement simulé et ne donne aucun accès au système de l'ordinateur.
- La Météo dépend des services publics Open-Meteo et du réseau.
- La réfraction SVG `backdrop-filter: url(#lens)` dépend du moteur du navigateur. Sur les moteurs incompatibles ou si la transparence réduite est activée, le fallback flouté est utilisé.
- Le navigateur headless de l'environnement de fabrication n'a pas pu démarrer de façon stable ; le rendu visuel final doit donc être contrôlé dans Chrome/Edge sur le site publié.
- Le portefeuille ne réalise aucun paiement, ne stocke aucune donnée bancaire complète et n'est pas un gestionnaire de mots de passe.
- Les alarmes calendrier/rappels ne sont pas des notifications système garanties lorsque le portail est fermé.

## Crédits des fonds d'écran

Les fonds Golden Gate / Big Sur / Yosemite et leurs attributions sont listés dans [`assets/wallpapers/CREDITS.md`](assets/wallpapers/CREDITS.md). Les images et miniatures sont fournies dans `assets/wallpapers/`.

## Confidentialité et sécurité

La politique de confidentialité est disponible dans `privacy.html`. Les jetons OAuth Drive sont conservés en mémoire et ne sont pas écrits dans Firestore. Le Client ID OAuth Web est public et aucun secret client n'est embarqué. Les règles Firestore doivent être publiées avant la mise en production.

---
Jacopo OS Portal V5 · Version statique sans build.
