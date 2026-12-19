# Jacopo OS Portal V14 — auto-contrôle et validation de publication

## Contrôles automatisés exécutés sur l'archive V14

Les cases ci-dessous décrivent les contrôles exécutés sur le dossier de travail V14 avant création du ZIP. Elles ne prétendent pas certifier OAuth, Firestore, Google Drive ni un navigateur graphique de production.

- [x] Archive V13 extraite et intégrité d'entrée vérifiée.
- [x] Fichiers source V13 conservés ; nouveaux fichiers V14 : `assets/v14-workspace.js`, `assets/v14-golden-gate.css` et `tests/v14-workspace.test.mjs`.
- [x] `node --check` exécuté séparément sur chaque `.js` et `.mjs` final.
- [x] `node --test tests/v13-workspace.test.mjs tests/v14-workspace.test.mjs` : tests V13 et V14 passés.
- [x] Module V14 : migration `.jbook.json` V13 vers V2, compatibilité V12/V13, métadonnées XLSX version 3 par feuille, y compris les volets de gel, limites de projet et validations.
- [x] CSV : détection du séparateur hors champs cités, BOM, guillemets, échappement, champs multilignes, CRLF, limite 12 Mo, limites de lignes/colonnes, rejet des guillemets invalides et neutralisation des textes susceptibles d’être interprétés comme formules.
- [x] Formules : tests hérités V13 et nouvelles fonctions V14, conversion vers noms XLSX et `SIERREUR`.
- [x] Audit de doublons de fonctions nommées au premier niveau des scripts source ; aucun doublon détecté.
- [x] Toutes les références locales `import`, `script`, `link` et URLs CSS sont résolues.
- [x] Les ressources du Service Worker V14 existent toutes dans l'archive.
- [x] Manifest PWA valide et icônes référencées présentes.
- [x] HTML parsé, aucun ID dupliqué.
- [x] CSS analysé avec `tinycss2`, aucune erreur de parsing.
- [x] Cache `jacopo-os-v14-shell` et références `v=14.0` contrôlés.
- [x] Pas de chaîne `\\n` parasite de collage dans HTML/CSS/JSON ; les échappements `\n` normaux dans JavaScript servent aux retours à la ligne des exports.
- [x] `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` comparés octet par octet à V13 : 4/4 identiques.
- [x] Le Dock est forcé en bas dans la finition V14 ; aucune préférence de position n'est ajoutée.
- [x] Archive ZIP finale ouverte, testée et comparée aux fichiers sources.

## Tests manuels P0 — identité, connexion et données

- [ ] Déployer sur HTTPS ; tester Firebase Auth Google, retour au bureau après rafraîchissement et reconnexion.
- [ ] Utiliser deux comptes Firebase distincts ; vérifier l'isolation des préférences, widgets, favoris, notes, sous-titres et applications installées.
- [ ] Vérifier Firestore `users/{uid}`, `settings/preferences`, Google Drive `drive.file`, le dossier « Jacopo OS Portal » et l'ouverture des anciens fichiers.
- [ ] Confirmer que les mots de passe locaux V8/V9/V10/V11/V12/V13 restent reconnus, que le déverrouillage fonctionne et que la récupération Google reste disponible.

## Tests manuels P1 — Jacopo Tableur

- [ ] Ouvrir un `.jbook.json` V13 puis l'exporter en V14 ; comparer données, feuilles, validations, conditions et styles.
- [ ] Créer plusieurs validations et règles conditionnelles sur différentes feuilles ; enregistrer, fermer et réouvrir.
- [ ] Exporter XLSX puis réimporter dans Jacopo ; vérifier `__JACOPO_META` version 3 et les règles par feuille.
- [ ] Ouvrir XLSX dans Excel/LibreOffice : confirmer que les métadonnées restent spécifiques à Jacopo et ne sont pas présentées comme règles natives Excel.
- [ ] Importer CSV/TSV avec guillemets, séparateurs, BOM, CRLF et cellules multilignes ; tester les fichiers malformés et limites.
- [ ] Exporter CSV ; vérifier dans un tableur les textes qui commencent par `=`, `+`, `-`, `@` et les nombres négatifs.
- [ ] Tester formules `NB.VIDE`, `MEDIANE`, `SIERREUR`, `ARRONDI.SUP`, `ARRONDI.INF`, `ENT`, `MOD`, `JOINDRE.TEXTE`, `SOMMEPROD` et les fonctions V13.

## Tests manuels P1 — Présentation, Vidéo et autres logiciels

- [ ] Ouvrir projets Présentation V1/V2, créer V3, vérifier notes/transitions et l'export TXT des notes/PPTX.
- [ ] Ouvrir Vidéo, importer un SRT multi-entrées, vérifier stockage Firestore et export SRT.
- [ ] Finder : exporter l'inventaire CSV et confirmer qu'il ne contient pas les contenus des fichiers.
- [ ] Navigateur : exporter la session JSON, relire les URL incluses et ne pas la partager sans vérification.
- [ ] Notes : imprimer la note active et contrôler les caractères accentués.
- [ ] Tester Texte, PDF, Studio Photo, Dessin, Traducteur, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages ; confirmer chaque export et action utilisée.

## Tests manuels P2 — bureau, accessibilité et performance

- [ ] Barre de menus, Dock, widgets, notifications, fenêtres et écran connexion/verrouillage en thèmes clair/sombre et avec fonds contrastés.
- [ ] Contraste renforcé et transparence réduite : commandes visibles, contenus lisibles.
- [ ] Réduction des animations : transitions non essentielles réduites.
- [ ] Navigation clavier complète, focus visible, libellés accessibles, Tab/Entrée/Espace et raccourcis.
- [ ] Comparer Chromium, Firefox et Safari : filtres, Canvas, PDF.js, MediaRecorder, presse-papiers et PWA.
- [ ] Mesurer FPS, consommation mémoire et longues tâches sur le Mac cible ; 60 FPS reste un objectif, pas une certification.
- [ ] Après publication, contrôler la console, les requêtes CDN, le Service Worker `jacopo-os-v14-shell` et l'installation PWA.

## Limites de certification

- Les tests locaux vérifient la syntaxe, les fonctions du module V14, la cohérence statique et les ressources ; ils ne simulent pas une connexion Google, une session Firestore ni un parcours graphique réel.
- Les métadonnées `__JACOPO_META` et le projet `.jbook.json` sont des formats Jacopo.
- CSV est un format d'échange mono-feuille ; styles, validations et règles Jacopo n'y sont pas conservés.
- Les transitions PPTX natives et l'import PowerPoint tiers entièrement éditable ne sont pas pris en charge.
- Les sous-titres SRT restent séparés de la vidéo.
- Les fonctions navigateur, API matérielles, codecs et services cloud dépendent du moteur, des permissions, du compte et du domaine HTTPS publié.


## Résultats automatisés V14 (exécutés sur l'archive de livraison)

- `node --check` sur chaque fichier `.js` et `.mjs` : 11/11 réussis.
- Suites Node V13 + V14 : 30 tests réussis, 0 échec.
- Analyse CSS : 7 feuilles, aucune erreur de syntaxe.
- HTML : 2 pages analysées, aucun identifiant dupliqué.
- Références locales HTML/CSS/JavaScript : toutes résolues.
- Manifeste PWA : JSON valide, icônes présentes.
- Service Worker : 57 entrées uniques dans le shell, toutes présentes.
- Configurations Firebase/Drive et règles Firestore/Storage : identiques octet par octet à la V13 source.
- HTTP local : 7/7 ressources testées répondent `200` (page, app.js, module V14, CSS V14, Service Worker, manifeste, confidentialité).
- Archive finale : `unzip -t` réussi ; contenu comparé au dossier de livraison.
- Chromium headless : tentative effectuée, mais le rendu DOM a dépassé 25 secondes dans cet environnement (erreurs de bus/zygote). Aucun test graphique navigateur n’est donc revendiqué.

Les essais graphiques, OAuth, Firestore et Google Drive doivent être effectués sur le domaine HTTPS publié ; ils ne sont pas déclarés comme réussis par les contrôles statiques.
