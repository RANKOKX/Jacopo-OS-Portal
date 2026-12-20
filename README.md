# Jacopo OS Portal — V25 Golden Gate

**Version livrée :** 25.0.0  
**Langue :** français  
**Hébergement :** GitHub Pages (site statique HTTPS)  
**Dépôt :** `RANKOKX/Jacopo-OS-Portal`  
**URL :** <https://rankokx.github.io/Jacopo-OS-Portal/>

Jacopo OS Portal est un bureau web personnel inspiré de macOS. Il fonctionne dans un navigateur et reste soumis aux API, permissions, quotas, codecs et limites de sécurité de celui-ci ; il ne remplace pas macOS.

## Nouveautés V25 — calculs à critères multiples

La V25 ajoute trois fonctions de type Excel au moteur de calcul du Tableur. Elles permettent de compter, additionner ou moyenner des données selon plusieurs conditions appliquées simultanément à des plages de même forme.

| Fonction Jacopo | Équivalent Excel | Syntaxe | Rôle |
|---|---|---|---|
| `NB.SI.ENS` | `COUNTIFS` | `=NB.SI.ENS(plage_critères1;critère1;…)` | Compte les lignes satisfaisant toutes les conditions. |
| `SOMME.SI.ENS` | `SUMIFS` | `=SOMME.SI.ENS(plage_somme;plage_critères1;critère1;…)` | Additionne les valeurs des lignes satisfaisant toutes les conditions. |
| `MOYENNE.SI.ENS` | `AVERAGEIFS` | `=MOYENNE.SI.ENS(plage_moyenne;plage_critères1;critère1;…)` | Calcule la moyenne des valeurs numériques correspondantes. |

Exemples (données en A2:C8) :
```excel
=NB.SI.ENS(A2:A8;">=10";B2:B8;"Validé")
=SOMME.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")
=MOYENNE.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")
```

### Critères et comparaisons

- Les critères acceptent les opérateurs `>=`, `<=`, `<>`, `=`, `>` et `<`. L'opérateur peut être omis pour une égalité.
- Les jokers `*` (suite de caractères) et `?` (un caractère) sont pris en charge pour les critères texte ; le préfixe `~` permet d'échapper `*`, `?` et `~`.
- Les comparaisons textuelles sont insensibles à la casse. Les chaînes numériques sont comparées numériquement lorsqu'une cellule numérique est confrontée à une chaîne numérique.
- Un critère peut être donné comme texte, nombre, booléen ou référence de cellule renvoyant une valeur de critère. Les constructions par concaténation telles que `">="&A1` ne sont pas prises en charge ; place le critère complet dans une cellule puis référence cette cellule.
- Les critères vides `""` et non vides `"<>"` sont pris en charge.
- Chaque plage de critères doit avoir exactement les mêmes lignes et colonnes que les autres plages. Pour `SOMME.SI.ENS` et `MOYENNE.SI.ENS`, la plage de somme/moyenne doit aussi avoir les mêmes dimensions.
- Les valeurs non numériques de la plage de somme ou de moyenne sont ignorées. `SOMME.SI.ENS` renvoie zéro si aucune valeur ne correspond ; `MOYENNE.SI.ENS` renvoie `#DIV/0!` si aucune valeur numérique ne correspond.
- Les erreurs présentes dans les plages évaluées sont propagées.

### Limites de calcul et sécurité

- Une plage rectangulaire est limitée à **250 000 cellules** ; les dimensions du classeur restent plafonnées à 10 000 lignes × 200 colonnes.
- Le coût d'évaluation est limité à **2 000 000 de comparaisons par formule** afin d'éviter les blocages sur de grandes plages et un grand nombre de critères.
- Une formule accepte au maximum 255 arguments (jusqu'à 127 paires plage/critère pour `NB.SI.ENS`). Les critères texte sont limités à 512 caractères.
- Les calculs sont locaux et utilisent JavaScript natif. Aucun `eval()` ou `new Function()` n'est employé.
- À l'export XLSX, les noms français deviennent `COUNTIFS`, `SUMIFS` et `AVERAGEIFS`. Les textes littéraux entre guillemets ne sont pas modifiés.

Les formules V13 à V24 et leurs exports sont conservés. Le Guide formules ajoute une catégorie **Critères multiples**, avec descriptions, syntaxe, équivalent Excel et exemples insérables.

## Interface et système

- Feuille `assets/v25-golden-gate.css` pour la catégorie Critères multiples, avec modes clair/sombre, focus visible, `forced-colors` et `prefers-reduced-motion`.
- Contrôles dans le style Golden Gate ; surfaces de travail conservées opaques.
- Version applicative `25.0.0`, ressources actives `v=25.0`, cache Service Worker `jacopo-os-v25-shell`.
- Aucun paquet, CDN, service cloud, droit OAuth, API externe ou service payant supplémentaire n'est ajouté pour la V25.
- Les 21 applications, le Dock fixe en bas, Firebase Auth, Firestore `users/{uid}`, Google Drive `drive.file`, le Pack, le Shop, les widgets, les fonds/crédits et la politique de confidentialité sont conservés.

### Portée exacte

La V25 améliore le moteur de calcul du Tableur et le Guide formules. Les autres applications héritent de leurs capacités V24 et antérieures ; cette version ne réécrit pas les moteurs de Présentation, Texte, PDF, Photo, Dessin, Vidéo ou des autres logiciels.

## Fichiers V25 ajoutés et modifiés

**Ajoutés :**
```text
V25_CHECKLIST.md
V25_FILE_MANIFEST.txt
assets/v25-golden-gate.css
assets/v25-workspace.js
tests/v25-workspace.test.mjs
```

**Modifiés :** `README.md`, `THIRD_PARTY_NOTICES.md`, `app.js`, `hig-review.md`, `index.html`, `manifest.webmanifest`, `privacy.html` et `service-worker.js`.

La livraison complète contient **118 fichiers** : les 113 fichiers V24 sont tous conservés, 8 fichiers existants sont modifiés et 5 fichiers sont ajoutés. Aucun fichier V24 n'est supprimé. Les configurations Firebase/Google Drive et les règles Firestore/Storage ne sont pas modifiées.

Le manifeste `V25_FILE_MANIFEST.txt` contient les chemins, tailles et SHA-256 des fichiers livrés, sauf son propre hash afin d'éviter une référence circulaire. `V25_CHECKLIST.md` détaille les contrôles réellement effectués et les validations manuelles restantes.

## Contrôles automatisés de livraison

- Tests Node : **224/224 réussis** (197 tests hérités V13 à V24 + 27 tests V25), aucun test ignoré ou annulé.
- Les 33 fichiers JavaScript/MJS passent `node --check` ; les 18 feuilles CSS sont analysées sans erreur.
- Les références locales HTML, imports ES, identifiants HTML, manifestes JSON et ressources Service Worker sont contrôlés après extraction du ZIP.
- Les quatre fichiers Firebase/Drive et règles sont comparés octet par octet à la base V24.
- Le démarrage graphique complet, OAuth/Firebase/Drive en production et les essais Excel/LibreOffice ne sont pas certifiés par ces tests locaux ; voir `V25_CHECKLIST.md`.

## Publication GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier supplémentaire.
2. Conserver les exemplaires existants `firebase-config.js` et `google-drive-config.js`, ainsi que les règles Firestore/Storage.
3. Vérifier les domaines autorisés Firebase Authentication et les paramètres OAuth Google ; publier en HTTPS.
4. Activer GitHub Pages sur la branche et le dossier configurés.
5. Publier, puis recharger le site. Le Service Worker V25 utilise `jacopo-os-v25-shell` et les ressources actives sont demandées avec `v=25.0`.

## Historique des versions antérieures

## Nouveautés V24

La V24 prolonge le moteur sécurisé du Tableur avec cinq fonctions de classement et de sélection. Elles sont intégrées à l’évaluation des formules, aux cellules calculées, au Guide formules et à la conversion des noms français vers les fonctions Excel lors de l’export XLSX.

### Tableur : cinq fonctions de classement et de sélection

| Fonction Jacopo | Équivalent Excel | Syntaxe | Rôle |
|---|---|---|---|
| `GRANDE.VALEUR` | `LARGE` | `=GRANDE.VALEUR(matrice;k)` | k-ième plus grande valeur numérique |
| `PETITE.VALEUR` | `SMALL` | `=PETITE.VALEUR(matrice;k)` | k-ième plus petite valeur numérique |
| `RANG.EQ` | `RANK.EQ` | `=RANG.EQ(nombre;référence;[ordre])` | Rang avec rang identique pour les ex æquo |
| `RANG.MOYEN` | `RANK.AVG` | `=RANG.MOYEN(nombre;référence;[ordre])` | Rang moyen en cas d’ex æquo |
| `MOYENNE.REDUITE` | `TRIMMEAN` | `=MOYENNE.REDUITE(matrice;pourcentage)` | Moyenne après exclusion symétrique des extrêmes |

Exemples (valeurs en A1:A6) :
```excel
=GRANDE.VALEUR(A1:A6;2)
=PETITE.VALEUR(A1:A6;2)
=RANG.EQ(A1;A1:A6;0)
=RANG.MOYEN(A1;A1:A6;0)
=MOYENNE.REDUITE(A1:A6;0.2)
```

- `GRANDE.VALEUR` et `PETITE.VALEUR` exigent un rang `k` entier compris entre 1 et le nombre de valeurs numériques de la plage.
- `RANG.EQ` classe par ordre décroissant par défaut (`ordre=0`). Toute valeur d’ordre non nulle demande un classement croissant. Les ex æquo reçoivent le rang de leur première position.
- `RANG.MOYEN` renvoie la moyenne des positions occupées par les valeurs identiques.
- `MOYENNE.REDUITE` exige un pourcentage compris entre 0 et 1. Le nombre de points retirés est arrondi vers le bas au nombre pair le plus proche, puis retiré de façon symétrique des deux extrémités, conformément au comportement `TRIMMEAN`.
- Dans les plages, les cellules vides et textes sont ignorés ; les erreurs de cellules sont propagées. Les arguments scalaires non numériques produisent une erreur de valeur.
- Les plages sont rectangulaires et limitées à 250 000 cellules dans les limites du classeur (10 000 lignes × 200 colonnes). Les références non contiguës, noms de plage et références inter-feuilles ne sont pas ajoutés.

Le calcul est effectué localement en JavaScript dans le navigateur. Les formules ne sont jamais évaluées avec `eval()` ou `new Function()`.

### Guide formules et export XLSX

Le bouton **Guide formules** conserve les catalogues V13–V23 et ajoute la catégorie **Classement** avec syntaxe, description, équivalent Excel et exemple insérable. Les conversions d’export sont : `GRANDE.VALEUR` → `LARGE`, `PETITE.VALEUR` → `SMALL`, `RANG.EQ` → `RANK.EQ`, `RANG.MOYEN` → `RANK.AVG` et `MOYENNE.REDUITE` → `TRIMMEAN`. Les textes littéraux entre guillemets ne sont pas modifiés.

### Interface, accessibilité et cache

- La catégorie Classement possède un repère visuel dédié. Les surfaces de travail restent opaques ; les contrôles conservent le style Golden Gate.
- Modes clair/sombre, focus visible, `forced-colors` et `prefers-reduced-motion` sont pris en compte.
- Version applicative `24.0.0`, ressources actives `v=24.0`, cache Service Worker `jacopo-os-v24-shell`.
- Aucun paquet, CDN, service cloud, droit OAuth, API externe ou service payant supplémentaire n’est ajouté pour les fonctions V24.
- Les 21 applications, le Dock fixe en bas, Firebase Auth, Firestore `users/{uid}`, Google Drive `drive.file`, le Pack, le Shop, les widgets, les fonds/crédits et la politique de confidentialité sont conservés.

### Portée exacte

La V24 ajoute des fonctions au moteur du Tableur et au Guide formules. Les autres applications héritent de leurs capacités V23 et antérieures ; cette version ne réécrit pas les moteurs de Présentation, Texte, PDF, Photo, Dessin, Vidéo ou des autres logiciels.

## Fichiers V24 ajoutés et modifiés

**Ajoutés :**
```text
V24_CHECKLIST.md
V24_FILE_MANIFEST.txt
assets/v24-golden-gate.css
assets/v24-workspace.js
tests/v24-workspace.test.mjs
```

**Modifiés :** `README.md`, `THIRD_PARTY_NOTICES.md`, `app.js`, `hig-review.md`, `index.html`, `manifest.webmanifest`, `privacy.html` et `service-worker.js`.

La livraison complète contient **113 fichiers** : les 108 fichiers V23 sont tous conservés, 8 sont modifiés et 5 sont ajoutés. Aucun fichier V23 n’est supprimé. Les configurations Firebase/Google Drive et les règles Firestore/Storage ne sont pas écrasées.

Le manifeste `V24_FILE_MANIFEST.txt` contient les chemins, tailles et SHA-256 des 112 autres fichiers ; son propre hash est volontairement omis pour éviter une référence circulaire. `V24_CHECKLIST.md` détaille les contrôles réellement effectués et les validations manuelles restantes.

## Contrôles automatisés de livraison

- Tests Node : **197/197 réussis** (173 tests historiques V13 à V23 + 24 tests V24), aucun test ignoré.
- Les 31 fichiers JavaScript/MJS passent `node --check` ; les 17 feuilles CSS sont analysées sans erreur.
- Les ressources déclarées dans le shell PWA sont présentes et répondent HTTP 200 sur un serveur statique local.
- Le HTML, les identifiants, les références locales, les imports ES, les manifestes JSON et les ressources du Service Worker sont contrôlés sur l’extraction finale.
- Les quatre fichiers Firebase/Drive et règles sont comparés octet par octet à la base V23.
- Le rendu interactif complet, OAuth/Firebase/Drive et les essais Excel/LibreOffice ne sont pas certifiés par ces tests locaux ; voir `V24_CHECKLIST.md`.

## Publication GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier supplémentaire.
2. Conserver les exemplaires existants `firebase-config.js` et `google-drive-config.js`, ainsi que les règles Firestore/Storage.
3. Vérifier les domaines autorisés Firebase Authentication et les paramètres OAuth Google ; publier en HTTPS.
4. Activer GitHub Pages sur la branche et le dossier configurés.
5. Publier, puis recharger le site. Le Service Worker V24 utilise `jacopo-os-v24-shell` et les ressources actives sont demandées avec `v=24.0`.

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

