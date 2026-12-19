# Jacopo OS Portal V12 — auto-contrôle et validation de publication

## Statut et méthode

Cette checklist distingue les vérifications réellement exécutées sur l'archive V12 des essais nécessitant un vrai navigateur, les identifiants Google de Gabriel ou le domaine HTTPS publié. Un contrôle statique ne prouve pas qu'un parcours graphique ou une opération cloud fonctionne en production.

## Contrôles automatisés exécutés sur V12

- [x] Archive V11 fournie extraite ; 58 fichiers source conservés et 2 fichiers locaux V12 ajoutés (CSS et helpers formats ; 60 fichiers livrés).
- [x] `node --check` exécuté séparément sur les 7 fichiers JavaScript : `app.js`, `assets/gg-wallpaper.js`, `assets/gg-window-drag.js`, `assets/v12-document-formats.js`, `firebase-config.js`, `google-drive-config.js`, `service-worker.js` ; 7/7 réussis.
- [x] Analyse de `app.js` : 312 déclarations de fonction nommées ; aucune déclaration de premier niveau dupliquée détectée.
- [x] Références de cache `v=12.0` dans les imports, documents HTML, styles, manifeste et Service Worker ; aucune référence `v=11.0` ni ancien cache `jacopo-os-v11-shell` restant.
- [x] `index.html` charge `assets/v12-golden-gate.css?v=12.0` après les styles précédents ; `privacy.html` charge aussi la feuille V12.
- [x] Cache `jacopo-os-v12-shell` ; 53 entrées du shell vérifiées, toutes les ressources locales correspondantes existent, y compris le module formats importé statiquement.
- [x] Manifeste PWA parsé comme JSON ; les 3 icônes référencées sont présentes.
- [x] Les 5 feuilles CSS ont été analysées par tinycss2 ; aucune erreur de parsing.
- [x] `index.html` et `privacy.html` parsés ; 58 identifiants dans `index.html`, aucun doublon, aucune référence locale `script`, `link` ou `img` manquante.
- [x] Aucun `\\n` accidentel dans les fichiers HTML/CSS ; les séquences `\n` présentes dans JavaScript sont des échappements intentionnels pour produire des retours de ligne dans les exports TXT/SRT/CSV/M3U.
- [x] Présence du stockage XLSX Jacopo dans la feuille masquée `__JACOPO_META` et du code de lecture des métadonnées à l'ouverture.
- [x] Présentation : export du projet Jacopo en version 2 avec transitions déclarées ; le chargeur accepte toujours les projets de version 1.
- [x] Vidéo : éditeur multi-entrées, import SRT, validation des horaires, export SRT et sauvegarde des métadonnées dans `users/{uid}/settings/preferences` via `v12VideoCaptionProjects`.
- [x] Exports additionnels raccordés au rendu des applications : Notes TXT, catalogue Photos CSV (métadonnées), playlist Musique M3U, favoris Navigateur HTML.
- [x] 10 assertions Node exécutées sur `assets/v12-document-formats.js` : encodage/décodage métadonnées (y compris JSON corrompu et limite), formatage et parsing des timestamps SRT, import multi-lignes/CRLF/BOM, export chronologique et rejet des horaires invalides.
- [x] `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` comparés octet par octet à l'archive V11 fournie : 4/4 identiques.
- [x] Les 60 fichiers présents dans le dossier final ont été dénombrés après les ajouts V12.

## Vérifications manuelles prioritaires — P0 identité, connexion et données

- [ ] Déployer sur HTTPS ; tester Firebase Auth Google, retour au bureau après rafraîchissement et reconnexion.
- [ ] Utiliser deux comptes Firebase distincts ; vérifier l'isolation des préférences, widgets, favoris, notes, sous-titres, applications installées et fichiers.
- [ ] Vérifier Firestore `users/{uid}`, l'emplacement `settings/preferences`, Google Drive `drive.file`, le dossier « Jacopo OS Portal » et l'ouverture des anciens fichiers.
- [ ] Confirmer que les mots de passe locaux créés en V8/V9/V10/V11 restent reconnus, que le déverrouillage fonctionne et que la récupération Google reste disponible.

## Vérifications manuelles — P1 Jacopo Tableur

- [ ] Importer un XLSX multi-feuilles contenant des formats existants ; vérifier les valeurs, dates, formules et noms de feuilles.
- [ ] Appliquer des validations nombre, date ISO et liste ; entrer des valeurs valides et invalides.
- [ ] Créer une règle conditionnelle `>=`, `<=` et `contient` sur différentes feuilles.
- [ ] Exporter en XLSX, fermer/réouvrir le classeur dans Jacopo et vérifier que les règles sont restaurées depuis `__JACOPO_META`.
- [ ] Vérifier dans Excel/LibreOffice que la feuille `__JACOPO_META` est masquée, puis que les données métier et feuilles normales restent intactes.
- [ ] Vérifier CSV : seules les données de la feuille active sont exportables en CSV ; les règles Jacopo ne sont pas un standard CSV et ne s'y conservent pas.
- [ ] Tester formules, tri, filtres, graphiques, gel de colonne, recherche, annuler/rétablir et sauvegarde Drive.

## Vérifications manuelles — P1 Jacopo Présentation

- [ ] Ouvrir un ancien `.jdeck.json` V1 ; contrôler titres, images, thèmes, notes et transitions.
- [ ] Créer une nouvelle présentation ; choisir une transition différente par diapositive ; exporter et réouvrir le projet V2.
- [ ] Sauvegarder dans Drive puis réouvrir depuis Finder ; vérifier les transitions après rechargement de page.
- [ ] Exporter le PPTX et l'ouvrir dans PowerPoint/LibreOffice. Les transitions du projet web Jacopo ne sont pas exportées comme animations PPTX.
- [ ] Vérifier l'impression PDF et la navigation clavier en diaporama.

## Vérifications manuelles — P1 Jacopo Vidéo

- [ ] Importer un SRT de plusieurs entrées ; contrôler le nombre d'éléments et les horaires.
- [ ] Ajouter, modifier, sélectionner et supprimer plusieurs sous-titres ; vérifier les contrôles de durée et le maximum de 100 entrées par projet.
- [ ] Lire et déplacer la tête de lecture ; vérifier l'affichage du sous-titre actif dans l'aperçu.
- [ ] Exporter en SRT ; réouvrir le fichier dans VLC ou un éditeur SRT et vérifier l'encodage/temps.
- [ ] Avec un fichier Drive, vérifier la synchronisation Firestore par ID Drive ; avec un fichier local, vérifier la clé basée sur nom/taille/date de modification.
- [ ] Vérifier que les sous-titres ne sont pas présentés comme incrustés dans la vidéo : le fichier SRT est un export séparé.
- [ ] Tester les codecs MediaRecorder du navigateur cible ; l'export MP4 n'est pas garanti.

## Vérifications manuelles — P1 autres applications

- [ ] Jacopo Texte : styles, tableaux, images, saut de page, export DOCX/HTML/TXT et réouverture.
- [ ] Jacopo PDF : recherche, miniatures, annotations, impression, fusion de plusieurs documents et taille limite.
- [ ] Studio Photo et Jacopo Dessin : calques, opacité, visibilité, historique, import, export aplati et sauvegarde Drive.
- [ ] Traducteur : MyMemory, gestion d'erreur réseau et avertissement de confidentialité ; ne pas soumettre de données sensibles.
- [ ] Finder et Navigateur : onglets, recherche, favoris, historique, liens intégrés et ouverture externe des sites qui bloquent les iframes.
- [ ] Notes : exporter TXT et vérifier accents/retours de ligne.
- [ ] Photos : exporter le catalogue CSV et confirmer qu'il s'agit de métadonnées, pas des images binaires.
- [ ] Musique : exporter M3U et vérifier que les fichiers médias sont présents à côté de la playlist.
- [ ] Calendrier et Rappels : tester leurs exports ICS/CSV existants.
- [ ] Météo, Horloge, Calculatrice, Portefeuille, Shop, Réglages, Corbeille : tester chaque commande visible et les états sans réseau/permission.

## Vérifications manuelles — P2 bureau, accessibilité et performance

- [ ] Barre de menus, Dock, widgets, notifications, fenêtres et écrans connexion/verrouillage en thèmes clair/sombre et avec fonds contrastés.
- [ ] Contraste renforcé et transparence réduite : vérifier que les commandes restent visibles et les contenus lisibles.
- [ ] Réduction des animations : vérifier que les déplacements et transitions non essentiels sont réduits ou supprimés.
- [ ] Navigation clavier complète, focus visible, libellés accessibles, Tab/Entrée/Espace et raccourcis.
- [ ] Comparer Chromium, Firefox et Safari : filtres, Canvas, PDF.js, MediaRecorder, clipboard et PWA.
- [ ] Mesurer les FPS, la consommation mémoire et les longues tâches sur le Mac cible ; 60 FPS est un objectif, pas une certification de cette archive.
- [ ] Après publication, contrôler la console, les requêtes CDN, les erreurs réseau, le Service Worker et le cache `jacopo-os-v12-shell`.

## Limites de certification

- La vérification locale confirme la syntaxe, les références statiques, les ressources et la conservation des fichiers de configuration ; elle ne simule pas la connexion Google ou une session Firestore réelle.
- La feuille `__JACOPO_META` est un format de persistance propre à Jacopo. Excel/LibreOffice peuvent conserver la feuille masquée, mais ne transforment pas automatiquement ces métadonnées en règles natives de validation/mise en forme conditionnelle.
- Le CSV ne stocke pas de métadonnées de règles ni plusieurs feuilles.
- Les transitions restent dans le projet `.jdeck.json` et le diaporama web ; elles ne sont pas des animations PPTX natives.
- Les sous-titres vidéo sont synchronisés séparément dans les préférences et exportés en SRT ; ils ne sont pas incrustés dans les exports vidéo.
- Les exports Photos CSV et Musique M3U décrivent les éléments ; ils ne contiennent pas les médias eux-mêmes.
- Les performances, les codecs, les API matériel et le fonctionnement cloud dépendent du navigateur, du compte et du domaine de publication.
