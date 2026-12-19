# Checklist V10 — auto-contrôle et validation de publication

## Statut de livraison

Cette archive a fait l'objet de contrôles statiques locaux. Les tests OAuth, Firestore, Google Drive, le rendu graphique réel et les codecs ne peuvent pas être certifiés sans exécuter le site publié avec les comptes et navigateurs cibles. Une case [ ] ci-dessous signifie que le test reste à réaliser en environnement de publication ; elle n'est pas considérée comme réussie.

## Contrôles statiques réellement exécutés

- [x] Extraction de l'archive V9 complète : 55 fichiers sources, aucun fichier original manquant dans la V10.
- [x] 2 nouveaux fichiers : `assets/v10-golden-gate.css` et `assets/icons/apps/jacopo-pack.svg`.
- [x] Les 6 fichiers JavaScript locaux passent `node --check`.
- [x] Analyse syntaxique TypeScript des 6 scripts : aucune erreur de parsing.
- [x] Analyse des déclarations de fonctions de premier niveau dans les 6 scripts : aucun doublon de nom détecté.
- [x] Les 3 feuilles CSS sont analysées par tinycss2 sans erreur de parsing.
- [x] `index.html` et `privacy.html` : aucun ID dupliqué et aucune référence locale `href`, `src` ou `poster` manquante.
- [x] Le manifeste PWA est du JSON valide et ses 3 icônes existent.
- [x] Le Service Worker V10 contient 50 références locales dans son shell ; toutes les ressources existent.
- [x] Aucun cache `v=9.0` ou `jacopo-os-v9-shell` ne subsiste dans les sources web versionnées.
- [x] Les ressources de l'application et du Service Worker sont estampillées `v=10.0` ; nom de cache `jacopo-os-v10-shell`.
- [x] Les 25 icônes SVG d'applications, dont l'icône du Pack, existent ; les 5 fonds d'écran JPEG et leurs miniatures sont présents.
- [x] `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont identiques octet par octet aux fichiers de V9.
- [x] Les 4 fichiers de configuration et règles sont préservés ; aucune configuration Firebase/Drive n'a été remplacée.
- [x] Le lien vers `assets/v10-golden-gate.css` est après `styles.css`, afin que les règles V10 puissent effectivement les surcharger.
- [x] Les surfaces de travail de la suite V10 utilisent des arrière-plans opaques ; le verre est réservé aux commandes, outils, sidebars et panneaux de navigation.
- [x] Le panneau de connexion n'utilise plus la classe `.glass` réfractante.
- [x] Le Dock est forcé en bas par le polissage V10 et n'expose aucun réglage de position.
- [x] Les logos locaux sont injectés dans les icônes du bureau, Dock, Launchpad, Shop, Spotlight et fenêtres lorsque les vues correspondantes sont montées.
- [x] Tableur et Présentation V10 sont raccordés aux dispatchers du Pack via `v6RenderSheet` et `v6RenderSlides`.
- [x] Tests isolés des formules du Tableur : SOMME, MOYENNE, MIN, MAX, NB, NBVAL, PRODUIT, ARRONDI, SI, références A1 et rejet d’une expression non autorisée.
- [x] Le Tableur conserve les valeurs numériques à l'import (`raw:true`), les formules A1 reconnues et les feuilles importées lors de l'export XLSX.
- [x] Les projets Présentation `.jdeck.json` ont un chemin de sauvegarde/réouverture Jacopo et un export PPTX.
- [x] Les exports Calendrier ICS, Rappels CSV et Portefeuille CSV n'incluent pas de données de paiement sensibles (numéro complet, CVV ou PIN).
- [x] L'archive source V9 est la base : aucune suppression de fichier original.

## Validation fonctionnelle sur le site publié

### P0 — identité, données et continuité

- [ ] Se connecter avec Google ; vérifier le retour au bureau après rafraîchissement.
- [ ] Tester deux comptes distincts et confirmer l'isolation des préférences, widgets, historique, notes, fichiers et applications installées.
- [ ] Tester un compte avec verrou V8/V9 existant : bon mot de passe par bouton et Entrée, sans doubles soumissions ; mauvais mot de passe ; retirer/changer le mot de passe ; verrouillage au démarrage.
- [ ] Simuler un vérificateur de verrou corrompu sur un compte de test et vérifier la récupération Google du même UID.
- [ ] Enregistrer et rouvrir dans Drive un document, un classeur multi-feuilles et un projet `.jdeck.json`.
- [ ] Vérifier que les fichiers Drive restent dans le dossier « Jacopo OS Portal » et que le scope `drive.file` reste suffisant.

### P1 — bureau et applications

- [ ] Contrôler contraste de la barre des menus sur fonds clairs/sombres et dans les deux thèmes.
- [ ] Tester menus par clic, navigation au survol, Échap et raccourcis clavier.
- [ ] Tester Dock : ajouter, retirer, réordonner, clic droit, ouverture, réduction, dépôt sur application et corbeille.
- [ ] Ouvrir puis redimensionner des fenêtres avec les 8 poignées, tuiler, réduire, restaurer, fermer et recharger pour vérifier la géométrie.
- [ ] Ajouter, retirer, déplacer et redimensionner les widgets ; vérifier la synchronisation entre sessions.
- [ ] Finder : favoris, onglets, récents, tri, filtre/recherche, Quick Look, renommage, corbeille, restauration, téléchargement et dépôt vers application.
- [ ] Spotlight et Launchpad : rechercher chaque application installée, naviguer au clavier et lancer les résultats.
- [ ] Tableur : ouvrir un XLSX multi-feuilles ; vérifier valeurs numériques/formules/formats numériques ; ajouter/renommer une feuille ; modifier cellule ; coller TSV ; annuler/rétablir ; trier/filtrer ; graphique ; export XLSX et CSV ; réouvrir le fichier exporté.
- [ ] Présentation : ajouter, dupliquer, supprimer et réordonner des diapositives ; thèmes, layouts, notes et image ; enregistrer/réouvrir `.jdeck.json` depuis Drive et local ; exporter PPTX et ouvrir dans une suite bureautique ; impression PDF et diaporama.
- [ ] Texte : modifier, rechercher/remplacer, sommaire, sauvegarder DOCX et exporter HTML/Markdown/TXT.
- [ ] PDF : charger un PDF multi-page, naviguer, zoomer, annoter/exporter et imprimer la page actuelle.
- [ ] Studio Photo : importer, modifier, annuler/rétablir, exporter PNG/JPG et sauvegarder dans Drive.
- [ ] Jacopo Dessin : outils, annuler/rétablir, export PNG et sauvegarde Drive.
- [ ] Jacopo Vidéo : import multi-média, piste visuelle/audio/texte, aperçu, vitesse/filtre/volume, division et export selon MediaRecorder/codecs.
- [ ] Traducteur : appeler MyMemory, vérifier erreurs réseau/quota et historique ; ne pas envoyer de texte confidentiel.
- [ ] Navigateur : moteurs Google/DuckDuckGo/Bing/Ecosia, URL directe, onglets, retour/avance, rechargement, favoris/historique, liens iframe et ouverture externe.
- [ ] Notes, Photos, Musique, Calendrier, Rappels, Horloge, Météo, Calculatrice, Portefeuille, Shop, Réglages et Corbeille : tester chaque action visible et ses sauvegardes/export associés.

### P2 — rendu, accessibilité et performance

- [ ] Comparer Liquid Glass Chromium et fallback Safari/Firefox ; tester réduction de transparence et contraste renforcé.
- [ ] Vérifier les feux tricolores 12 px, états actifs/inactifs, symboles centrés, hover et libellés clavier.
- [ ] Activer la réduction du mouvement et confirmer que les animations non essentielles sont réduites.
- [ ] Tester uniquement les navigateurs réellement ciblés (Chrome/Edge, Firefox, Safari) : PWA, clipboard, fullscreen, iframe et MediaRecorder.
- [ ] Mesurer les FPS et les longues tâches sur l'appareil réel ; 60 FPS est un objectif d'animation, pas une mesure garantie dans cette livraison.
- [ ] Publier sous HTTPS, contrôler les erreurs console et réseau, puis confirmer l'activation du Service Worker `jacopo-os-v10-shell` après un rechargement.

## Limites de certification

- Les contrôles statiques ne valident pas la configuration des domaines OAuth/Firebase, les quotas Firestore/Drive, les règles déployées, ni la cohérence de comptes Google réels.
- L'intégration web ne peut pas remplacer les privilèges natifs de macOS, les fenêtres système, les extensions du navigateur ou le profil Chrome.
- Un site tiers peut interdire l'iframe avec CSP/X-Frame-Options ; le navigateur Jacopo ne contourne pas cette protection.
- L'effet de réfraction dépend du moteur ; le fallback utilise le verre dépoli CSS.
- La vidéo dépend de MediaRecorder et des codecs ; l'export MP4 n'est pas garanti et la piste audio séparée n'est pas mixée dans la composition exportée.
- Les formats de cellule numériques XLSX sont exportés ; les couleurs/remplissages et le gras appliqués dans la grille V10 ne sont pas inclus dans le fichier XLSX.
- La grille de Tableur affiche au maximum 100 lignes et 26 colonnes à la fois ; les autres données importées restent conservées dans le modèle de classeur/export.
- Présentation ne réimporte pas encore le contenu des PPTX tiers en objets éditables Jacopo ; le format de projet réouvrable est `.jdeck.json`.
