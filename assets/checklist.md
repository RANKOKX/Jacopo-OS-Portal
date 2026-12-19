# Jacopo OS Portal V15 — auto-contrôle et validation de publication

## Contrôles automatisés exécutés sur le dossier final V15

Ces vérifications ont été exécutées sur les fichiers préparés pour l'archive V15. Elles ne certifient pas un parcours graphique réel, OAuth, Firestore ou Google Drive en production.

- [x] Archive source `jacopo-os-portal-v14-current.zip` ouverte ; test ZIP de l'entrée réussi.
- [x] 66 fichiers source V14 présents ; aucun fichier source supprimé.
- [x] 3 nouveaux fichiers V15 : `assets/v15-workspace.js`, `assets/v15-golden-gate.css`, `tests/v15-workspace.test.mjs`.
- [x] Total du répertoire final : 69 fichiers.
- [x] `node --check` exécuté séparément sur les 13 fichiers `.js` et `.mjs` : 13/13 réussis.
- [x] `node --test tests/*.test.mjs` : 42 tests réussis, 0 échec, 0 test ignoré.
- [x] Aucun doublon de nom dans les déclarations de fonctions nommées de premier niveau détecté par le contrôle statique.
- [x] Aucun `eval`, `new Function` ou `Function(` dans les modules d'évaluation de formules V13/V15 ; les tests rejettent les expressions hostiles.
- [x] Module V15 : cinq opérateurs de règles conditionnelles autorisés, couleurs hexadécimales vérifiées, 8 règles maximum par feuille, normalisation bornée à 60 feuilles.
- [x] Tableur : extension de métadonnées XLSX V15 ; les données V14 restent dans le blob ; lecture tolérante lorsque l'extension V15 manque ou est invalide.
- [x] Tableur : projets `.jbook.json` V3 avec `metadataV15.conditionalRulesBySheet`, migration et compatibilité avec les projets antérieurs testées.
- [x] Présentation : normaliseur de projet V4 raccordé aux parcours sauvegarde Drive, import et export local ; transitions et notes conservées ; V1/V2/V3 acceptés par le normaliseur.
- [x] Vidéo : normaliseur V15 des sous-titres multi-entrées raccordé aux chemins de lecture et sauvegarde ; champ Firestore historique `v12VideoCaptionProjects` conservé.
- [x] Formules : tests des fonctions conditionnelles multi-critères, de texte, de recherche, de classement, de formats numériques, d'arrondi et de conversion vers les noms Excel.
- [x] Palette de commandes : raccourci `Ctrl/Cmd + Maj + P`, collecte uniquement les contrôles visibles/activés de la fenêtre active, exécution via le contrôle d'origine.
- [x] Analyse CSS avec `tinycss2` : 8 feuilles, aucune erreur de parsing des règles ou déclarations inspectées.
- [x] HTML : 2 pages analysées, aucun identifiant dupliqué.
- [x] Références locales `href`, `src`, imports JavaScript et URLs CSS : toutes résolues.
- [x] Manifeste PWA : JSON valide, 3 icônes référencées présentes.
- [x] Service Worker : 59 chemins uniques dans le shell, tous présents dans le répertoire.
- [x] Cache statique : `jacopo-os-v15-shell`, références applicatives `v=15.0`, aucune référence de cache active `v=14.0` dans les fichiers JS/HTML/CSS/JSON.
- [x] Dock : règle CSS finale impose `bottom: 13px`, `top: auto`, centrage horizontal et flexion en ligne, y compris si une ancienne classe gauche/droite subsiste ; aucune préférence de position gauche/droite/haut ajoutée.
- [x] Configurations Firebase/Google Drive et règles Firestore/Storage comparées octet par octet à la V14 source : 4/4 identiques.
- [x] Politique de confidentialité, README français, avis de licences et audit Golden Gate mis à jour en V15.

## Résultats des tests unitaires

- V13 : 16 tests réussis.
- V14 : 14 tests réussis.
- V15 : 12 tests réussis.
- Total : **42 tests réussis, 0 échec**.

Les tests V15 portent sur la sanitation et les limites des règles, leur évaluation, l'encodage/décodage XLSX, les blobs historiques/corrompus, la migration `.jbook.json`, la normalisation Présentation V4, les sous-titres et les fonctions de formule.

## Vérification de l'archive et du serveur local

À exécuter/répéter depuis la racine du dossier après extraction :

```bash
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --test tests/*.test.mjs
unzip -t ../Jacopo-OS-Portal-V15.zip
```

Un serveur HTTP local a servi en `200` les 8 URL testées : `/`, `/index.html`, `app.js?v=15.0`, le module V15, la feuille CSS V15, le Service Worker, le manifeste PWA et `privacy.html`.

## Tests de publication restant à effectuer

- [ ] Tester Firebase Authentication Google sur le domaine HTTPS final.
- [ ] Connecter deux comptes distincts et vérifier l'isolation des préférences, widgets, historique, applications installées et sous-titres.
- [ ] Tester la connexion Drive OAuth `drive.file`, le dossier « Jacopo OS Portal », l'import et la sauvegarde de fichiers.
- [ ] Ouvrir un `.jbook.json` V14, créer des règles sur plusieurs feuilles, exporter XLSX et `.jbook.json`, fermer puis réouvrir pour vérifier les règles et validations.
- [ ] Vérifier l'ouverture d'un XLSX contenant les métadonnées V14 et la restauration des règles V15.
- [ ] Ouvrir un `.jdeck.json` V1/V2/V3, enregistrer en V4, fermer/réouvrir et vérifier notes, images et transitions.
- [ ] Importer un SRT de plusieurs entrées, modifier les horaires, enregistrer dans Firestore, recharger, exporter puis vérifier le fichier avec un lecteur compatible.
- [ ] Tester la palette de commandes dans Tableur, Présentation, Texte, PDF et les autres fenêtres disposant d'une barre d'outils prise en charge ; vérifier que les actions masquées/désactivées ne sont pas proposées.
- [ ] Contrôler thèmes clair/sombre, contraste renforcé, transparence réduite, réduction des animations, navigation clavier et Dock sur plusieurs tailles d'écran.
- [ ] Tester la PWA HTTPS et vérifier que le cache `jacopo-os-v15-shell` remplace proprement le cache précédent.
- [ ] Mesurer les performances avec un gros classeur, un PDF de plusieurs pages, des images et une vidéo représentative.

## Limites du contrôle

- Le contrôle local ne simule pas OAuth, Firestore, Google Drive, les permissions réelles, les codecs média ou les interactions de l'utilisateur.
- Aucun test visuel graphique de bout en bout n'est déclaré réussi dans cet environnement.
- Les règles de mise en forme conditionnelle sont des métadonnées Jacopo, pas des règles Excel natives.
- Les transitions restent propres au diaporama web ; les sous-titres SRT restent séparés de la vidéo.
- 60 FPS ne sont pas certifiés ; la mesure doit être réalisée sur l'appareil cible.
