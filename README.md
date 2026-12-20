# Jacopo OS Portal — V24 Golden Gate

**Version livrée :** 24.0.0  
**Langue :** français  
**Hébergement visé :** GitHub Pages (site statique HTTPS)  
**Dépôt :** `RANKOKX/Jacopo-OS-Portal`  
**URL :** <https://rankokx.github.io/Jacopo-OS-Portal/>

Jacopo OS Portal est un bureau web personnel inspiré de macOS. Il fonctionne dans un navigateur et reste soumis à ses API, permissions, quotas, codecs et limites de sécurité ; il ne remplace pas macOS.


## Nouveautés V24

La V24 ajoute une couche de productivité commune aux applications déjà présentes, sans remplacer leurs données, leurs moteurs historiques ni leurs formats.

### Centre de commandes contextuel

- Ouvrez-le avec **⌘ K** sur Mac ou **Ctrl K** sur Windows/Linux, ou avec le nouveau bouton de commande dans la barre de titre de chaque fenêtre.
- Il indexe les commandes réellement présentes dans l’application ouverte : boutons actifs, actions d’export, outils de création, navigation et commandes de fenêtre. Une commande déclenche le bouton existant ; aucune fonction fictive n’est annoncée.
- Recherche multi-termes tolérante aux accents, navigation au clavier avec les flèches et validation avec Entrée. Échap ferme la palette.
- La fiche « À propos » de chaque application résume ses capacités et ses limites vérifiées.

### Raccourcis et actions transversales

| Raccourci | Action |
|---|---|
| `⌘/Ctrl K` | Ouvrir le centre de commandes |
| `⌘/Ctrl S` | Enregistrer, si l’application expose un vrai bouton d’enregistrement |
| `⇧⌘/Ctrl E` | Lancer l’export disponible |
| `⌘/Ctrl Z` | Annuler, si un outil le propose |
| `⇧⌘/Ctrl Z` ou `Ctrl Y` | Rétablir, si un outil le propose |
| `⌘/Ctrl P` | Imprimer ou générer l’aperçu PDF si disponible |
| `F5` ou `⇧⌘/Ctrl Entrée` | Présenter, uniquement si l’application propose ce mode |
| `Espace` dans Musique | Lecture / pause, hors champ de saisie |

Les raccourcis d’action ne sont interceptés que lorsqu’un contrôle correspondant existe dans la fenêtre active. Les commandes d’enregistrement, export, annulation et présentation restent donc dépendantes des possibilités de l’application.

### Notes et Photos

- **Notes** : trois actions locales ajoutées à l’éditeur ouvert — export Markdown `.md`, export texte `.txt` et copie dans le presse-papiers. La synchronisation du contenu demeure celle de la V23 via l’espace utilisateur ; les exports locaux ne changent pas les originaux.
- **Photos** : diaporama plein écran des images déjà chargées dans la photothèque, avec précédent/suivant, lecture automatique, compteur et fermeture par Échap. Les sources photo restent celles de l’espace Drive courant.
- Les autres logiciels conservent leurs actions natives, désormais accessibles depuis le centre de commandes : Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo, Traducteur, Finder, Navigateur, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages.

### Panorama des 21 applications

Cette table décrit les fonctions présentes dans la base V23 conservée et les ajouts V24 explicitement identifiés. Elle ne prétend pas ajouter des fonctions métier qui ne figurent pas dans le code livré.

| Application | Fonctions disponibles et sorties réelles | Limite principale |
|---|---|---|
| Tableur | Classeur multi-feuilles, formules Jacopo, tri, filtres, styles, validations, règles conditionnelles, graphiques et exports XLSX/CSV. | Sous-ensemble de fonctions et références Excel ; pas de parité complète. |
| Présentation | Diapositives, notes, visuels, transitions, mode présentation et exports PPTX/PDF. | Certaines mises en page et animations PowerPoint avancées ne sont pas reproduites. |
| Texte | Éditeur de documents formatés, avec exports bureautiques DOCX/PDF selon les bibliothèques chargées. | La fidélité de mise en page DOCX dépend des fonctions prises en charge. |
| PDF | Lecture PDF, annotations et export d’une copie PDF. | Pas de signatures certifiées ni de prise en charge complète des formulaires avancés. |
| Studio Photo | Retouche raster, ajustements, texte, formes, historique, export PNG/JPEG. | Pas de flux RAW ou d’édition non destructive complète. |
| Dessin | Toile raster, pinceau, gomme, formes, texte, annulation et export PNG. | Pas de calques vectoriels ni de format natif vectoriel. |
| Vidéo | Timeline web, pistes, médias, réglages, sous-titres et export selon les codecs du navigateur. | Formats, codecs et performances dépendent de l’appareil et du navigateur. |
| Traducteur | Traduction en ligne via MyMemory. | Le texte est transmis à un service externe ; éviter les contenus sensibles. |
| Finder | Import, dossiers, recherche, tri, favoris et accès au Drive personnel. | Opérations soumises aux permissions du navigateur et de Drive. |
| Navigateur | Onglets, historique et favoris dans une vue intégrée. | Certains sites interdisent l’intégration et doivent s’ouvrir à l’extérieur. |
| Notes | Notes synchronisées dans l’espace utilisateur ; export Markdown/TXT et copie locale ajoutés en V24. | Les exports sont des copies locales ; la synchronisation cloud dépend de Firebase. |
| Photos | Photothèque de l’utilisateur, aperçu et diaporama V24 des images déjà chargées. | Le diaporama ne récupère pas des images non chargées dans la session. |
| Musique | Lecture de fichiers audio importés, file de lecture, aléatoire, répétition et volume. | Formats pris en charge selon le navigateur ; aucun service de streaming inclus. |
| Calendrier | Calendrier personnel et export des événements au format ICS. | Pas de synchronisation automatique avec des calendriers tiers annoncée. |
| Rappels | Listes de tâches personnelles, suivi d’état et export CSV. | Pas de notification système garantie quand le site est fermé. |
| Météo | Données et prévisions par un service public externe. | Dépend du réseau, du service et de la localisation fournie. |
| Horloge | Heure locale, chronomètre et minuteur dans le navigateur. | Les minuteurs dépendent du fonctionnement de l’onglet et de l’appareil. |
| Calculatrice | Calculatrice et fonctions mathématiques exécutées localement. | Pas un environnement de calcul symbolique complet. |
| Portefeuille | Cartes et passes informatifs personnels. | Aucun paiement, compte bancaire ou portefeuille financier sécurisé. |
| Shop | Catalogue, installation et désinstallation d’applications par utilisateur. | Aucun achat ou contenu payant. |
| Réglages | Préférences, apparence, accessibilité, confidentialité et état de synchronisation. | Les options cloud nécessitent les services réels correctement configurés. |


### Interface, accessibilité et cache

- Les nouveaux panneaux et fiches utilisent des surfaces opaques en clair et en sombre ; les effets translucides restent limités aux contrôles et au voile de dialogue.
- États de focus visibles, libellés accessibles, commandes utilisables au clavier, adaptation mobile et styles de repli pour le mode de contraste forcé.
- Version applicative `24.0.0`, ressources actives `v=24.0` et cache PWA `jacopo-os-v24-shell`.
- Aucun nouveau CDN, paquet externe, droit OAuth, API cloud, paiement ou dépendance supplémentaire. Le module V24 est séparé du module de démarrage principal : son indisponibilité ne bloque pas le chargement du noyau V23.

### Portée et limites honnêtes

La V24 améliore l’accès aux commandes sur les 21 applications et ajoute les fonctions transversales décrites ci-dessus. Elle **ne transforme pas** ces outils en clones complets d’Excel, PowerPoint, Word, Acrobat, Photoshop ou Premiere. Les limites des moteurs de formule, de la fidélité des formats, des codecs vidéo, des fonctions PDF avancées et des services externes restent celles des versions antérieures et sont précisées dans les fiches d’application. Le centre de commandes ne montre que les contrôles réellement présents dans la vue courante ; une commande non rendue ou désactivée n’est pas proposée.

Aucun nettoyage de stockage, optimisation cloud, scan antivirus ou réparation système fictifs n’est ajouté. Les données cloud, comptes, règles et fichiers ne sont pas supprimés ni migrés.

## Fichiers V24 ajoutés et modifiés

**Ajoutés :**
```text
V24_CHECKLIST.md
V24_FILE_MANIFEST.txt
assets/v24-golden-gate.css
assets/v24-workspace.js
tests/v24-workspace.test.mjs
```

**Modifiés :** `README.md`, `app.js`, `assets/v23-workspace.js`, `hig-review.md`, `index.html`, `manifest.webmanifest` et `service-worker.js`.

**Conservés sans modification :** `firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules`, `privacy.html`, les fonds et crédits, les icônes existantes, les modules historiques, les applications, le Shop, le Pack, les widgets et les données de compte. Les configurations Firebase et Google Drive ne sont pas remplacées ; le code continue d’utiliser le scope OAuth `drive.file` et les chemins Firestore sous `users/{uid}`. Le Dock reste verrouillé en bas de l’écran.

Le manifeste `V24_FILE_MANIFEST.txt` donne le chemin, la taille et le SHA-256 de chaque fichier livré, sauf son propre hash pour éviter une référence circulaire. `V24_CHECKLIST.md` décrit les contrôles réalisés et les essais manuels restant à faire.

## Publication GitHub Pages V24

1. Décompresser l’archive à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier supplémentaire.
2. Conserver vos fichiers `firebase-config.js` et `google-drive-config.js` actuels, ainsi que les règles Firestore/Storage.
3. Vérifier les domaines autorisés Firebase Authentication et les paramètres OAuth Google ; publier en HTTPS.
4. Activer GitHub Pages sur la branche et le dossier configurés.
5. Publier, puis recharger le site. Le Service Worker V24 utilise `jacopo-os-v24-shell` et les ressources actives sont demandées avec `v=24.0`.

---

## Nouveautés V23

La V23 prolonge le moteur sécurisé du Tableur avec huit fonctions de corrélation et de régression linéaire. Elles sont intégrées à l’évaluation des formules, aux cellules calculées, au guide de formules et à la conversion des noms français vers les fonctions Excel lors de la construction XLSX. Les applications historiques, les données et les configurations de l’utilisateur sont conservées.

### Tableur : huit fonctions de corrélation et de régression

| Fonction Jacopo | Équivalent Excel | Syntaxe | Rôle |
|---|---|---|---|
| `CORREL` | `CORREL` | `=CORREL(y_connus;x_connus)` | Coefficient de corrélation linéaire de Pearson |
| `PEARSON` | `PEARSON` | `=PEARSON(y_connus;x_connus)` | Alias de corrélation de Pearson |
| `PENTE` | `SLOPE` | `=PENTE(y_connus;x_connus)` | Pente de la droite de régression |
| `ORDONNEE.ORIGINE` | `INTERCEPT` | `=ORDONNEE.ORIGINE(y_connus;x_connus)` | Ordonnée à l’origine de la droite |
| `RSQ` | `RSQ` | `=RSQ(y_connus;x_connus)` | Coefficient de détermination r² |
| `COVARIANCE.P` | `COVARIANCE.P` | `=COVARIANCE.P(y_connus;x_connus)` | Covariance de population |
| `COVARIANCE.S` | `COVARIANCE.S` | `=COVARIANCE.S(y_connus;x_connus)` | Covariance d’échantillon |
| `PREVISION.LINEAIRE` | `FORECAST.LINEAR` | `=PREVISION.LINEAIRE(x;y_connus;x_connus)` | Prévision y à partir de la droite de régression |

Exemples (x en A1:A5 et y en B1:B5) :
```excel
=CORREL(A1:A5;B1:B5)
=PEARSON(A1:A5;B1:B5)
=PENTE(B1:B5;A1:A5)
=ORDONNEE.ORIGINE(B1:B5;A1:A5)
=RSQ(B1:B5;A1:A5)
=COVARIANCE.P(A1:A5;B1:B5)
=COVARIANCE.S(A1:A5;B1:B5)
=PREVISION.LINEAIRE(6;B1:B5;A1:A5)
```

- Les deux séries doivent avoir le même nombre de cellules ; sinon le résultat est `#N/A`.
- Les calculs appairent les éléments aux mêmes positions. Une paire est ignorée si l'une de ses deux cellules est vide ou textuelle ; les erreurs présentes dans les cellules sont propagées.
- `CORREL`/`PEARSON` et `RSQ` exigent au moins deux paires numériques et une variation dans les deux séries. `PENTE`, `ORDONNEE.ORIGINE` et `PREVISION.LINEAIRE` exigent une variation de x.
- `COVARIANCE.P` divise par n ; `COVARIANCE.S` divise par n−1 et exige au moins deux paires.
- Les plages rectangulaires sont bornées à 250 000 cellules et aux limites du classeur (10 000 lignes × 200 colonnes). Les fonctions attendent des références/plages ou des valeurs calculables par le parseur Jacopo.
- Le moteur est un sous-ensemble Jacopo compatible avec les fonctions Excel citées, pas un moteur Excel complet. Les références non contiguës, noms de plage, références inter-feuilles et matrices dynamiques ne sont pas ajoutés.

### Guide de formules et exports

Le bouton **Guide formules** conserve les catalogues V13–V22 et ajoute les huit fonctions de Régression avec syntaxe, description, équivalent Excel et exemple insérable. Les alias français sont convertis pendant la construction XLSX : `PENTE` → `SLOPE`, `ORDONNEE.ORIGINE` → `INTERCEPT` et `PREVISION.LINEAIRE` → `FORECAST.LINEAR`. `PEARSON`, `CORREL`, `RSQ` et les deux fonctions `COVARIANCE` gardent leur nom Excel. Les textes littéraux entre guillemets ne sont pas modifiés.

### Interface, accessibilité et cache

- La catégorie Régression dispose d’un repère visuel dans le guide ; les cellules et les surfaces de travail restent opaques, tandis que les contrôles conservent le style Golden Gate.
- Version applicative `23.0.0`, ressources actives `v=23.0` et cache PWA `jacopo-os-v23-shell`.
- Aucun paquet, CDN, police, service cloud, droit OAuth, API externe ou service payant supplémentaire n’est ajouté. Les calculs V23 utilisent JavaScript natif.
- Les 21 applications, le Dock fixe en bas, Firebase Auth, Firestore `users/{uid}`, Google Drive `drive.file`, le Pack, le Shop, les widgets, les fonds/crédits et la politique de confidentialité sont conservés.

### Portée exacte

La V23 ajoute des fonctions au moteur du Tableur et au guide de formules. Les autres applications héritent de leurs capacités V22 et antérieures ; cette version ne réécrit pas les moteurs de Présentation, Texte, PDF, Photo, Dessin, Vidéo ou des autres logiciels.

## Fichiers V23 ajoutés et modifiés

**Ajoutés :**
```text
V23_CHECKLIST.md
V23_FILE_MANIFEST.txt
assets/v23-golden-gate.css
assets/v23-workspace.js
tests/v23-workspace.test.mjs
```

**Modifiés :** `README.md`, `THIRD_PARTY_NOTICES.md`, `app.js`, `hig-review.md`, `index.html`, `manifest.webmanifest`, `privacy.html` et `service-worker.js`.

La livraison complète contient **108 fichiers** : 95 fichiers V22 inchangés, 8 fichiers V22 modifiés et 5 nouveaux fichiers. Aucun fichier V22 n’est supprimé. Les configurations Firebase/Google Drive et les règles Firestore/Storage ne sont pas écrasées.

Le manifeste `V23_FILE_MANIFEST.txt` contient les chemins, tailles et SHA-256 des 107 autres fichiers ; son propre hash est volontairement omis pour éviter une référence circulaire. `V23_CHECKLIST.md` détaille les contrôles réellement effectués et les validations manuelles restantes.

### Contrôles automatisés de livraison

- Tests Node : **173/173 réussis** (151 tests historiques V13 à V22 + 22 tests V23), aucun test ignoré.
- Les 29 fichiers JavaScript/MJS passent `node --check` ; les 16 feuilles CSS sont analysées sans erreur.
- Les 81 URL du shell PWA sont présentes et répondent HTTP 200 sur un serveur statique local.
- Chaque fichier JavaScript/MJS passe `node --check`.
- Les feuilles CSS sont analysées avec tinycss2 ; le HTML, les identifiants, les références locales, les imports et les manifestes JSON sont contrôlés.
- Les ressources déclarées dans le shell Service Worker, y compris les URL historiques nécessaires aux imports ES transitifs, sont testées sur un serveur statique local.
- Les quatre fichiers Firebase/Drive et règles sont comparés octet par octet à la base V22.
- Le rendu interactif complet, OAuth/Firebase/Drive et les essais Excel/LibreOffice ne sont pas certifiés par ces tests locaux ; voir `V23_CHECKLIST.md`.

## Publication GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier supplémentaire.
2. Conserver les exemplaires existants `firebase-config.js` et `google-drive-config.js`, ainsi que les règles Firestore/Storage.
3. Vérifier les domaines autorisés Firebase Authentication et les paramètres OAuth Google ; publier en HTTPS.
4. Activer GitHub Pages sur la branche et le dossier configurés.
5. Publier, puis recharger le site. Le Service Worker V23 utilise `jacopo-os-v23-shell` et les ressources actives sont demandées avec `v=23.0`.

## Historique des nouveautés antérieures

## Nouveautés V20

La V20 prolonge le moteur sécurisé du Tableur sans remplacer les formats ni les applications existants. Elle ajoute 23 fonctions, une aide contextuelle avec recherche et insertion d’exemples, et actualise la version/PWA.

### Tableur : 23 fonctions supplémentaires

| Catégorie | Fonctions françaises | Équivalent Excel |
|---|---|---|
| Texte | `NOMPROPRE`, `EXACT`, `REMPLACER`, `REPETER`, `EPURAGE`, `CAR`, `CODE` | `PROPER`, `EXACT`, `REPLACE`, `REPT`, `CLEAN`, `CHAR`, `CODE` |
| Maths | `SIGNE`, `TRONQUE`, `FACT`, `COMBIN`, `PGCD`, `PPCM`, `LOG10` | `SIGN`, `TRUNC`, `FACT`, `COMBIN`, `GCD`, `LCM`, `LOG10` |
| Trigonométrie | `DEGRES`, `RADIANS`, `SIN`, `COS`, `TAN`, `ASIN`, `ACOS`, `ATAN`, `ATAN2` | Fonctions Excel correspondantes |

Exemples :
```excel
=NOMPROPRE("jacopo os portal")
=REMPLACER("ABCD";2;2;"xy")
=COMBIN(5;2)
=PGCD(24;18)
=PPCM(4;6;8)
=DEGRES(ATAN2(1;1))
=SIN(RADIANS(30))
```

- Les arguments du Tableur en français sont séparés par des points-virgules ; dans les constantes de formule, le séparateur décimal accepté est le point (ex. `12.987`).
- Les fonctions trigonométriques utilisent des radians ; `DEGRES` et `RADIANS` assurent la conversion.
- Les calculs sont bornés et les erreurs d’arguments renvoient des erreurs de formule, plutôt que d’exécuter du code.
- Les formules V13 à V19 restent disponibles. Les alias V20 sont convertis en noms anglais lors de la construction XLSX.
- La factorielle est limitée à 170 ; les textes produits sont limités à 32 767 caractères ; PGCD/PPCM utilisent des entiers sûrs ; TRONQUE est limité à ±12 décimales.
- Les nouvelles fonctions peuvent être imbriquées entre elles et lire des cellules simples ou calculées. Les formules mixtes où une fonction V20 est imbriquée dans une expression legacy V13–V19 ne sont pas garanties.
- Pas de macros, de matrice dynamique, de noms de plage ni de parité complète avec la grammaire Excel.

### Guide de formules

Le bouton **Guide formules** dans le ruban du Tableur affiche un dialogue accessible avec recherche, description, syntaxe et exemple. **Insérer** remplace le contenu de la cellule sélectionnée par l’exemple et marque le classeur comme modifié. Les exemples sont de vraies formules évaluées par le moteur V20.

### Interface, accessibilité et cache

- Le guide utilise une surface de travail opaque ; seul l’arrière-plan de fenêtre utilise un effet de verre discret.
- Recherche des fonctions sans dépendance distante ; focus visible, retour au bouton appelant, fermeture par Échap, thème clair/sombre et prise en compte du contraste forcé.
- Version applicative `20.0.0`, ressources actives `v=20.0` et cache PWA `jacopo-os-v20-shell`.
- Aucun nouveau CDN, paquet externe, police, service cloud ou droit OAuth n’est ajouté.

### Portée exacte

La V20 apporte un vrai ajout au moteur du Tableur et un guide associé. Les 21 applications, le Pack, les widgets, le Dock fixe en bas, Firebase Auth, Firestore `users/{uid}`, le stockage Drive `drive.file`, les fonds et leurs crédits, les règles et la politique de confidentialité sont conservés. Les autres applications héritent de leurs capacités V19 et antérieures ; cette version ne réécrit pas les moteurs de Présentation, PDF, Photo, Dessin, Vidéo ou des autres logiciels.

## Fichiers V20 ajoutés et modifiés

**Ajoutés :**
```text
V20_CHECKLIST.md
V20_FILE_MANIFEST.txt
assets/v20-golden-gate.css
assets/v20-workspace.js
tests/v20-workspace.test.mjs
```

**Modifiés :** `README.md`, `THIRD_PARTY_NOTICES.md`, `app.js`, `hig-review.md`, `index.html`, `manifest.webmanifest`, `privacy.html` et `service-worker.js`. Les fichiers de configuration Firebase/Drive et les règles Firestore/Storage ne sont pas modifiés. Les autres fichiers de la V19 sont conservés.

Le manifeste `V20_FILE_MANIFEST.txt` contient la liste exacte des fichiers, leurs tailles et les SHA-256. L’empreinte du manifeste est omise dans ce même fichier afin d’éviter une référence circulaire.

---

## Historique des versions précédentes

## Nouveautés V19

La V19 ajoute deux améliorations fonctionnelles autonomes, en conservant les applications et leurs moteurs historiques.

### Tableur : fonctions de recherche de type Excel

- `RECHERCHEV` / `VLOOKUP` : recherche dans la première colonne d’une plage et renvoie la colonne indiquée.
- `RECHERCHEH` / `HLOOKUP` : recherche dans la première ligne et renvoie la ligne indiquée.
- `INDEX` : renvoie une cellule à partir de sa position dans une plage.
- `EQUIV` / `MATCH` : renvoie la position relative d’une valeur, en recherche exacte (`0`) ou approximative (`1` ou `-1`).
- Les appels imbriqués courants, notamment `INDEX(...;EQUIV(...;...;0))`, sont pris en charge. À l’export XLSX, les noms français sont convertis en `VLOOKUP`, `HLOOKUP`, `MATCH`, `TRUE` et `FALSE` comme attendu dans les fichiers Excel.
- Les formules historiques continuent d’être évaluées par le moteur sécurisé V15. Aucun `eval`, `new Function` ou code arbitraire depuis une cellule n’est ajouté.
- Les plages de recherche sont bornées à 250 000 cellules par appel ; les adresses restent limitées à 10 000 lignes et 200 colonnes. En mode approximatif, la colonne/ligne de recherche doit être triée selon l’ordre attendu par Excel.
- `INDEX` renvoie une valeur scalaire ; les formes matricielles (ligne/colonne égale à zéro), `RECHERCHEX`, références inter-feuilles et plages nommées ne sont pas promises.

### Raccourcis réels dans les applications

Un bouton clavier apparaît dans la barre de menus. Il ouvre une aide contextuelle qui ne liste que les commandes réellement présentes dans la fenêtre active. Les raccourcis sont déclenchés en cliquant les contrôles historiques existants ; aucune action fictive n’est annoncée.

| Action disponible dans la fenêtre | macOS | Windows / Linux |
|---|---|---|
| Enregistrer | `⌘ S` | `Ctrl S` |
| Ouvrir | `⌘ O` | `Ctrl O` |
| Nouveau | `⌘ N` | `Ctrl N` |
| Imprimer / PDF | `⌘ P` | `Ctrl P` |
| Annuler (si un bouton existe) | `⌘ Z` | `Ctrl Z` |
| Rétablir (si un bouton existe) | `⇧ ⌘ Z` | `Ctrl Maj Z` ou `Ctrl Y` |
| Palette globale | `⌘ ⇧ K` | `Ctrl Maj K` |

Un raccourci d’application n’intercepte pas la combinaison si le bouton correspondant est absent, désactivé ou masqué. Dans les champs texte, les raccourcis natifs d’édition restent prioritaires pour annuler/rétablir.

### Interface, accessibilité et cache

- Aide clavier accessible depuis la barre de menus, avec focus initial, fermeture par Échap et retour du focus au bouton appelant.
- Contrôles de l’aide en matériau Liquid Glass ; le contenu et les documents restent opaques.
- Styles clair/sombre, focus visible, `forced-colors` et réduction des animations.
- Version applicative `19.0.0`, ressources actives `v=19.0` et cache `jacopo-os-v19-shell`.
- Aucune nouvelle bibliothèque externe, police, API, permission OAuth ou dépendance de calcul.

### Portée exacte

La V19 améliore réellement les calculs du Tableur pour les quatre fonctions de recherche et ajoute des raccourcis à plusieurs applications lorsque leurs commandes existent. Elle ne réécrit pas les 21 moteurs applicatifs ; les capacités historiques de Présentation, Texte, PDF, Photo, Dessin, Vidéo, Traducteur, Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages sont conservées sans prétendre à une équivalence totale avec les logiciels natifs.

## Nouveaux fichiers V19

```text
V19_CHECKLIST.md
V19_FILE_MANIFEST.txt
assets/v19-golden-gate.css
assets/v19-workspace.js
tests/v19-workspace.test.mjs
```

**Fichiers modifiés (12) :** `README.md`, `THIRD_PARTY_NOTICES.md`, `app.js`, `assets/v14-workspace.js`, `assets/v15-workspace.js`, `assets/v16-workspace.js`, `assets/v18-workspace.js`, `hig-review.md`, `index.html`, `manifest.webmanifest`, `privacy.html` et `service-worker.js`. Les modules historiques conservent leurs API ; leurs URL de modules sont ré-étiquetées `v=19.0` pour éviter de réutiliser des graphes de modules en cache. Aucun fichier de la V18 n'est supprimé.

La livraison comprend **88 fichiers** : 83 fichiers de la V18, 12 fichiers modifiés et 5 créations (les modifications ne changent pas le nombre de fichiers). Le manifeste `V19_FILE_MANIFEST.txt` donne le chemin exact, la taille et l'empreinte SHA-256 de chaque ressource ; seule l'empreinte du manifeste lui-même est omise pour éviter une référence circulaire.

## Nouveautés V18

### Tableur : pagination réelle de la grille

- La grille du Tableur affiche maintenant un viewport de **100 lignes × 26 colonnes** au maximum, avec navigation par pages séparées pour les lignes et les colonnes. Cela évite de créer les 2 millions de contrôles DOM d'une feuille de 10 000 × 200.
- Limites par feuille : **10 000 lignes et 200 colonnes** (A à GR). Les imports CSV/TSV utilisent le parseur borné existant ; les imports XLSX dépassant ces limites sont refusés explicitement au lieu de laisser des données importées hors de la zone visible.
- Les boutons de pagination indiquent la plage affichée, respectent les limites et sont utilisables au clavier. La navigation par cellule, le champ d'adresse (ex. `GR10000`) et les déplacements avec Entrée, Tab et flèches changent automatiquement de page lorsque nécessaire.
- Le filtrage conserve une pagination de résultats ; le tri repart de la première page. Les opérations d'import, d'export XLSX/CSV, d'impression et d'enregistrement continuent de porter sur le classeur complet, pas seulement sur la page affichée.
- Les pages sont limitées en taille pour préserver la fluidité. Les limites s'appliquent à chaque feuille ; les macros et la grammaire complète d'Excel ne sont pas prises en charge.

### Palette globale : recherche plus tolérante et accessibilité

- Le raccourci `Ctrl/Cmd + Maj + K` et le bouton de la barre des menus conservent leur rôle. La recherche V18 ignore accents et ponctuation, combine tous les termes, accepte une petite faute de frappe (une édition sur un mot d'au moins quatre caractères) et comprend les verbes génériques `ouvrir`, `lancer`, `application` et `logiciel` pour les applications.
- Le classement favorise les titres et mots-clés exacts avant les préfixes, correspondances partielles et fautes proches. Les commandes désactivées sont exclues et les résultats restent bornés.
- Le dialogue expose son état de combobox/liste de résultats, suit l'élément actif avec `aria-activedescendant`, conserve les commandes clavier et piège le focus entre le champ de recherche et le bouton Fermer. La palette locale des applications (`Ctrl/Cmd + Maj + P`) conserve ses commandes disponibles.
- Le diagnostic local affiche maintenant la version V18, y compris après ouverture d'une application. Il demeure un rapport d'état local et ne réalise pas de transaction distante.

### Finition, cache et portée réelle

- Nouvelle feuille `assets/v18-golden-gate.css` pour les contrôles de pagination : surface de feuille opaque, contrôles sobres, focus visible, couleurs distinctes en clair/sombre, réduction des animations et prise en compte de `forced-colors`.
- Le marqueur de version actif est `18.0.0`, les ressources versionnées utilisent `v=18.0` et le cache PWA est `jacopo-os-v18-shell`. Les scripts et bibliothèques nécessaires aux fonctions historiques restent chargés selon les parcours déjà existants ; aucune bibliothèque supplémentaire n'est ajoutée par V18.
- Le Dock reste ancré en bas. Les quatre fichiers de configuration/règles et le contenu de la politique de confidentialité sont préservés ; la politique n'a reçu que ses libellés de version/cache V18.

### Portée réelle de la V18

La V18 apporte une vraie pagination à la grille du Tableur, une recherche globale plus tolérante et des corrections d'accessibilité/versionnage. Les 21 applications demandées restent présentes et leurs fonctions V17/V16/V15 antérieures sont conservées ; **elles n'ont pas toutes reçu un nouveau moteur métier en V18**. Cette livraison n'est pas une réécriture complète d'Excel, PowerPoint ou des logiciels natifs macOS.

### Fichiers V18 ajoutés et modifiés

**Ajoutés :** `V18_CHECKLIST.md`, `V18_FILE_MANIFEST.txt`, `assets/v18-golden-gate.css`, `assets/v18-workspace.js` et `tests/v18-workspace.test.mjs`.

**Modifiés :** `README.md`, `THIRD_PARTY_NOTICES.md`, `hig-review.md`, `app.js`, `index.html`, `manifest.webmanifest`, `service-worker.js`, `privacy.html`, `assets/v14-workspace.js`, `assets/v15-workspace.js` et `assets/v16-workspace.js`. Les trois modules historiques sont actualisés pour les URL de ressources `v=18.0` ; V14 reçoit aussi un correctif de borne sur le dernier enregistrement CSV sans saut de ligne. La liste exhaustive du contenu et les empreintes des fichiers sont dans `V18_FILE_MANIFEST.txt`.

## Fonctionnalités V17 conservées

### Palette globale de commandes

- Un bouton original dans la barre de menus ouvre une palette commune à l'ensemble du bureau. Raccourci : `Ctrl/Cmd + Maj + K`. La palette de commandes de la fenêtre active (`Ctrl/Cmd + Maj + P`) reste disponible et conserve son comportement V15.
- Recherche des 21 applications demandées : Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo, Traducteur, Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages.
- Les synonymes usuels sont reconnus : Excel / classeur, PowerPoint / diaporama, Word / document, Finder / fichiers, Agenda / Calendrier, etc. La recherche ignore les accents, combine plusieurs termes, priorise les correspondances les plus fortes et reste bornée en nombre de résultats.
- Les applications du Pack qui ne sont pas installées restent visibles comme « À installer ». Leur ouverture utilise le routage existant vers le Shop ; la palette ne contourne pas les contrôles d'installation personnels.
- Lorsqu’une fenêtre applicative est active, la palette indexe aussi ses boutons et liens visibles (enregistrement, export, outils, navigation, etc.). La sélection déclenche le contrôle réel de cette fenêtre, sans inventer d'action absente de l'application.
- Recherche jusqu'à 60 fichiers/notes connus dans l'espace courant (nom et métadonnées uniquement), avec priorité aux documents récents. Le contenu des fichiers n'est pas indexé ni copié dans la palette.
- Actions globales : ouvrir Launchpad, basculer le thème clair/sombre, appeler les commandes de l'application active et ouvrir les diagnostics.
- Navigation clavier par les flèches, validation avec Entrée, fermeture avec Échap, restitution du focus et libellés accessibles.

### Diagnostic local

- Le panneau indique la version, l'état réseau, la présence de configuration Firebase, la session, l'état de synchronisation Firestore, l'état Drive, le Service Worker, le nombre d'applications accessibles et le nombre de fichiers visibles dans l'espace courant.
- Le rapport copiable est volontairement limité à ces états : il n'inclut ni adresse e-mail, ni UID, ni jeton OAuth, ni contenu de fichier, ni clé de configuration. Le panneau ne réalise pas de test réseau distant ou de transaction Firebase/Drive ; il affiche l'état disponible dans la session du navigateur.

### Finition Golden Gate et cache

- Nouvelle feuille `assets/v17-golden-gate.css` : palette, focus visible, contrastes clair/sombre, présentation opaque de la fenêtre et des résultats, surfaces translucides réservées aux contrôles de lancement, prise en compte de `prefers-reduced-motion`, des options de transparence réduite, du contraste renforcé et de `forced-colors`.
- Version d'application `17.0.0`, ressources demandées avec `v=17.0` et cache PWA `jacopo-os-v17-shell`. Les anciens caches `jacopo-os-*` sont supprimés à l'activation du nouveau Service Worker selon la règle déjà utilisée.
- Pas de nouvelle bibliothèque ou police externe. Aucun service Blaze, paiement, abonnement ou scope Google Drive plus large n'est ajouté. Le Dock est toujours ancré en bas.

### Portée réelle de la V17

La V17 ajoute une couche de recherche et de commandes transversale ; elle ne prétend pas réécrire en V17 les 21 moteurs d'applications. Les fonctionnalités de création, d'édition et d'export préexistantes V16 restent la base. Les versions et descriptions du catalogue sont actualisées, mais cela ne signifie pas que chaque application a reçu un nouveau moteur métier dans cette version.

### Fichiers V17 ajoutés et modifiés

**Ajoutés :** `V17_CHECKLIST.md`, `V17_FILE_MANIFEST.txt`, `assets/v17-golden-gate.css`, `assets/v17-workspace.js` et `tests/v17-workspace.test.mjs`.

**Modifiés :** `README.md`, `THIRD_PARTY_NOTICES.md`, `app.js`, `index.html`, `manifest.webmanifest`, `service-worker.js`, `assets/v14-workspace.js`, `assets/v15-workspace.js`, `assets/v16-workspace.js` et `privacy.html`. Les requêtes des modules actifs et de la page de confidentialité sont alignées sur `v=17.0`.

Aucun fichier V16 n'a été supprimé. Tous les autres fichiers d'origine sont conservés sans changement. `privacy.html` est conservée avec son contenu de politique et ses informations, et ses références de version/cache ont été actualisées en V17. Les fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont conservés octet par octet.

## Fonctionnalités V16 héritées

### Tableur : calculs, remplissage et collage

- Nouvelles fonctions dans le parseur sécurisé partagé : `AUJOURDHUI`, `MAINTENANT`, `DATE`, `ANNEE`, `MOIS`, `JOUR`, `JOURSEM`, `VALEUR`, `ESTTEXTE`, `ESTLOGIQUE`, `ESTERREUR`, `LOG`, `LN`, `EXP`, `SOMME.CARRES`, `RANG` / `RANG.EQ` et `SI.MULTIPLE`.
- `JOURSEM` prend en charge les types 1, 2 et 3 ; les autres types renvoient une erreur de fonction plutôt que de produire une valeur ambiguë.
- Remplissage vers le bas ou vers la droite depuis la cellule sélectionnée. Les références A1 relatives sont décalées ; les références absolues avec `$` restent fixes. Un décalage hors limites produit `#REF!`.
- Raccourcis `Ctrl/Cmd + D` (remplir vers le bas) et `Ctrl/Cmd + R` (remplir vers la droite) lorsque la grille du Tableur a le focus.
- Collage multi-cellules depuis un texte tabulé (TSV), avec limites de plage contrôlées avant l'écriture. Les cellules sont collées comme valeurs/formules textuelles ; les styles du presse-papiers ne sont pas importés.
- La conversion des nouvelles fonctions françaises vers les noms Excel correspondants est couverte par les tests. La compatibilité reste celle du sous-ensemble de formules Jacopo.

### Documents récents et recherche

- Les 12 derniers documents ouverts sont affichés dans Launchpad ; le panneau montre jusqu'à 8 entrées.
- La recherche Launchpad filtre également ces documents récents, et Spotlight ajoute des résultats correspondants parmi les fichiers connus.
- « Effacer l'historique » retire uniquement la liste des références récentes. Cela ne supprime ni notes ni fichiers.
- Seules les métadonnées minimales (ID de l'élément, nom, type, application et date d'ouverture) sont enregistrées dans les préférences Firestore personnelles ; le contenu des fichiers n'est pas recopié dans cet historique.

### Système et interface

- Feuille `assets/v16-golden-gate.css` : focus clavier visible, états de contraste renforcé et forced-colors, prise en compte de la réduction des animations et traitements clair/sombre pour la nouvelle surface des récents.
- Les surfaces de travail des logiciels restent opaques ; les matériaux translucides sont réservés aux contrôles et éléments de navigation.
- Le Dock demeure fixé en bas et aucun réglage de position du Dock n'est ajouté.
- Dans la version historique V16, le titre, la PWA et le cache avaient été avancés à `v=16.0` ; la V17 les fait évoluer vers `v=17.0` et `jacopo-os-v17-shell`.
- Les applications existantes reçoivent les métadonnées de catalogue `17.0.0`. Cela ne signifie pas que chaque moteur applicatif a été réécrit en V17 : les améliorations spécifiques de cette version concernent la palette globale, les diagnostics et l’accès centralisé aux commandes réellement présentes dans les fenêtres. Les évolutions du Tableur et des documents récents décrites ci-dessous sont héritées de V16.

## Applications conservées

Le portail conserve les applications et le Pack existants : **Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo, Traducteur, Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages**, ainsi que le Terminal, la Corbeille, les widgets, le Centre de contrôle, le bureau, Launchpad et la PWA.

Les fonctions historiques sont conservées dans la mesure des parcours déjà implémentés par V15 et les versions antérieures : feuilles/classeurs multi-feuilles et exports, projets de diapositives et exports, documents texte, outils PDF disponibles, retouche photo raster, dessin, timeline vidéo, sous-titres SRT, traduction en ligne, recherche de fichiers, onglets/favoris du Navigateur, notes, calendrier, rappels, météo, outils d'horloge/calculatrice, portefeuille sans paiement, catalogue Shop et réglages. Les détails et limites figurent dans les interfaces et la politique de confidentialité.

## Architecture, données et sécurité

- Site statique : aucune API backend Jacopo n'est ajoutée par V17.
- **Firebase Authentication** assure la connexion Google. Les données utilisateur sont stockées dans l'espace Firestore personnel `users/{uid}` ; les règles existantes restent celles du dépôt et doivent être conservées telles quelles.
- **Google Drive** est le stockage personnel des fichiers. Le scope OAuth reste `https://www.googleapis.com/auth/drive.file` ; aucun accès global au Drive n'est demandé.
- Les préférences, dont la liste V16 des récents et l'index V17 reconstruit localement, restent liées au compte de l'utilisateur connecté.
- Aucun service Firebase Blaze, moyen de paiement, abonnement ou nouveau secret n'est introduit.
- `firebase-config.js` et `google-drive-config.js` sont les fichiers de configuration propres au projet : conservez vos exemplaires existants. Ne les remplacez pas par des fichiers d'exemple.
- `firestore.rules` et `storage.rules` sont conservés sans modification dans cette livraison. Vérifiez-les dans la console du projet avant publication ; une archive statique ne peut pas garantir la configuration du projet Firebase distant.
- Le mot de passe local existant reste une barrière visuelle locale ; ce n'est pas une authentification serveur ou un coffre-fort.

## Installation et publication GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier supplémentaire.
2. Conserver les fichiers `firebase-config.js` et `google-drive-config.js` du projet, ainsi que les règles Firestore/Storage.
3. Vérifier les domaines autorisés dans Firebase Authentication et les paramètres OAuth de Google ; l'URL de production doit être en HTTPS.
4. Activer GitHub Pages sur la branche et le dossier configurés pour le dépôt.
5. Publier, puis ouvrir le site en HTTPS. Le Service Worker V19 utilise `jacopo-os-v19-shell` et les ressources actives sont demandées avec `v=19.0`.
6. Si un ancien écran reste visible, fermer les anciens onglets du site puis recharger. Ne supprimez pas les fichiers de configuration pour résoudre un problème de cache.

## Formats et limites fonctionnelles

### Tableur

- La grille affiche 100 lignes et 26 colonnes par page ; les feuilles sont limitées à 10 000 lignes et 200 colonnes (A–GR). Les exports et sauvegardes portent sur toutes les données du classeur, même quand une seule page est visible.
- Les imports CSV/TSV sont bornés par le parseur partagé (taille, nombre de lignes, colonnes et cellules). Un XLSX qui dépasse 10 000 lignes ou 200 colonnes sur une feuille est refusé avec un message ; il n'est pas importé partiellement.
- L'évaluateur est un parseur Jacopo sécurisé, pas un moteur Excel complet. Il n'exécute pas de macros et n'utilise pas `eval` ou `new Function`.
- Le remplissage V16 reconnaît les références A1 et les marqueurs absolus `$A$1`, `$A1`, `A$1`. Les références structurées Excel, noms de plages, références 3D, références inter-feuilles et toute la grammaire Excel ne sont pas garanties.
- Les fonctions répertoriées plus haut sont celles ajoutées ou étendues en V16 ; d'autres fonctions présentes dans les versions précédentes sont conservées.
- Les projets `.jbook.json` et métadonnées Jacopo restent le format natif de conservation. Les extensions de métadonnées Jacopo ne deviennent pas des règles natives dans Excel/LibreOffice.
- Le CSV est mono-feuille ; styles, validations, règles conditionnelles, mise en forme et plusieurs feuilles ne sont pas conservés.
- VBA, Power Query, tableaux croisés dynamiques et actualisation de données externes ne sont pas pris en charge.

### Présentation, Texte et PDF

- `.jdeck.json` est le format de projet Jacopo modifiable. L'export PPTX est destiné à la compatibilité des diapositives ; les transitions Jacopo ne sont pas garanties comme animations PowerPoint natives.
- L'import de PPTX tiers en présentation Jacopo entièrement éditable n'est pas proposé.
- Jacopo Texte propose des fonctions d'édition et d'export web ; ce n'est pas un remplacement complet de Microsoft Word.
- Les fonctions PDF dépendent des bibliothèques chargées à la demande et du navigateur. L'édition avancée de structure, l'OCR général et la reproduction complète d'Acrobat ne sont pas promises.

### Photo, Dessin et Vidéo

- Studio Photo travaille sur des images raster et exporte un rendu aplati ; ce n'est pas un pipeline RAW/PSD professionnel.
- Dessin reste un éditeur de dessin web ; les calques disponibles ne valent pas un système vectoriel complet.
- L'export vidéo dépend de `MediaRecorder`, `captureStream` et des codecs pris en charge par le navigateur et l'appareil. Il n'est pas garanti sur chaque navigateur.
- Les sous-titres SRT restent des fichiers séparés ; ils ne sont pas automatiquement incrustés dans la vidéo.

### Services en ligne et navigateur

- Traducteur (MyMemory), Météo (Open-Meteo), Firebase, Google Drive, Google Fonts et les bibliothèques CDN nécessitent une connexion réseau et dépendent de leurs fournisseurs.
- Le texte envoyé au Traducteur est transmis au fournisseur externe ; ne lui soumettez pas d'informations confidentielles ou sensibles.
- Les sites interdisant l'intégration en iframe ne peuvent pas être forcés dans le Navigateur interne : ouvrez-les dans un navigateur externe.
- Les API de localisation, presse-papiers, capture, audio, vidéo et autres fonctions matérielles dépendent du navigateur, du HTTPS et des autorisations accordées.

### Système web

- Jacopo ne contrôle pas les processus, fenêtres système, pilotes, appareils, fichiers système ou applications natives de l'ordinateur.
- Le verrouillage local ne protège pas les données chargées en mémoire et ne remplace pas le verrouillage de session du système.
- Le mode hors ligne peut afficher le shell statique mis en cache ; il ne promet pas la synchronisation cloud hors ligne, l'accès Drive, les API météo/traduction ou le chargement des bibliothèques distantes.
- Les performances varient avec l'appareil, le navigateur, les fichiers et les codecs. **60 FPS ne sont pas certifiés.**

## Dépendances et licences

Aucune nouvelle bibliothèque, police, API distante ou dépendance de calcul n'est ajoutée par V19. Les bibliothèques déjà utilisées par les applications existantes continuent d'être chargées à la demande depuis leurs sources déclarées. Le code V17/V18/V19, les fonctions de recherche de formules, les raccourcis et les tests sont du code original du projet et utilisent les API du navigateur et les modules natifs Node pour les tests. Voir [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) et [`assets/wallpapers/CREDITS.md`](assets/wallpapers/CREDITS.md) pour les dépendances, licences et crédits déjà présents.

## Tests et auto-contrôle

Depuis la racine du projet, avec une version de Node.js qui prend en charge les modules ES et `node:test` :

```bash
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --test tests/*.test.mjs
unzip -t ../Jacopo-OS-Portal-V19.zip
```

La livraison V19 passe les contrôles de syntaxe `node --check` sur les 21 fichiers JavaScript/MJS et les 98 tests unitaires de toutes les suites V13 à V19. Les contrôles statiques du CSS, du HTML, des imports, du manifeste PWA, du Service Worker et de l'intégrité de l'archive sont consignés dans [`V19_CHECKLIST.md`](V19_CHECKLIST.md). Ces contrôles ne remplacent pas les tests OAuth, Firestore, Drive, lecteurs d'écran et navigateurs de production. [`V19_FILE_MANIFEST.txt`](V19_FILE_MANIFEST.txt) donne la liste exhaustive des fichiers embarqués.

## Historique de compatibilité

La V19 est construite sur l'archive V18 fournie. Les versions V16, V17 et V18 constituent les bases fonctionnelles héritées. Les modules V13 à V18, les formats historiques, les applications, les fonds/crédits, le Pack, les widgets, la PWA, la politique de confidentialité, le Dock fixe et les fonctionnalités existantes sont conservés sauf mention contraire explicite. Les fichiers de configuration Firebase/Drive et les règles Firestore/Storage sont inchangés octet par octet par rapport à la source V18 fournie.
