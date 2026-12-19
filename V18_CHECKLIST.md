# Jacopo OS Portal V18 — auto-contrôle de livraison

**Version :** 18.0.0  
**Base de travail :** `jacopo-os-portal-v17-current.zip` fournie avec le prompt V18.  
**Publication visée :** GitHub Pages, dépôt `RANKOKX/Jacopo-OS-Portal`.

## Vérifications réellement exécutées

- [x] Archive V17 ouverte et extraite ; les 78 fichiers d'origine sont tous présents dans le dossier V18. Aucun fichier source n'a été supprimé.
- [x] `node --check` sur les 19 fichiers `.js` et `.mjs` du projet : 19/19 sans erreur de syntaxe.
- [x] `node --test tests/*.test.mjs` : **72 tests réussis, 0 échec**. Répartition : V13 = 16, V14 = 14, V15 = 12, V16 = 8, V17 = 11, V18 = 11.
- [x] Les 11 tests V18 couvrent la version/cache, la recherche multi-termes, synonymes génériques, accents, ponctuation, faute d'une édition, exclusion des commandes désactivées, limites de résultats, étiquettes A–GR, calcul de pages 10 000 × 200 et rejet des CSV/TSV dépassant les limites.
- [x] Correctif découvert par test : le parseur CSV V14 vérifie désormais également la limite de lignes lorsque le dernier enregistrement ne se termine pas par un saut de ligne. Le cas 10 001 lignes sans terminaison est couvert par le test V18.
- [x] Parsing CSS des 11 feuilles locales avec `tinycss2` : 0 erreur.
- [x] Parsing HTML des deux pages statiques : 58 identifiants dans `index.html`, aucun doublon ; aucune cible locale `href`/`src` manquante dans `index.html` et `privacy.html`.
- [x] `manifest.webmanifest` validé en JSON.
- [x] 14 imports JavaScript locaux analysés : aucune cible manquante.
- [x] Service Worker : 65 entrées, 65 uniques, toutes les ressources locales référencées sont présentes.
- [x] Fichiers principaux actifs (`index.html`, `app.js`, `service-worker.js`, `manifest.webmanifest`, `privacy.html`) : aucune ancienne URL `?v=17.0` ou ancien cache `jacopo-os-v17-shell` détecté.
- [x] Serveur HTTP statique local : 10/10 réponses HTTP 200 pour la racine, les pages, le script principal, le module et CSS V18, le Service Worker, le manifeste et les deux configurations.
- [x] SHA-256 comparé directement à l'archive V17 pour `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` : les quatre fichiers sont identiques octet par octet.
- [x] Les fonds d'écran, leurs crédits, les icônes, le Pack, les widgets, les tests historiques, la PWA et les applications sont conservés. `privacy.html` est conservée ; seuls les libellés de version/cache ont été actualisés.
- [x] Le manifeste `V18_FILE_MANIFEST.txt` liste les chemins exacts et les SHA-256 des fichiers ; il exclut son propre hash pour éviter une référence circulaire.
- [x] L'archive finale est testée avec `unzip -t` et comparée au manifeste après sa création.

## Fichiers V18

**Ajoutés (5) :**

- `V18_CHECKLIST.md`
- `V18_FILE_MANIFEST.txt`
- `assets/v18-golden-gate.css`
- `assets/v18-workspace.js`
- `tests/v18-workspace.test.mjs`

**Modifiés (11) :**

- `README.md`
- `THIRD_PARTY_NOTICES.md`
- `hig-review.md`
- `app.js`
- `index.html`
- `manifest.webmanifest`
- `service-worker.js`
- `privacy.html`
- `assets/v14-workspace.js`
- `assets/v15-workspace.js`
- `assets/v16-workspace.js`

## Tests fonctionnels restant à effectuer sur navigateur et comptes réels

- [ ] Ouvrir la palette globale avec le bouton de la barre des menus et `Ctrl/Cmd + Maj + K`. Tester les recherches `Excel`, `PowerPoint`, `Word`, `reglages`, `calandrier`, `ouvrir excel`, `lancer tableur`, puis tester flèches, Entrée, Échap, Tab, Shift+Tab, clic extérieur et restitution du focus.
- [ ] Ouvrir une application, invoquer `Ctrl/Cmd + Maj + P`, parcourir les commandes de sa fenêtre et vérifier la navigation clavier/lecteur d'écran.
- [ ] Dans le Tableur, importer un CSV et un XLSX multi-feuilles puis accéder aux cellules A101, AA1 et GR10000 ; vérifier la pagination par boutons et les déplacements par Tab, Entrée et flèches.
- [ ] Tester le filtrage sur plusieurs pages, le tri, la modification après changement de page, l'annulation/rétablissement et le changement de feuille.
- [ ] Exporter un classeur paginé en XLSX, CSV et impression ; confirmer que les exports incluent toutes les lignes/colonnes, pas seulement la page affichée ; rouvrir le fichier exporté.
- [ ] Vérifier le refus explicite d'un XLSX dépassant 10 000 lignes ou 200 colonnes par feuille, d'un CSV/TSV dépassant les limites et d'un fichier dépassant les limites de cellules du parseur.
- [ ] Vérifier diagnostic version 18.0.0 avant et après ouverture d'applications, et confirmer qu'il ne contient aucun e-mail, UID, jeton OAuth, clé ou contenu de document.
- [ ] Vérifier thèmes clair/sombre, contraste renforcé, forced-colors, réduction des animations, fenêtre étroite et Dock en bas.
- [ ] Sur GitHub Pages en HTTPS, vérifier le Service Worker après mise à jour V18 et le démarrage du shell hors ligne.
- [ ] Avec deux comptes Google distincts, vérifier l'isolation Firestore `users/{uid}`, l'installation des applications et l'espace de fichiers personnel.
- [ ] Tester OAuth Google Drive avec le scope `drive.file` : création, lecture, sauvegarde et suppression de fichiers réels.
- [ ] Parcourir les 21 applications sur Safari, Chrome et Firefox et vérifier les exports, codecs, raccourcis et permissions propres à chaque navigateur.

## Limites du contrôle

- Le contrôle local réalisé ici est statique et automatisé : syntaxe, tests de fonctions pures, parsing, existence des ressources et réponses HTTP. Il ne pilote pas visuellement les fenêtres, les boutons ou les dialogues dans un navigateur.
- Aucun compte Google réel n'est connecté pour cette livraison ; OAuth, Firestore, règles distantes, isolation multi-utilisateur et opérations Drive n'ont pas été exercés.
- Aucun test de rendu visuel, de lecteur d'écran, de performance graphique ou de 60 FPS n'est certifié. Les styles V18 ont été analysés syntaxiquement, pas inspectés sur une capture d'écran.
- Le Tableur limite chaque feuille à 10 000 lignes × 200 colonnes. La grille affiche 100 × 26 cellules à la fois ; cette pagination réduit le DOM, mais ne garantit pas les performances sur tous les fichiers/appareils.
- Les fonctionnalités historiques des autres applications sont conservées ; elles n'ont pas toutes été réécrites en V18. Les limites de leurs formats, bibliothèques et codecs restent applicables.
- La PWA peut mettre en cache le shell statique, mais ne promet pas la synchronisation cloud hors ligne, l'accès Drive, Firebase, la météo, la traduction ni les dépendances CDN sans réseau.
