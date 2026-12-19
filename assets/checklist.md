# Jacopo OS Portal V13 — auto-contrôle et validation de publication

## Méthode et périmètre

Cette checklist sépare les contrôles réellement exécutés sur le dossier V13 des essais qui exigent un navigateur graphique, les identifiants Google de Gabriel ou le domaine HTTPS publié. La validation de syntaxe et les tests Node ne certifient pas un parcours graphique, OAuth ou cloud.

## Contrôles automatisés exécutés sur la V13

- [x] Archive V12 fournie extraite ; 60 fichiers d'origine conservés. Trois fichiers V13 ajoutés : `assets/v13-workspace.js`, `assets/v13-golden-gate.css` et `tests/v13-workspace.test.mjs` (63 fichiers finaux).
- [x] `node --check` exécuté séparément sur les 9 fichiers JavaScript/ESM : `app.js`, `assets/gg-wallpaper.js`, `assets/gg-window-drag.js`, `assets/v12-document-formats.js`, `assets/v13-workspace.js`, `firebase-config.js`, `google-drive-config.js`, `service-worker.js` et le test `.mjs` de Node (9 fichiers au total, dont 8 `.js` et 1 `.mjs`).
- [x] `node --test tests/v13-workspace.test.mjs` : 16 tests, 16 réussis, 0 échec.
- [x] Tests couvrant les métadonnées XLSX V13 et leur lecture V1/V12, la validation des styles, le moteur de formules, les références cycliques, le rejet des expressions hostiles, la conversion des noms de fonctions, le format `.jbook.json`, les projets `.jdeck.json` V1/V2 et les sous-titres V12/V13.
- [x] Amélioration du convertisseur de formules XLSX : remplacement des noms de fonctions hors chaînes textuelles uniquement ; séparateurs `;` convertis sans altérer les chaînes littérales.
- [x] Recherche de déclarations de fonctions nommées en double dans `app.js` et les modules V13 : aucun doublon trouvé.
- [x] Toutes les références locales `import`/`script`/`link` utilisées par l'application sont résolues dans l'archive.
- [x] Les références de cache de ressources actives utilisent `v=13.0` ; Service Worker `jacopo-os-v13-shell`.
- [x] Shell du Service Worker : 55 ressources locales référencées, toutes présentes dans l'archive.
- [x] Manifeste PWA parsé comme JSON ; les 3 icônes référencées existent.
- [x] 6 feuilles CSS analysées avec tinycss2 ; aucune erreur de parsing.
- [x] `index.html` et `privacy.html` parsés ; aucun identifiant dupliqué, aucune ressource locale HTML manquante.
- [x] Aucun `\\n` littéral parasite dans HTML/CSS/JSON ; les séquences `\n` dans JavaScript sont des échappements intentionnels pour générer les retours à la ligne des exports.
- [x] Dock explicitement forcé en bas par le code de finition V13 ; aucun contrôle de position du Dock ajouté.
- [x] `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` comparés octet par octet à l'archive V12 fournie : 4/4 identiques.
- [x] Les 63 fichiers finaux ont été comptés et l'archive ZIP a passé le test d'intégrité.

## Fonctions V13 vérifiées par tests unitaires

- [x] Métadonnées Tableur V13 : validations, règles conditionnelles, styles de cellule et gel de première colonne encodés/décodés.
- [x] Lecture de métadonnées V1/V12 sans perte des validations/règles présentes.
- [x] Styles non sûrs ignorés ; limites de taille des projets vérifiées.
- [x] Moteur de formules : arithmétique, références A1, plages, fonctions conditionnelles, fonctions texte/logiques/mathématiques, division par zéro, références cycliques et rejet d'expressions arbitraires.
- [x] Export des noms de fonctions françaises vers les fonctions XLSX, sans modifier les chaînes littérales contenant ces noms ou des points-virgules.
- [x] Projet `.jbook.json` : validation et normalisation des classeurs multi-feuilles.
- [x] Présentation : normalisation des projets V1/V2 vers V3, transitions et notes conservées, valeur inconnue ramenée à une transition sûre.
- [x] Vidéo : normalisation des sous-titres sous forme de tableau V12 ou objet V13, ordre chronologique et limites de 100 entrées.

## Tests manuels P0 — identité, connexion et données

- [ ] Déployer sur HTTPS ; tester Firebase Auth Google, retour au bureau après rafraîchissement et reconnexion.
- [ ] Utiliser deux comptes Firebase distincts ; vérifier l'isolation des préférences, widgets, favoris, notes, sous-titres, applications installées et fichiers.
- [ ] Vérifier Firestore `users/{uid}`, l'emplacement `settings/preferences`, Google Drive `drive.file`, le dossier « Jacopo OS Portal » et l'ouverture des anciens fichiers.
- [ ] Confirmer que les mots de passe locaux créés en V8/V9/V10/V11/V12 restent reconnus, que le déverrouillage fonctionne et que la récupération Google reste disponible.

## Tests manuels P1 — Jacopo Tableur

- [ ] Importer un XLSX multi-feuilles contenant des formules, formats et dates ; comparer les valeurs après import.
- [ ] Appliquer des validations nombre, date ISO et liste ; entrer des valeurs valides et invalides.
- [ ] Créer des règles `>=`, `<=` et `contient` sur différentes feuilles ; vérifier leur application après changement d'onglet.
- [ ] Geler/dégeler la première colonne, enregistrer dans Drive, fermer puis rouvrir le classeur.
- [ ] Exporter XLSX puis réimporter dans Jacopo ; vérifier la feuille `__JACOPO_META` et le rétablissement des validations, conditions et styles Jacopo.
- [ ] Exporter/importer `.jbook.json` depuis le bouton du Tableur ; vérifier plusieurs feuilles, données, validations, conditions, styles et état du gel. Placer également un fichier `.jbook.json` dans Finder et vérifier son ouverture directe.
- [ ] Ouvrir XLSX dans Excel/LibreOffice : la feuille technique Jacopo peut être conservée masquée, mais ses métadonnées ne deviennent pas des règles natives Excel.
- [ ] Tester les fonctions `SOMME.SI`, `NB.SI`, `MOYENNE.SI`, fonctions textuelles, logiques, références et gestion d'erreur.

## Tests manuels P1 — Présentation et Vidéo

- [ ] Ouvrir un ancien `.jdeck.json` V1/V2 ; vérifier diapositives, images, thèmes, notes et transitions.
- [ ] Créer une présentation, définir les transitions, enregistrer/réouvrir `.jdeck.json` V3 et exporter PPTX.
- [ ] Importer un SRT de plusieurs entrées ; ajouter, modifier, sélectionner et supprimer des sous-titres.
- [ ] Tester les horaires, l'aperçu temporel, l'enregistrement Firestore, le rechargement et l'export SRT dans VLC ou un éditeur SRT.
- [ ] Vérifier que le SRT reste séparé et n'est pas présenté comme incrusté dans la vidéo.

## Tests manuels P1 — autres logiciels

- [ ] Texte : styles, tableaux, images, marqueur de saut de page, export DOCX/HTML/TXT/Markdown et réouverture.
- [ ] PDF : recherche, miniatures, annotations, impression, fusion locale de plusieurs PDF et limites de taille.
- [ ] Studio Photo/Dessin : calques raster, opacité, visibilité, historique, import, export aplati et sauvegarde Drive.
- [ ] Traducteur : MyMemory, gestion d'erreur réseau, export TXT et information de confidentialité ; ne pas soumettre de données sensibles.
- [ ] Finder/Navigateur : onglets, recherche, favoris, historique, liens intégrés et ouverture externe des sites qui bloquent les iframes.
- [ ] Notes : export Markdown ; vérifier les accents et les retours à la ligne.
- [ ] Shop : export JSON du catalogue, installations et versions d'applications.
- [ ] Photos : exporter le catalogue CSV et confirmer qu'il s'agit de métadonnées, pas des images binaires.
- [ ] Musique : exporter M3U et vérifier que les fichiers médias restent disponibles séparément.
- [ ] Calendrier/Rappels : tester les exports ICS/CSV existants.
- [ ] Météo, Horloge, Calculatrice, Portefeuille, Réglages, Corbeille : tester chaque commande visible et les états sans réseau/permission.

## Tests manuels P2 — bureau, accessibilité et performance

- [ ] Barre de menus, Dock, widgets, notifications, fenêtres et écrans connexion/verrouillage en thèmes clair/sombre et avec fonds contrastés.
- [ ] Contraste renforcé et transparence réduite : vérifier que les commandes restent visibles et les contenus lisibles.
- [ ] Réduction des animations : vérifier que les déplacements et transitions non essentiels sont réduits ou supprimés.
- [ ] Navigation clavier complète, focus visible, libellés accessibles, Tab/Entrée/Espace et raccourcis.
- [ ] Comparer Chromium, Firefox et Safari : filtres, Canvas, PDF.js, MediaRecorder, presse-papiers et PWA.
- [ ] Mesurer les FPS, la consommation mémoire et les longues tâches sur le Mac cible ; 60 FPS est un objectif, pas une certification de cette archive.
- [ ] Après publication, contrôler la console, les requêtes CDN, les erreurs réseau, le Service Worker et le cache `jacopo-os-v13-shell`.

## Limites de certification

- Les contrôles locaux confirment la syntaxe, les tests unitaires du module formats, les références statiques, les ressources et la conservation des configurations ; ils ne simulent pas une connexion Google, une session Firestore ni les interactions graphiques en production.
- `__JACOPO_META` et `.jbook.json` sont des formats de persistance propres à Jacopo. Excel/LibreOffice ne transforment pas automatiquement les métadonnées en règles natives de validation/mise en forme conditionnelle.
- Le CSV ne stocke pas plusieurs feuilles ni les styles/règles Jacopo.
- Les transitions restent dans le projet `.jdeck.json` V3 et le diaporama web ; elles ne sont pas des animations PPTX natives.
- Les sous-titres sont synchronisés dans les préférences personnelles via le champ historique `v12VideoCaptionProjects` et exportés en SRT ; ils ne sont pas incrustés dans la vidéo.
- Les performances, codecs, API matériel et fonctions cloud dépendent du navigateur, du compte et du domaine de publication.
