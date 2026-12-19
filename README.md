# Jacopo OS Portal V6

Jacopo OS Portal V6 est un bureau web statique (HTML, CSS, JavaScript) conçu pour GitHub Pages. Il conserve le socle V5 : Firebase Authentication Google, Firestore isolé par UID, Google Drive personnel avec le scope OAuth `drive.file`, Liquid Glass, Genie, Dock, sons, fonds d’écran, Portefeuille et applications V5.

## Choix de Gabriel

Le **Pack Jacopo OS est la première fiche mise en avant du Shop**. Son installation ajoute Jacopo Texte, Jacopo Tableur, Jacopo Présentation et Jacopo PDF au catalogue installé de l’utilisateur. Chaque application peut aussi être installée séparément.

## Nouveautés V6 et compléments d’interface

### Identité visuelle des applications
- Chaque application système V5/V6 et chaque application du Pack possède un logo SVG Jacopo OS original, sans logo Apple/Microsoft ni emoji.
- Les logos sont utilisés dans le Dock, Launchpad, Spotlight, le Shop et les barres de titre des fenêtres.

### Fonctions de bureau ajoutées
- Coins actifs configurables : Mission Control, notifications, Launchpad et widgets.
- Stage Manager web : aperçu des fenêtres et groupes de fenêtres mémorisés dans les préférences.
- Bureaux virtuels internes à Jacopo OS, jusqu’à six, avec raccourcis `Ctrl/⌘ + Alt + 1…6`.
- Piles de fichiers regroupées par type sur le bureau.
- Panneau de widgets : date/heure, session, notes récentes et état Drive.
- Centre de notifications avec historique de session et commande Ne pas déranger.
- Historique du presse-papiers local à l’onglet, lecture système uniquement après clic utilisateur.
- Capture du bureau en PNG via html2canvas chargé à la demande.
- Spotlight : définitions locales courantes et conversions d’unités (longueur, masse, température et volume).
- Finder : sélection multiple avec Ctrl/Cmd-clic, renommage par lot, étiquettes et recherche avancée dans les fichiers.
- Partage via la feuille de partage native du navigateur lorsque disponible.
- Les applications Terminal simulées ne sont pas proposées dans le Dock par défaut ; le catalogue ne présente que les applications maintenues.

Les fonctions de bureau avancées sont des options web : elles ne contrôlent pas les bureaux, le presse-papiers, les notifications ou le compositeur de fenêtres du système hôte.

### Raccourcis ajoutés
- `Ctrl/⌘ + Shift + V` : historique du presse-papiers.
- `Ctrl/⌘ + Shift + S` : capture PNG du bureau et de la barre de menus.
- `Ctrl/⌘ + Shift + M` : Stage Manager.
- `Ctrl/⌘ + Alt + 1…6` : basculer de bureau virtuel.
- `Ctrl/⌘ + Shift + W` : widgets.


### Réglages
- 24 sections : Compte Google, Réseau, Bluetooth, Notifications, Sons, Concentration, Temps d’écran, Général, Apparence, Accessibilité, Fond d’écran, Économiseur d’écran, Bureau et Dock, Écrans, Clavier, Souris et trackpad, Langue et région, Date et heure, Confidentialité et sécurité, Stockage, Sauvegarde et export, Mises à jour, À propos et Bureau avancé.
- Recherche des sections, préférences par utilisateur, thèmes, accent, Liquid Glass, transparence, contraste, texte, Dock, sons/volume, économiseur d’écran, notifications, raccourcis et associations de fichiers.
- Les limites matérielles du navigateur sont expliquées : pas de commande réelle du Wi-Fi, du Bluetooth système ni de la luminosité de l’écran.

### Shop
- Catalogue officiel défini dans `V6_CATALOG` dans `app.js`, avec une fiche Pack en première position, puis les quatre applications. Les notes et nombres d'installations sont masqués plutôt que simulés.
- Recherche, catégories, détails, installation, progression visuelle, ouverture et désinstallation.
- `installedApps` est enregistré sur le document `users/{uid}` de Firestore. Les fichiers personnels restent conservés lors d’une désinstallation.
- Seules les applications codées dans le catalogue peuvent être installées ; aucun code utilisateur arbitraire n’est exécuté.
- Les applications installées sont proposées dans Launchpad, Spotlight et le Dock.

### Pack Jacopo OS

**Jacopo Texte**
- Ouvre `.docx`, `.txt` et `.md` depuis Drive ou l’ordinateur.
- Édition riche : titres, gras, italique, souligné, alignements, listes, tableaux, liens et images.
- Recherche/remplacement, compteur de mots, export DOCX et impression PDF.
- Enregistrement automatique dans le Drive personnel lorsque la connexion Drive est active.

**Jacopo Tableur**
- Ouvre `.xlsx` et `.csv`, édite une grille de cellules et exporte `.xlsx`, `.csv` et PDF imprimable.
- Formules prises en charge : `SOMME`/`SUM`, `MOYENNE`/`AVERAGE`, `MIN`, `MAX`, `SI` sur une comparaison simple, références A1 et calculs arithmétiques simples.
- Tri, filtre, copie du tableau, graphique simple et enregistrement automatique Drive.
- La V6 édite une feuille active à la fois ; elle ne prétend pas gérer toute la complexité d’Excel.

**Jacopo Présentation**
- Crée des diapositives avec titres, textes, ordre modifiable, image par URL ou depuis Photos/Drive et forme rectangulaire.
- Présentation plein écran, export PPTX et enregistrement automatique Drive.
- L’import et l’édition de présentations PPTX existantes ne sont pas encore pris en charge.

**Jacopo PDF**
- Ouvre des PDF depuis l’ordinateur ou Drive, navigation par page, zoom et recherche textuelle.
- Annotations texte, surlignage et signature tapée.
- Export d’une copie PDF annotée dans le navigateur.
- La signature dessinée et la synchronisation automatique des annotations ne sont pas disponibles.

### Associations et échanges
- Double-clic Finder/bureau sur `.docx`, `.txt`, `.md`, `.xlsx`, `.csv`, `.pptx` et `.pdf` ouvre l’application associée.
- Menu contextuel « Ouvrir avec… ».
- Dépôt d’un fichier existant sur l’application du Dock.
- Dépôt d’un fichier local sur une application du Pack : import Drive puis ouverture, si l’application est installée.
- Si l’application requise n’est pas installée, le Shop propose son installation.
- Copier un tableau depuis Tableur permet de le coller comme texte tabulé dans Texte. Les images du Drive peuvent être insérées dans Texte.

## Architecture et données

- Aucun build ni serveur applicatif requis : publier les fichiers à la racine GitHub Pages.
- Firebase Authentication Google.
- Firestore :
  - `users/{uid}` : `installedApps`.
  - `users/{uid}/items` : fichiers, notes et métadonnées.
  - `users/{uid}/settings/preferences` : préférences.
  - `users/{uid}/bookmarks` : favoris.
  - `users/{uid}/appData` : données des applications V5.
- Google Drive API v3 : fichiers dans le dossier personnel `Jacopo OS Portal`, autorisation `drive.file`.
- `firebase-config.js` et `google-drive-config.js` sont conservés byte-for-byte depuis l’archive V5 jointe. Ne remplacez pas une configuration de production plus récente par une ancienne copie.
- `firestore.rules` autorise uniquement l’utilisateur authentifié à accéder à son chemin `users/{uid}`.
- Firebase Storage n’est pas utilisé ; `storage.rules` refuse les accès.

## Catalogue : ajouter une application plus tard

Dans `app.js` :
1. Ajouter une entrée de catalogue dans `V6_CATALOG` avec `id`, `name`, `description`, `category`, `version`, `size`, `permissions` et `color`.
2. Ajouter son identifiant à `APP_NAMES` et `WINDOW_TITLES`.
3. Définir son logo original dans `V6_LOGO_COLORS` et `V6_LOGO_SHAPES` (SVG Jacopo OS).
4. Ajouter son rendu dans `renderApp`/`v6RenderApp` et sa logique d’installation si elle nécessite des données spécifiques.
5. Pour une application installable, l’ajouter à la liste blanche `V6_PACK_APPS` et à la persistance `v6Install` uniquement après revue de sécurité.
6. Ne jamais charger du code arbitraire depuis le catalogue ou Firestore.

## Bibliothèques tierces — chargement paresseux

Les bibliothèques ne sont chargées que lorsqu’une fonction du Pack en a besoin. Elles ne sont pas nécessaires au démarrage du bureau. Si un CDN est indisponible, l’OS continue de démarrer et l’application concernée affiche une erreur réessayable.

| Bibliothèque | Usage | Licence du projet |
|---|---|---|
| SheetJS Community Edition 0.18.5 | Lecture/écriture XLSX et CSV | Apache-2.0 |
| Mammoth 1.8.0 | Lecture DOCX vers HTML | BSD-2-Clause |
| docx 8.5.0 | Création DOCX | MIT |
| PptxGenJS 3.12.0 | Création PPTX | MIT |
| PDF.js 4.10.38 | Lecture et rendu PDF | Apache-2.0 |
| pdf-lib 1.17.1 | Ajout d’annotations et export PDF | MIT |

Les notices et liens officiels figurent dans `THIRD_PARTY_NOTICES.md`. Les CDN sont des dépendances réseau tierces ; leur disponibilité, leurs conditions d’accès et leur politique de confidentialité ne sont pas contrôlées par Jacopo OS.

## Publication GitHub Pages

1. Décompresser l’archive V6 à la racine du dépôt.
2. Conserver les configurations Firebase et Google Drive de production si elles sont plus récentes ; les copies livrées sont celles de la V5 jointe.
3. Vérifier les références `?v=6.0` dans `index.html` et les imports de `app.js`.
4. Publier `firestore.rules` dans Firebase Console avant le test multi-utilisateur.
5. Vérifier dans Firebase Authentication que le domaine GitHub Pages est autorisé.
6. Vérifier le Client ID OAuth Web et les origines JavaScript autorisées dans Google Cloud Console.
7. Publier sur GitHub Pages depuis la racine, puis effectuer un rechargement forcé.
8. Connecter Google Drive dans Réglages > Compte Google avant de tester les sauvegardes.

## Tests prioritaires

Voir `assets/checklist.md`. Les tests réels OAuth, Firestore multi-comptes, Drive et génération des formats Office doivent être exécutés sur le domaine de production et avec les comptes de test autorisés.

## Limites honnêtes

- Le portail n’est pas une copie complète de macOS ni de Microsoft Office.
- Le navigateur ne peut pas piloter le Wi-Fi, le Bluetooth système, la luminosité ou les réglages matériels de souris/trackpad.
- Les libellés anglais couvrent les principaux noms d’applications ; toutes les vues et tous les textes ne sont pas traduits.
- Le Temps d’écran mesure uniquement la session locale de l’onglet, pas l’usage de l’appareil.
- Le stockage Firestore n’expose pas ici de quota utilisateur exact ; aucune estimation fictive n’est affichée.
- Jacopo Texte conserve les styles de base lors de l’export DOCX, mais les images insérées ne sont pas encore incorporées dans le DOCX et la fidélité des mises en page complexes n’est pas garantie.
- Jacopo Tableur ne gère qu’une feuille active ; le moteur de formules est volontairement limité et ne remplace pas le moteur de calcul d’Excel. Les styles avancés ne sont pas tous exportés.
- Jacopo Présentation crée des PPTX ; il ne sait pas encore ouvrir/éditer un PPTX existant. Les images sont ajoutées par URL et dépendent des restrictions CORS.
- Jacopo PDF prend en charge les annotations textuelles, surlignages et signatures tapées ; pas de signature dessinée ni de synchronisation automatique des annotations.
- L’enregistrement Office nécessite une connexion Google Drive active. Les exports locaux restent disponibles lorsque le format peut être généré côté navigateur.
- Les imports et exports Office dépendent des bibliothèques CDN. Une panne CDN n’empêche pas le démarrage de l’OS, mais peut bloquer la fonction correspondante.
- L’historique de versions automatique n’est pas fourni. Les commandes Copier créent un nouveau fichier Drive ; renommer et exporter sont pris en charge.
- Firestore et Drive ne forment pas une transaction distribuée ; après une coupure réseau, vérifier le fichier dans Drive.
- Les animations Genie et Liquid Glass sont des approximations web et varient selon le navigateur et le GPU.
- Les bureaux virtuels et groupes Stage Manager sont internes à l’onglet Jacopo OS ; ils ne changent pas les espaces de travail du système.
- Les coins actifs ne s’activent que lorsque le pointeur entre dans les angles de la fenêtre du portail ; ils ne capturent pas les mouvements hors navigateur.
- Le presse-papiers conserve uniquement le texte copié dans le portail pendant la session. La lecture du presse-papiers système exige une action et une autorisation du navigateur.
- La capture PNG repose sur html2canvas : les contenus externes protégés par CORS, les vidéos et certaines zones iframe peuvent être absents de l’image.
- Le dictionnaire Spotlight est un petit dictionnaire local, pas un dictionnaire linguistique exhaustif. Les conversions sont calculées localement et ne comprennent pas les taux de change actualisés.
- Le partage utilise Web Share lorsque le navigateur le prend en charge ; sinon le portail propose une solution de repli limitée.

## Confidentialité et sécurité

Consulter `privacy.html`. Les jetons OAuth Drive restent en mémoire. Aucun paiement, aucune clé secrète côté client, aucun Firebase Storage, aucune exécution de code fourni par un utilisateur. Les applications installées sont une liste d’identifiants de catalogue officiel, pas des scripts.

## Fichiers livrés

Voir la liste complète de l’archive dans le message de livraison. L’archive inclut les sources, règles Firebase, politique de confidentialité, crédits des fonds d’écran, notices de bibliothèques, et tous les assets V5.

Jacopo OS Portal V6.0 · version statique sans build.
