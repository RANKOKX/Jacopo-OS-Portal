# Jacopo OS Portal V17 — auto-contrôle de livraison

**Version :** 17.0.0  
**Base de travail :** `jacopo-os-portal-v16-current.zip` fournie avec le prompt V17.  
**Dossier contrôlé :** racine du projet extrait avant création du ZIP V17.

## Vérifications réellement exécutées

- [x] Archive V16 ouverte et extraite ; 73 fichiers source de la V16 présents avant ajout des trois nouveaux fichiers de code/tests et des deux documents de livraison.
- [x] `node --check` sur les 17 fichiers `.js` et `.mjs` du dossier : 17/17 sans erreur de syntaxe.
- [x] `node --test tests/*.test.mjs` : 61 tests réussis, 0 échec. Répartition : V13 = 16, V14 = 14, V15 = 12, V16 = 8, V17 = 11.
- [x] Tests V17 : catalogue des 21 applications, unicité des identifiants, normalisation et bornage des commandes, recherche sans accent, synonymes, classement, recherche multi-termes, exclusion des commandes désactivées et génération d'un diagnostic expurgé des identifiants personnels.
- [x] Parsing CSS récursif des 10 feuilles locales avec `tinycss2` : 0 erreur de règle ou déclaration.
- [x] Parsing HTML des 2 pages statiques : 58 identifiants dans `index.html`, aucun doublon ; aucune cible locale `href` / `src` manquante dans les deux pages.
- [x] 12 imports JavaScript locaux vérifiés sans cible manquante ; 62 entrées uniques du Service Worker, toutes présentes.
- [x] `manifest.webmanifest` validé en JSON et icônes référencées présentes.
- [x] SHA-256 comparé à la V16 source pour `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` : ces 4 fichiers restent identiques. `privacy.html` est conservée et seuls ses libellés de version/cache ont été actualisés en V17.
- [x] Manifeste final : liste exhaustive et SHA-256 de chaque fichier (sauf le manifeste lui-même, exclu de son propre hash pour éviter une référence circulaire).
- [x] Archive finale vérifiée par `unzip -t`, comparaison du nombre d'entrées et des sommes SHA-256 inscrites au manifeste.

## Tests fonctionnels nécessitant un navigateur / compte réel

- [ ] Ouvrir la palette avec le bouton de la barre des menus et `Ctrl/Cmd + Maj + K` ; essayer Échap, flèches, Entrée, clic extérieur et restitution du focus.
- [ ] Rechercher `Excel`, `PowerPoint`, `Word`, `reglages`, `Finder`, `agenda`, puis ouvrir les applications correspondantes.
- [ ] Vérifier qu'une application Pack non installée conduit au Shop et qu'une application installée s'ouvre normalement.
- [ ] Chercher un fichier récent, l'ouvrir depuis la palette et vérifier que le fichier reste dans le compte courant.
- [ ] Basculer le thème depuis la palette, puis confirmer la persistance après rechargement.
- [ ] Ouvrir le diagnostic, comparer ses indicateurs à l'état de session, copier le rapport et vérifier qu'aucun e-mail, UID, jeton ou contenu de document n'y figure.
- [ ] Vérifier le contraste en clair/sombre, `prefers-contrast: more`, forced-colors, transparence réduite, animations réduites et navigation clavier.
- [ ] Sur le domaine GitHub Pages et avec deux comptes Google distincts, vérifier l'isolation Firestore `users/{uid}`, l'installation des applications et les données de l'espace personnel.
- [ ] Tester OAuth Google Drive avec le scope `drive.file`, la création, lecture, sauvegarde et suppression de fichiers réels.
- [ ] Parcourir Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo, Traducteur, Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages sur Safari/Chrome/Firefox.
- [ ] Vérifier la mise à jour réelle du Service Worker et le démarrage hors ligne du shell statique.

## Limites du contrôle

- [ ] Le smoke test navigateur en local n'a pas pu être exécuté : l'environnement a refusé la navigation Playwright/Chromium (`ERR_BLOCKED_BY_ADMINISTRATOR`) et les requêtes locales HTTP ont échoué par refus de connexion. Il faut donc effectuer les parcours visuels et interactifs sur GitHub Pages après publication.

- Les tests `node:test` valident les fonctions pures ; ils ne pilotent pas l'interface réelle et ne simulent ni OAuth, ni Firebase distant, ni Google Drive.
- Le panneau Diagnostics reflète les états présents dans l'onglet. Il ne valide pas les règles distantes, les autorisations OAuth, la disponibilité des fournisseurs ou le contenu réel du Drive.
- Aucun test de performance graphique ni certification 60 FPS n'est déclarée.
- Les exports Office, PDF, image, audio et vidéo doivent encore être ouverts dans les applications externes correspondantes et vérifiés sur le matériel cible.
