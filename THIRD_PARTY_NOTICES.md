# Notices des bibliothèques et services tiers — Jacopo OS Portal V40

## Changements V40

- `assets/v40-workspace.js`, `assets/v40-golden-gate.css` et les tests V40 sont du code original Jacopo OS. Ils utilisent les API natives Web Crypto (PBKDF2), URL, Fetch, Pointer Events, MutationObserver et les modules intégrés `node:test` / `node:assert`.
- Aucun nouveau paquet de production, CDN, moteur de calcul, service payant, identifiant OAuth, scope Google Drive ou bibliothèque tierce n’est ajouté en V40. Les bibliothèques documentaires historiques continuent leur chargement à la demande.
- La recherche encyclopédique intégrée du Navigateur utilise l’API de recherche Wikipédia en français. Le texte de la requête est transmis à `fr.wikipedia.org` ; les résultats ouvrent les pages Wikipédia. Les recherches Google et DuckDuckGo sont ouvertes dans un nouvel onglet du navigateur par défaut, pas affichées dans une iframe. Référence : https://www.mediawiki.org/wiki/API:Search
- Les fichiers SVG d’application sont des ressources Jacopo OS déjà présentes ou créées pour le projet ; aucune marque Apple, Microsoft, Google, Excel, PowerPoint ou CapCut n’est utilisée comme icône d’application.


## Changements V39 — héritage conservé

- `assets/v39-workspace.js`, `assets/v39-golden-gate.css` et les tests V39 sont du code original Jacopo OS ; ils utilisent les API natives JavaScript/CSS, `node:test` et `node:assert`.
- V39 n’ajoute aucune bibliothèque, police, dépendance de production, paquet, CDN, icône distante ou service tiers.
- Les exports CSV et iCalendar, le nettoyage des noms, les statistiques de texte, l’aide et les raccourcis utilisent le code du projet et les API de la plateforme.
- SheetJS, Mammoth, docx, PptxGenJS, PDF.js et pdf-lib restent des bibliothèques historiques chargées à la demande par les éditeurs qui en ont besoin ; leurs licences et crédits historiques sont conservés ci-dessous.
- MyMemory et Open-Meteo demeurent des services HTTP distants historiques. Les conditions, quotas, disponibilité et traitements de données de ces fournisseurs continuent de s’appliquer.

## Historique — V37

V37 n’ajoutait aucune bibliothèque tierce, aucun CDN, aucun service externe, aucun paquet ni aucune icône distante. Le tri multi-niveau était du JavaScript natif et réutilisait les analyseurs V36, `Intl.Collator` du navigateur, le moteur de classeur, l’historique et la sauvegarde existants. Les bibliothèques et crédits historiques V12–V36 restent inchangés.



La V32 n’ajoute aucune nouvelle bibliothèque, police, API distante, clé, service payant ou dépendance de calcul. Les ajouts V32 (`assets/v32-workspace.js`, `assets/v32-golden-gate.css` et `tests/v32-workspace.test.mjs`) sont du code original Jacopo OS. Le moteur de logique avancée s’appuie sur les modules Jacopo locaux déjà présents et les API JavaScript natives ; il n’utilise ni `eval`, ni `Function`, ni moteur de calcul tiers. Les services distants déjà listés ci-dessous restent des intégrations historiques des versions précédentes.

| Projet / service | Version utilisée | Licence / conditions | Source |
|---|---:|---|---|
| SheetJS Community Edition | 0.18.5 | Apache License 2.0 | https://docs.sheetjs.com/docs/miscellany/license/ |
| Mammoth.js | 1.8.0 | BSD-2-Clause | https://github.com/mwilliamson/mammoth.js |
| docx | 8.5.0 | MIT | https://github.com/dolanmiu/docx |
| PptxGenJS | 3.12.0 | MIT | https://github.com/gitbrent/PptxGenJS |
| PDF.js | 4.10.38 | Apache License 2.0 | https://github.com/mozilla/pdf.js |
| pdf-lib | 1.17.1 | MIT | https://github.com/Hopding/pdf-lib |
| html2canvas | 1.4.1 | MIT | https://github.com/niklasvh/html2canvas |
| Firebase JavaScript SDK | 10.14.1 | Apache License 2.0 | https://github.com/firebase/firebase-js-sdk |
| MyMemory Translation API | Service HTTP distant, non embarqué | Conditions et quotas du fournisseur | https://mymemory.translated.net/doc/spec.php |
| Open-Meteo | API HTTP distante | Conditions du fournisseur | https://open-meteo.com/en/terms |
| Google Fonts (DM Sans, Manrope) | Chargement CSS distant | Polices sous SIL Open Font License | https://fonts.google.com/ |

## Changements V19

- `assets/v19-workspace.js` et `tests/v19-workspace.test.mjs` sont du code original Jacopo OS ; ils utilisent les API ES natives et `node:test` / `node:assert` intégrés à Node.js.
- Les fonctions RECHERCHEV, RECHERCHEH, INDEX et EQUIV sont implémentées dans le module local, puis délèguent les autres fonctions à l’évaluateur V15 déjà licencié avec le projet.
- Les raccourcis clavier déclenchent les boutons existants ; aucune bibliothèque de raccourcis ou d’interface supplémentaire n’est chargée.
- `assets/v19-golden-gate.css` est une feuille de style originale. Aucun nouveau média, police ou service distant n’est embarqué.

## Changements V16

- `assets/v16-workspace.js` est du code original Jacopo OS : il nettoie et borne l'historique des documents récents, effectue la recherche sur les noms des éléments, analyse les adresses A1 et translate les références relatives ou absolues lors du remplissage de plages.
- `assets/v13-workspace.js` reste le parseur de formules partagé ; la V16 lui ajoute des fonctions de date, de conversion, de type, de logarithme, de somme des carrés, de classement et de sélection multiple. Les opérations utilisent le parseur sécurisé existant, sans exécution de code depuis les cellules.
- `assets/v16-golden-gate.css` est une feuille CSS originale : focus visible, contrastes, modes de réduction des animations et affichage des documents récents. Aucun moteur de style externe n'est chargé.
- `tests/v16-workspace.test.mjs` utilise uniquement `node:test` et `node:assert` intégrés à Node.js.
- Les fonctions V16 ne modifient pas les licences des bibliothèques historiques et ne copient pas les bibliothèques distantes dans l'archive.

## Résumé des obligations

- **Apache-2.0** : conserver les notices de copyright/licence applicables et joindre le texte de licence lors d'une redistribution des copies du logiciel.
- **BSD-2-Clause** : conserver l'avis de copyright, les conditions et l'avertissement dans les redistributions source ou binaire.
- **MIT** : conserver l'avis de copyright et le texte de licence dans les copies ou parties substantielles.
- **SIL Open Font License** : respecter la licence de la police si les fichiers de polices sont redistribués. Les polices sont chargées depuis Google Fonts ; elles ne sont pas incluses dans cette archive.
- **MyMemory** : le texte soumis est envoyé au service distant. Ses limites, disponibilité, conservation éventuelle et conditions dépendent du fournisseur.
- **Open-Meteo** : les requêtes météo sont transmises au service distant ; les conditions d'utilisation du fournisseur s'appliquent.

Les bibliothèques tierces ne sont pas copiées dans cette archive ; elles sont importées dynamiquement à l'exécution par les applications qui en ont besoin. Vérifier les conditions exactes de chaque version au moment d'une redistribution ou d'une modification du mode d'intégration.

## Services externes déjà utilisés

- **Firebase Authentication / Firestore** : connexion Google et stockage isolé par utilisateur sous `users/{uid}`.
- **Google Drive API** : scope `drive.file`, accès aux fichiers créés ou ouverts avec l'application et au dossier « Jacopo OS Portal ».
- **Google, DuckDuckGo, Bing et Ecosia** : moteurs de recherche du Navigateur ; les pages sont intégrées seulement si elles l'autorisent.
- **MyMemory** : reçoit le texte de traduction explicitement soumis par l'utilisateur.
- **Open-Meteo** : reçoit les paramètres météo ; après consentement, le portail peut transmettre les coordonnées géographiques au service.

Les SVG d'applications, logos Jacopo et fonds d'écran sont les ressources originales ou les ressources déjà créditées des versions précédentes ; aucune marque Apple, Microsoft, Excel, PowerPoint ou CapCut n'est embarquée.

## Ajouts V17

La V17 n'ajoute aucune bibliothèque tierce, police, ressource distante ou API externe. Les nouveaux fichiers `assets/v17-workspace.js` et `tests/v17-workspace.test.mjs` sont du code original du projet et n'utilisent que les API natives JavaScript / Node.js. La finition `assets/v17-golden-gate.css` est une feuille de style originale. Les dépendances historiques des applications V13 à V16 restent régies par les notices et licences référencées ci-dessus.


## Ajouts V18

La V18 n'ajoute aucune bibliothèque tierce, police, API distante, ressource exécutable téléchargée, permission OAuth ou service payant. `assets/v18-workspace.js` (recherche globale et pagination de grille), `assets/v18-golden-gate.css` et `tests/v18-workspace.test.mjs` sont des créations originales du projet. Les tests utilisent uniquement `node:test`, `node:assert/strict` et le parseur CSV Jacopo déjà présent en V14. Le module V18 importe le normaliseur V17 du projet ; il ne charge aucune dépendance externe.

Les bibliothèques héritées restent chargées à la demande par les parcours applicatifs existants. La V18 ne modifie ni leurs versions ni leurs obligations de licence. Les polices, Firebase, Google Drive, MyMemory et Open-Meteo conservent leurs conditions et flux existants. Les fichiers `firebase-config.js` et `google-drive-config.js` et les règles Firestore/Storage ne sont pas modifiés.


## Changements V20

- `assets/v20-workspace.js` et `tests/v20-workspace.test.mjs` sont du code original Jacopo OS ; ils utilisent les API JavaScript natives et les modules intégrés `node:test` / `node:assert`.
- `assets/v20-golden-gate.css` est une feuille de style originale pour le guide des formules du Tableur.
- La V20 n'ajoute aucune bibliothèque, police, API distante, clé, permission OAuth, service payant ou dépendance de calcul. Les fonctions de texte, maths et trigonométrie utilisent les API JavaScript natives.


## Changements V21

- `assets/v21-workspace.js` et `tests/v21-workspace.test.mjs` sont du code original Jacopo OS. Ils ajoutent les fonctions financières VPM/PMT, VA/PV, VC/FV, NPM/NPER, TAUX/RATE, VAN/NPV et TRI/IRR, l'évaluation de plages de cellules bornées et une résolution numérique locale pour les taux.
- `assets/v21-golden-gate.css` est une feuille de style originale pour distinguer la catégorie Finance dans le guide du Tableur et conserver le contraste.
- La V21 n'ajoute aucune bibliothèque, police, API distante, clé, permission OAuth, dépendance de calcul ou service payant. Les fonctions utilisent les API JavaScript natives.
- Les modules historiques V13 à V20 et leurs licences restent inchangés. Les noms français V21 sont convertis en fonctions anglaises standard lors de la construction XLSX.


## Changements V22

- `assets/v22-workspace.js` et `tests/v22-workspace.test.mjs` sont du code original Jacopo OS. Ils ajoutent neuf fonctions statistiques (`ECARTYPE.P`, `ECARTYPE.STANDARD`, `VAR.P`, `VAR.S`, `QUARTILE.INCLURE`, `CENTILE.INCLURE`, `MODE.SIMPLE`, `MOYENNE.GEOMETRIQUE`, `MOYENNE.HARMONIQUE`), leur évaluation locale bornée et leur conversion vers les noms Excel correspondants.
- `assets/v22-golden-gate.css` est une feuille de style originale pour la catégorie Statistiques du guide de formules, avec états clair/sombre et prise en compte de `forced-colors`.
- La V22 n'ajoute aucune bibliothèque, police, API distante, clé, permission OAuth, dépendance de calcul ou service payant. Les calculs utilisent JavaScript natif et les tests utilisent `node:test` / `node:assert` intégrés à Node.js.
- Les modules historiques V13 à V21 et leurs obligations de licence restent inchangés. Les nouveaux alias français sont convertis en fonctions anglaises lors de la construction XLSX.


## Changements V23

- `assets/v23-workspace.js` et `tests/v23-workspace.test.mjs` sont du code original Jacopo OS. Ils ajoutent CORREL/PEARSON, PENTE/SLOPE, ORDONNEE.ORIGINE/INTERCEPT, RSQ, COVARIANCE.P/S et PREVISION.LINEAIRE/FORECAST.LINEAR avec des calculs locaux bornés.
- `assets/v23-golden-gate.css` est une feuille de style originale pour la catégorie Régression du guide de formules ; elle prend en compte les modes clair/sombre et `forced-colors`.
- La V23 n’ajoute aucune bibliothèque, police, API distante, permission OAuth, dépendance de calcul ou service payant. Les fonctions utilisent les API JavaScript natives et les tests utilisent `node:test` / `node:assert` intégrés à Node.js.
- Les modules historiques V13 à V22 et leurs obligations de licence restent inchangés. Les noms français V23 sont convertis vers les fonctions Excel correspondantes lors de la construction XLSX.


## V24 — fonctions de classement

La V24 n’ajoute aucune bibliothèque tierce. Les fonctions `GRANDE.VALEUR`, `PETITE.VALEUR`, `RANG.EQ`, `RANG.MOYEN` et `MOYENNE.REDUITE` utilisent le moteur JavaScript natif déjà présent dans Jacopo OS Portal. Aucun nouveau CDN, paquet, police, service externe ou code tiers n’est introduit.


## Changements V25

- `assets/v25-workspace.js`, `assets/v25-golden-gate.css` et `tests/v25-workspace.test.mjs` sont des créations originales du projet. Les trois fonctions `NB.SI.ENS`, `SOMME.SI.ENS` et `MOYENNE.SI.ENS` utilisent uniquement JavaScript natif ; aucun paquet, CDN, police, API distante, droit OAuth, service payant ou bibliothèque supplémentaire n'est ajouté.
- Les tests s'appuient uniquement sur les modules intégrés `node:test` et `node:assert/strict`. Les dépendances historiques des versions précédentes et leurs licences restent inchangées.


## Jacopo OS Portal V26

La V26 n’ajoute aucune bibliothèque tierce, police, CDN, API distante ou permission OAuth. `assets/v26-workspace.js` et `assets/v26-golden-gate.css` sont du code original du projet. Le module V26 s’appuie sur les modules Jacopo V15 à V25 déjà présents. Les bibliothèques du Tableur et des autres applications restent chargées à la demande par les mécanismes existants ; aucune bibliothèque n’est téléchargée à l’ouverture du bureau du seul fait de cette version.


## Jacopo OS Portal V27

La V27 n’ajoute aucune bibliothèque tierce, police, CDN, API distante ou permission OAuth. `assets/v27-workspace.js` et `assets/v27-golden-gate.css` sont du code original du projet. Le moteur V27 s’appuie sur les modules Jacopo V15 à V26 déjà présents. Les fonctions `MAX.SI.ENS`, `MIN.SI.ENS`, `NBVAL` et `NB.VIDE` utilisent JavaScript natif ; les tests utilisent `node:test` et `node:assert/strict` intégrés à Node.js.


## Changements V28

- `assets/v28-workspace.js` et `tests/v28-workspace.test.mjs` sont du code original Jacopo OS. Ils utilisent les API ES natives, l’évaluateur V27 déjà présent et les modules Node intégrés `node:test` / `node:assert`.
- La fonction `RECHERCHEX` / `XLOOKUP`, ses modes de recherche, sa résolution des dépendances de cellules et sa conversion XLSX sont implémentés localement. Aucune bibliothèque de recherche ou de calcul externe n’est ajoutée.
- `assets/v28-golden-gate.css` est une feuille de style originale et ne charge aucune ressource distante.
- Aucun nouveau CDN, paquet, service cloud, scope Drive, permission OAuth, police ou service payant n’est introduit.


## Changements V29

- `assets/v29-workspace.js` et `tests/v29-workspace.test.mjs` sont du code original Jacopo OS. Ils ajoutent `TEXTEAVANT`/`TEXTBEFORE`, `TEXTEAPRES`/`TEXTAFTER`, `JOINDRE.TEXTE`/`TEXTJOIN` et `CONCAT`, avec traitement borné des plages, évaluation de formules imbriquées et conversion des noms pour XLSX.
- `assets/v29-golden-gate.css` est une feuille de style originale limitée à la catégorie « Texte moderne » du Guide formules et aux états de focus/accessibilité.
- La V29 n'ajoute aucune bibliothèque, police, API distante, permission OAuth, scope Google Drive, service payant ou dépendance de calcul. Le module réutilise le moteur V28 local et les API JavaScript natives ; les tests utilisent `node:test` et `node:assert/strict`.


## Jacopo OS Portal V30 — nouveaux fichiers

La V30 n’ajoute aucune bibliothèque tierce, police, API distante ou dépendance de production. Les nouveaux fichiers `assets/v30-workspace.js`, `assets/v30-golden-gate.css` et `tests/v30-workspace.test.mjs` sont du code original du projet. Les calculs de dates utilisent les API JavaScript natives (`Date` et arithmétique numérique UTC). Les modules historiques V13–V29 restent les dépendances locales du moteur de formules. Les tests utilisent `node:test` et `node:assert` intégrés à Node.js.


## V31 — nouveaux fichiers Jacopo OS

`assets/v31-workspace.js`, `assets/v31-golden-gate.css` et `tests/v31-workspace.test.mjs` sont des ajouts originaux au projet Jacopo OS Portal. Ils n’introduisent aucune bibliothèque, police, ressource CDN, API distante ou dépendance d’exécution supplémentaire. Le moteur s’appuie sur les modules Jacopo déjà présents, les API JavaScript/ECMAScript natives et `node:test` pour les tests. Les licences et crédits des ressources historiques restent inchangés.


## Jacopo OS Portal V32 — nouveaux fichiers

`assets/v32-workspace.js`, `assets/v32-golden-gate.css` et `tests/v32-workspace.test.mjs` sont des ajouts originaux au projet. Ils utilisent les API JavaScript/ECMAScript natives et les modules Jacopo déjà présents ; les tests s’appuient sur `node:test` et `node:assert/strict`. La V32 n’ajoute aucune bibliothèque tierce, police, CDN, API distante, permission OAuth, scope Google Drive ou service payant. Les conversions XLSX réutilisent SheetJS Community Edition déjà référencé dans cette notice. Les licences et crédits historiques restent inchangés.


## Jacopo OS Portal V33 — nouveaux fichiers

`assets/v33-workspace.js`, `assets/v33-golden-gate.css`, `tests/v33-workspace.test.mjs` et `tests/v33-integration.test.mjs` sont des ajouts originaux. Le moteur V33 utilise les API JavaScript natives (`Date`, arithmétique numérique et `Intl.Segmenter` avec solution de repli) et les modules Jacopo déjà présents ; les tests reposent sur `node:test`, `node:assert/strict` et `node:fs` intégrés à Node.js. La V33 n’ajoute aucune bibliothèque tierce, police, CDN, API distante, permission OAuth, scope Google Drive ou service payant. Les conversions XLSX s’appuient sur SheetJS Community Edition déjà référencé dans cette notice. Les licences et crédits historiques restent inchangés.


## Jacopo OS Portal V34 — nouveaux fichiers et licences

`assets/v34-workspace.js`, `assets/v34-golden-gate.css`, `tests/v34-workspace.test.mjs` et `tests/v34-integration.test.mjs` sont des ajouts originaux du projet. Les dix fonctions texte (`MAJUSCULE`, `MINUSCULE`, `SUPPRESPACE`, `NBCAR`, `GAUCHE`, `DROITE`, `STXT`, `CHERCHE`, `TROUVE`, `SUBSTITUE`) utilisent JavaScript natif et s'appuient sur le moteur de formules local Jacopo V33. La V34 n'ajoute aucune bibliothèque tierce, police, CDN, API distante, permission OAuth, scope Google Drive ou service payant. Les tests utilisent uniquement `node:test`, `node:assert/strict`, `node:fs/promises` et `node:url`, intégrés à Node.js. Les crédits et licences des dépendances antérieures restent inchangés.


## Jacopo OS Portal V35 — nouveaux fichiers et licences

`assets/v35-workspace.js`, `assets/v35-golden-gate.css`, `tests/v35-workspace.test.mjs` et `tests/v35-integration.test.mjs` sont des ajouts originaux Jacopo OS. Les outils de plage utilisent les API JavaScript natives (`Blob`, `URL`, presse-papiers du navigateur et DOM) ainsi que l’API `fillRange` du classeur déjà présente. Aucun paquet, CDN, police, API distante, permission OAuth, scope Google Drive ou service payant supplémentaire n’est ajouté. Les tests s’appuient sur les modules intégrés `node:test`, `node:assert/strict` et `node:fs/promises`. Les bibliothèques et licences héritées restent inchangées.

## Ajouts V36

- `assets/v36-workspace.js`, `assets/v36-golden-gate.css` et `tests/v36-workspace.test.mjs` sont des créations originales de Jacopo OS. Le tri avancé utilise les fonctions JavaScript natives (`Array`, `Intl.Collator`, `Date`, `Number`) et le moteur de classeur existant.
- La V36 n’ajoute aucune bibliothèque tierce, police, CDN, API distante, clé, permission OAuth, scope Google Drive ou service payant.
- Les tests V36 utilisent uniquement `node:test`, `node:assert/strict` et les modules Node intégrés.


## Jacopo OS Portal V38 — filtres avancés du Tableur

`assets/v38-workspace.js`, `assets/v38-golden-gate.css`, `tests/v38-workspace.test.mjs` et `tests/v38-integration.test.mjs` sont des ajouts originaux Jacopo OS. Les filtres utilisent les API JavaScript natives (`Array`, `Set`, `String`, `Intl.Collator`) et réutilisent les analyseurs numériques et calendaires locaux de `assets/v36-workspace.js`. Aucun paquet, CDN, police, icône distante, API externe, permission OAuth, scope Google Drive ou service payant supplémentaire n’est ajouté. Les tests utilisent `node:test`, `node:assert/strict`, `node:fs/promises`, `node:url` et `node:crypto`, modules intégrés à Node.js. Les notices, licences et crédits historiques V12–V37 sont conservés sans retrait.
La V38 n’ajoute aucune bibliothèque tierce, aucun CDN, aucun service distant et aucune dépendance d’exécution supplémentaire.


## Jacopo OS Portal V41

Le bureau (`os/`), les icônes d'apps (`assets/icons/apps/`, dessinées par `tools/make_icons.py`), l'adaptateur (`studio/host.js`, `studio/studio.css`) et les tests sont des créations originales du projet. Aucune bibliothèque, police ou icône tierce n'est ajoutée. Les anciennes polices Google Fonts ne sont plus chargées. Les bibliothèques des apps Studio gardent leurs versions et licences indiquées plus haut. Les fonds d'écran gardent leurs crédits (`assets/wallpapers/CREDITS.md`).

Mise à jour bureautique : l'export du Tableur utilise xlsx-js-style 1.2.0 (Apache License 2.0, https://github.com/gitbrent/xlsx-js-style), chargé à la demande depuis jsDelivr. Les lecteurs DOCX et PPTX (`studio/office/docx.js`, `pptx.js`, `zip.js`) et le ruban sont des ajouts originaux.
