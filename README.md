# Jacopo OS Portal V3 — Google Drive multi-utilisateur

Version statique HTML/CSS/JavaScript, hébergée sur GitHub Pages. Firebase Authentication fournit l'identité, Firestore synchronise le bureau et les métadonnées, et Google Drive stocke les fichiers binaires dans le compte de chaque utilisateur.

## Contenu

- `index.html`, `styles.css`, `app.js` : application web.
- `firebase-config.js` : configuration Firebase Web déjà utilisée par le site publié.
- `google-drive-config.js` : Client ID OAuth Web public (aucun secret client).
- `firestore.rules` : règles multi-utilisateur par UID.
- `storage.rules` : refus explicite de Firebase Storage, désormais inutilisé.
- `privacy.html` : politique de confidentialité à publier à `/privacy.html`.

## Architecture et isolation

- Firebase Authentication avec Google identifie l'utilisateur.
- Firestore stocke les documents sous `users/{uid}/...`; les règles autorisent uniquement `request.auth.uid == uid`.
- Le verrou global `system/owner` de la V2 n'est plus utilisé. Le document historique peut rester dans la base, mais le code V3 ne le lit plus et les règles ne l'exposent pas.
- Firestore `onSnapshot` synchronise les métadonnées, notes, positions du bureau, favoris et préférences.
- Google Identity Services fournit un jeton OAuth temporaire avec le seul scope demandé `https://www.googleapis.com/auth/drive.file`.
- Chaque utilisateur possède un dossier Drive nommé **Jacopo OS Portal** dans son propre Drive. Les métadonnées Firestore conservent `driveFileId` et `driveParentId`.
- Les dossiers de l'Explorateur sont logiques dans Firestore. Les fichiers binaires sont placés dans le dossier Drive de l'application et rattachés logiquement à un dossier via `parentId`.
- Firebase Storage n'est plus utilisé. Son plan Blaze n'est donc pas nécessaire pour les transferts de fichiers du portail.

## Configuration déjà fournie

Le fichier `google-drive-config.js` contient le Client ID public communiqué :

`1078853871685-ms0q0qp2dhgh6lcl84irlpm11r3kp5b2.apps.googleusercontent.com`

Un Client ID OAuth Web n'est pas un secret. Ne jamais ajouter de `client_secret` à une application navigateur.

### Important — ne pas écraser la configuration Firebase du site publié

Le fichier `firebase-config.js` est conservé dans l'archive pour garder le même point d'entrée de configuration que la V2. **Sur le dépôt GitHub déjà publié, ne remplace pas ton `firebase-config.js` actuel s'il contient déjà les valeurs réelles de ton projet.** Remplace les autres fichiers et garde ta copie Firebase publiée intacte. La version d'archive contient la configuration modèle héritée de la V2, qui peut encore afficher `À REMPLIR` dans cet environnement de livraison.

## Configuration Firebase (projet existant `jacopo-os-portal`)

1. Ouvre la [console Firebase](https://console.firebase.google.com/) et sélectionne `jacopo-os-portal`.
2. Dans Authentication → Sign-in method, vérifie que Google est activé.
3. Dans Authentication → Settings → Authorized domains, vérifie la présence de `rankokx.github.io`.
4. Dans Firestore Database → Rules, remplace les anciennes règles V2 par le contenu complet de `firestore.rules`, puis clique **Publier**.
5. Les règles V3 suppriment l'accès propriétaire unique. Chaque utilisateur authentifié n'accède qu'à `users/{son UID}/...`. Les chemins globaux comme `system/owner` sont refusés.
6. Firebase Storage n'est plus requis. Ne configure pas de nouveau bucket pour V3. Si un bucket Firebase Storage existait, les règles `storage.rules` fournies le verrouillent en refusant tout accès ; ne les publie que si tu veux explicitement désactiver l'ancien stockage Firebase.

## Configuration Google Cloud et OAuth — dans l'ordre

Le projet Google Cloud lié à Firebase doit être celui où l'API Drive et le client OAuth ont été créés.

1. Ouvre [Google Cloud Console — APIs & Services](https://console.cloud.google.com/apis/library/drive.googleapis.com) et vérifie que **Google Drive API** est activée.
2. Ouvre Google Auth Platform → Branding et vérifie le nom, l'e-mail de support et les informations de l'application.
3. Dans Audience, conserve le type **Externe** et le statut **En production**, selon la configuration déjà réalisée.
4. Dans Data Access, vérifie que le scope demandé est uniquement `https://www.googleapis.com/auth/drive.file`. L'application ne doit pas demander `drive`, `drive.readonly` ou un accès général à Drive.
5. Dans Clients, vérifie le client OAuth de type **Application Web** déjà créé.
6. Dans les origines JavaScript autorisées, ajoute exactement `https://rankokx.github.io`. Exemple à remplacer si le domaine change : `https://VOTRE-DOMAINE.github.io`.
7. Dans les URI de redirection autorisées, garde `https://rankokx.github.io/Jacopo-OS-Portal/` si elle est déjà enregistrée. Le flux Google Identity Services utilisé ici est un flux de jeton côté navigateur et repose principalement sur l'origine JavaScript autorisée.
8. Vérifie que le Client ID du client Web correspond à celui présent dans `google-drive-config.js`. Ne mets aucun secret client dans le dépôt.
9. Dans Google Auth Platform → Data Access / Verification Center, complète les informations de consentement et de confidentialité demandées par Google. Déclare l'URL de confidentialité : `https://rankokx.github.io/Jacopo-OS-Portal/privacy.html`.
10. Publie `privacy.html` sur GitHub Pages et vérifie que cette URL s'ouvre publiquement.

## Publication GitHub Pages

1. Fais une sauvegarde locale du dépôt actuel.
2. Décompresse l'archive V3 à la racine du dépôt `Jacopo-OS-Portal`.
3. Copie les nouveaux fichiers et ajoute `google-drive-config.js` et `privacy.html`.
4. **Garde le `firebase-config.js` réel déjà présent sur ton dépôt publié : ne l'écrase pas avec le fichier modèle de l'archive.**
5. Vérifie que GitHub Pages publie depuis `main` et `/ (root)`.
6. Commit et push les changements.
7. Attends la publication puis ouvre `https://rankokx.github.io/Jacopo-OS-Portal/` et `https://rankokx.github.io/Jacopo-OS-Portal/privacy.html`.

## Tests fonctionnels après publication

1. Connecte-toi au portail avec un compte Google.
2. Ouvre Réglages → Synchronisation → **Connecter Google Drive** et autorise le scope `drive.file`.
3. Vérifie que le dossier **Jacopo OS Portal** apparaît dans le Drive du compte connecté.
4. Envoie une photo, ouvre-la dans Photos, puis télécharge-la.
5. Envoie une musique et teste lecture, pause et lecture après minimisation de la fenêtre.
6. Envoie un document depuis l'Explorateur et vérifie son téléchargement, son renommage, son déplacement logique et son passage en corbeille.
7. Connecte un second navigateur au même compte Firebase et au même compte Drive ; vérifie que les notes et métadonnées se synchronisent. Le jeton Drive doit être autorisé séparément dans ce navigateur.
8. Connecte un autre compte Google : il doit voir un bureau vierge/personnel et ne doit pas voir les notes ni les fichiers Firestore du premier compte.
9. Teste le refus d'accès en essayant d'accéder à un chemin `users/{uid-d-un-autre}` : les règles doivent refuser la lecture et l'écriture.
10. Teste la déconnexion puis le changement de compte : le jeton Drive reste en mémoire uniquement et est effacé à la déconnexion.

## Quota Google Drive

Les fichiers sont stockés dans le Drive de chaque utilisateur, et non dans celui du créateur du portail. L'espace consommé est déduit du quota du compte Google concerné. Le quota gratuit de base est généralement de **15 Go partagés entre Google Drive, Gmail et Google Photos**, sous réserve de l'espace déjà utilisé et des conditions du compte Google.

## Limites honnêtes

- Le scope `drive.file` limite l'accès aux fichiers créés par l'application ou explicitement ouverts avec elle ; l'application ne peut pas parcourir librement tous les fichiers personnels du Drive.
- Les dossiers de l'Explorateur sont des dossiers logiques Firestore ; le stockage des binaires est centralisé dans le dossier racine Drive `Jacopo OS Portal`, avec un parent logique Firestore.
- Les transferts affichent une progression et peuvent être annulés pendant l’envoi. Les fichiers volumineux utilisent l’endpoint resumable Drive, mais sont envoyés en une requête PUT unique : la reprise automatique par morceaux après interruption n’est pas encore implémentée.
- La suppression et la restauration appellent Drive puis Firestore de manière séquentielle. Ce n'est pas une transaction distribuée : une panne réseau entre les deux services peut laisser une opération à réconcilier.
- L'identité Drive est comparée à l'e-mail Firebase lorsque l'API Drive `about.get` expose l'adresse. Si Google ne fournit pas cette information au scope accordé, l'application ne peut pas certifier automatiquement que les deux adresses correspondent ; choisissez le même compte dans la fenêtre Google.
- Les jetons d'accès sont gardés en mémoire et ne sont jamais écrits dans Firestore. Le renouvellement silencieux dépend des autorisations et de la session Google du navigateur ; une reconnexion manuelle peut être nécessaire.
- Une application statique ne peut pas garder un secret OAuth confidentiel. Le Client ID est public par conception ; la sécurité repose sur les origines autorisées, les scopes, l'identité Firebase et les règles Firestore.
- Le quota Drive peut être indisponible si l'API ne renvoie pas les informations de stockage au scope accordé.
- Les anciennes pièces jointes V2 stockées dans Firebase Storage ne sont pas migrées automatiquement. Elles ne seront plus affichées via les chemins Storage historiques.

## Contact et confidentialité

Politique publiée : https://rankokx.github.io/Jacopo-OS-Portal/privacy.html  
Contact : gabrielpezzoli03@gmail.com
