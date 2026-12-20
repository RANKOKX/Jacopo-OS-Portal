# Jacopo OS Portal — V39.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface suit la direction Golden Gate / Liquid Glass : la translucidité reste réservée aux contrôles et surfaces système ; les documents et contenus des applications demeurent opaques et lisibles.

## Livraison V39 — version actuelle

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages statique, sans étape de build
- Version : `39.0.0`
- Cache PWA : `jacopo-os-v39-shell`
- Paramètre actif du shell : `v=39.0`
- Base : archive V38 fournie dans la conversation

La V39 conserve le bureau Golden Gate, le compte Google/Firebase multi-utilisateur, Firestore sous `users/{uid}`, le stockage Google Drive personnel limité au scope `drive.file`, le mot de passe local existant, les fonds et crédits, les icônes originales, la PWA, le Shop, les applications installées, les widgets, le Pack, les règles et `privacy.html`. Les fichiers `firebase-config.js` et `google-drive-config.js` ainsi que `firestore.rules` et `storage.rules` n’ont pas été modifiés. Le Dock reste ancré en bas ; ses propriétés de position sont filtrées des mises à jour de préférences. Aucun plan Blaze, paiement, bibliothèque payante, clé supplémentaire ou scope OAuth supplémentaire n’est ajouté.

### Nouveautés fonctionnelles V39

- **Aide de chaque application** : bouton Aide dans la barre de titre, documentation contextuelle des 21 applications, fonctions disponibles, exports et limites explicites. `F1` ouvre l’aide de la fenêtre active ; `Échap` la ferme.
- **Raccourcis transversaux** : `⌘/Ctrl + S` enregistre lorsque l’application expose cette commande ; `⌘/Ctrl + F` active la recherche disponible ; `⌘/Ctrl + ⇧ + E` déclenche l’export compatible ; `⌘/Ctrl + K` ouvre Spotlight ; `⌘/Ctrl + W` ferme la fenêtre active. Les commandes non prises en charge par une vue ne sont pas simulées.
- **Jacopo Texte** : statistiques de caractères, mots, paragraphes, phrases et temps de lecture estimé, en plus des exports DOCX, HTML, Markdown, TXT et PDF via impression déjà présents.
- **Notes** : nouvel export Markdown direct en complément du TXT et de l’impression.
- **Traducteur** : export TXT de la traduction affichée. Le texte soumis est toujours envoyé à MyMemory comme indiqué dans l’application.
- **Calendrier** : export ICS reconstruit avec événements datés, horaires locaux flottants, durée par défaut d’une heure, dates de fin, échappement des champs et pliage des lignes. Les événements invalides ou sans titre sont ignorés.
- **Rappels et Portefeuille** : export CSV UTF-8 avec BOM, séparateur point-virgule, guillemets correctement échappés et neutralisation des cellules textuelles commençant par des caractères d’interprétation de formule.
- **Exports unifiés** : bouton Exporter en barre de titre dans les fenêtres ayant une commande d’export réellement disponible. Il déclenche l’export natif de l’application, au lieu de créer un faux fichier.
- **Interface** : surfaces de contenu opaques et lisibles, commandes Liquid Glass discrètes, variantes clair/sombre de l’aide, focus visible, couleurs à contraste renforcé et prise en compte des préférences de réduction du mouvement/de transparence et des couleurs forcées.
- **PWA** : cache `jacopo-os-v39-shell`, requêtes `v=39.0` dans le shell actif et précache des deux nouveaux modules V39. Les bibliothèques documentaires historiques restent chargées à la demande ; aucune dépendance externe n’est ajoutée pour V39.

### Applications et limites honnêtes

Les 21 applications du catalogue restent présentes : Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo, Traducteur, Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages. Le Pack bureautique et les applications déjà installées ne sont pas réinitialisés.

Jacopo OS est une application web au style inspiré de macOS Golden Gate / Liquid Glass, pas macOS natif et pas une copie de Microsoft Office. Le Tableur ne garantit pas la totalité des formules, macros, tableaux croisés ou automatismes d’Excel ; Présentation ne reproduit pas toutes les animations ou mises en page PowerPoint ; les fichiers complexes peuvent nécessiter une vérification après import/export. Le Studio Photo et Dessin exportent des images aplaties. Le montage vidéo dépend des codecs du navigateur et n’intègre pas la piste audio séparée au rendu de la V39. Le Navigateur intégré ne peut pas afficher les sites interdisant les iframes. Finder et Photos ne voient que les fichiers accessibles à l’application, pas l’ensemble du disque local. Météo et Traducteur nécessitent internet et utilisent leurs services externes historiques. Les notifications et alarmes ne sont pas garanties si le navigateur est fermé. Le Portefeuille est un inventaire descriptif et ne réalise aucun paiement ; ne pas y saisir de données bancaires sensibles.

Le socle d’authentification, les règles de sécurité et les paramètres OAuth/Firebase de production sont conservés sans validation de serveur : le contrôle de cette archive ne prouve pas qu’un nouveau déploiement Google/Firebase est configuré correctement. Les tests de connexion, isolation entre deux comptes et écriture Drive réelle doivent être effectués après publication avec des comptes de test distincts. Le rendu graphique Chromium n’a pas pu être certifié dans l’environnement de contrôle ; voir les limites consignées dans `V39_CHECKLIST.md`.

### Installation V39 sur GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier.
2. **Ne pas remplacer** les copies de `firebase-config.js`, `google-drive-config.js`, `firestore.rules` ni `storage.rules` déjà présentes dans le dépôt. Elles sont identiques à la base V38 jointe, mais conserver les fichiers de configuration de production déjà vérifiés dans ton dépôt.
3. Conserver `index.html` à la racine et publier via GitHub Pages en HTTPS. Aucun build npm, secret supplémentaire, plan Blaze ou nouveau scope OAuth n’est requis.
4. Après le déploiement, recharger complètement le site. Le Service Worker V39 utilise `jacopo-os-v39-shell` ; les ressources principales utilisent `v=39.0`. Les modules hérités gardent leurs versions propres (V35 à V38) et restent précachés.
5. Tester la connexion Google, l’isolation Firestore et les sauvegardes Drive avec deux comptes distincts.

### Auto-contrôle et tests V39

Les résultats détaillés sont consignés dans `V39_CHECKLIST.md`. La suite `node --test tests/*.test.mjs` passe avec 612 tests sur 612 ; `node --check` valide les 68 fichiers JavaScript/modules ; les 32 CSS passent l’analyse PostCSS ; les 156 ressources du Service Worker et les 42 références locales de l’index existent sans doublon ni cible manquante. Les hashes SHA-256 des fichiers protégés sont comparés à la base V38. L’inventaire exact des 195 fichiers, avec leur statut et leur empreinte SHA-256, est dans `V39_FILE_MANIFEST.txt`.

## Historique — V38.0 (base de travail de la V39)

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication prévue : GitHub Pages, site statique HTTPS, sans build
- Version : `38.0.0`
- Cache PWA : `jacopo-os-v38-shell`
- Paramètre actif du shell : `v=38.0`
- Base de travail : archive publiée `jacopo-os-portal-v37-current.zip`

La V38 conserve les applications, le Pack, le Shop, les widgets, les applications installées, les fonds d’écran et leurs crédits, le mot de passe local existant, les fenêtres, le Dock fixe en bas et les fonctions cloud/PWA de la V37. L’authentification Google/Firebase multi-utilisateur, les documents Firestore sous `users/{uid}` et le stockage des fichiers dans le Drive personnel avec le scope `drive.file` ne sont pas modifiés. Aucun service Firebase Blaze, paiement, scope OAuth élargi ou compte de service n’est ajouté.

Les quatre fichiers sensibles `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont conservés octet par octet par rapport à l’archive V37 fournie. `privacy.html` est conservé et actualisé. Le Dock reste forcé en bas ; aucune commande V38 ne le repositionne.

### Nouveautés V38 — Tableur : filtres avancés non destructifs

Un bouton **Filtres avancés…** complète le champ historique « Filtrer les lignes » et le tri multi-niveau V37. Le dialogue permet de configurer jusqu’à **huit critères sur huit colonnes distinctes** :

- Combinaison des critères par **ET** (toutes les conditions) ou **OU** (au moins une condition).
- Opérateurs texte : contient, ne contient pas, égal à, différent de, commence par et se termine par.
- Opérateurs de comparaison : supérieur, supérieur ou égal, inférieur, inférieur ou égal, entre deux valeurs, vide et non vide.
- Type automatique, texte, nombre ou date. Les conversions numériques françaises (espaces, virgule décimale, devise et pourcentage) et les dates françaises/ISO sont reprises des analyseurs V36.
- Option pour conserver ou non la première ligne comme en-tête.
- Prévisualisation du nombre de lignes visibles, masquées et de critères avant application.

Les filtres sont **non destructifs** : ils ne suppriment, ne réordonnent et ne modifient aucune cellule. Les formules restent dans la matrice source ; le filtre peut comparer la valeur affichée calculée lorsqu’elle est fournie par le moteur de formule. Les exports XLSX, CSV et TSV continuent d’exporter le classeur complet, pas seulement les lignes visibles. Le champ de recherche historique et les filtres avancés se combinent.

Les critères sont temporaires à la session, propres à chaque feuille active et ne sont pas enregistrés dans les métadonnées XLSX/JSON. Ils disparaissent lorsqu’un autre classeur est importé ou qu’un nouveau classeur est créé. Limites : huit critères, une règle par colonne, 10 000 lignes et 200 colonnes ; pas encore de listes de valeurs cochables, de filtres par couleur, de règles personnalisées ou de plages partielles arbitraires.

### Installation V38 sur GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier.
2. Dans un dépôt déjà configuré, ne pas écraser `firebase-config.js`, `google-drive-config.js`, `firestore.rules` ni `storage.rules` : conserver les copies déjà présentes dans le dépôt. Les quatre fichiers de cette archive ont été comparés à la base V37 jointe, mais la configuration de production doit rester celle de ton dépôt.
3. Garder `index.html` à la racine et publier via GitHub Pages en HTTPS. Aucun build npm, secret supplémentaire, plan Blaze ni nouveau scope n’est requis.
4. Après le déploiement, recharger complètement le site. Le Service Worker V38 utilise `jacopo-os-v38-shell`. Les ressources principales utilisent `v=38.0`. Les modules hérités gardent leurs URLs versionnées V35, V36 et V37 ; elles restent précachées par le nouveau shell.
5. Tester avec de vrais comptes séparés la connexion Google, l’isolation Firestore et la sauvegarde Drive. Le contrôle local ne valide pas les paramètres de production OAuth/Firebase.

### Tests V38 et auto-contrôle

Depuis la racine du projet, relancer :

```sh
node --test tests/*.test.mjs
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
```

Les tests V38 couvrent les combinaisons ET/OU, les opérateurs texte, numériques et calendaires, les nombres français, les dates ISO et françaises, les cellules vides, les valeurs calculées via le getter du moteur, l’en-tête, les critères sans correspondance, l’absence de mutation de la matrice, les limites et la validation stricte. Les suites historiques V13–V37 restent exécutées. Le contrôle final de cette archive a réussi **592/592 tests**, `node --check` sur **65 fichiers JS/MJS**, l’analyse de **31 feuilles CSS** sans erreur, **147 imports relatifs** résolus et **154/154 ressources du Service Worker** servies en HTTP 200 sur serveur local.

### Portée réelle et limites connues

Jacopo OS Portal reste une suite web personnelle et non une copie complète de macOS ou de Microsoft Office. Le Tableur reste un sous-ensemble des fonctionnalités Excel. Les filtres V38 masquent uniquement des lignes à l’affichage ; ils ne changent pas les données, les métadonnées ou les exports. Les critères ne sont pas persistés ni synchronisés entre appareils. Les jokers Excel, les sélecteurs de valeurs individuelles, les filtres par couleur et les combinaisons complexes de conditions imbriquées ne sont pas pris en charge.

Une tentative Chromium headless avec `--dump-dom` a expiré avant de produire un DOM ; aucun rendu visuel n’est donc certifié dans cet environnement. Les tests Node et HTTP ne certifient pas le rendu interactif, l’accessibilité à la souris, la fluidité GPU ni 60 FPS. OAuth Google, multi-comptes Firebase, isolation Firestore en production, transferts Drive réels et ouverture Excel/LibreOffice n’ont pas été testés sur des comptes/services de production. La publication GitHub Pages n’a pas été effectuée dans cette tâche.

### Fichiers V38 ajoutés

```text
assets/v38-workspace.js
assets/v38-golden-gate.css
tests/v38-workspace.test.mjs
tests/v38-integration.test.mjs
V38_CHECKLIST.md
V38_FILE_MANIFEST.txt
```

### Fichiers V38 modifiés (12)

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
index.html
manifest.webmanifest
privacy.html
service-worker.js
tests/v33-integration.test.mjs
tests/v34-integration.test.mjs
tests/v35-integration.test.mjs
tests/v36-integration.test.mjs
tests/v37-integration.test.mjs
```

Les six ajouts, les 171 fichiers inchangés et les empreintes des 188 fichiers hors manifeste sont détaillés dans `V38_FILE_MANIFEST.txt`. Les quatre fichiers Firebase/Drive/règles et les autres fonds/icônes ne sont pas modifiés.

---

## Historique — V37.0

La V37 a introduit le tri hiérarchique jusqu’à trois niveaux, avec ordre et type indépendants, stabilité, cellules vides en bas, préservation des lignes complètes, des styles/validations et translation des formules déplacées. Elle reste chargée comme module historique utilisé par la V38.

Pour le détail de cette version, consulter `V37_CHECKLIST.md` et `V37_FILE_MANIFEST.txt`.

## Historique — V36.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface suit la direction Golden Gate / Liquid Glass : la translucidité est réservée aux contrôles et surfaces système ; les documents et contenus des applications demeurent opaques et lisibles.

## Livraison historique V36

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, site statique HTTPS, sans build
- Version : `36.0.0`
- Cache PWA : `jacopo-os-v36-shell`
- Paramètre actif du shell : `v=36.0`
- Base : archive publiée `jacopo-os-portal-v35-current.zip`

La V36 conserve les applications, le Pack, le Shop, les widgets, les applications installées, les fonds d’écran et leurs crédits, le mot de passe local existant, les fenêtres, le Dock fixe en bas et les fonctions cloud/PWA de la V35. L’authentification Google/Firebase multi-utilisateur, les documents Firestore sous `users/{uid}` et le stockage des fichiers dans le Drive personnel avec le scope `drive.file` ne sont pas modifiés. Aucun service Firebase Blaze, paiement, scope OAuth élargi ou compte de service n’est ajouté.

Les quatre fichiers sensibles `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont conservés octet par octet par rapport à l’archive V35 fournie. `privacy.html` est conservé et actualisé. Le Dock reste forcé en bas ; aucune commande V36 ne le repositionne.

### Nouveautés V36 — Tableur : tri avancé

Le bouton de tri historique est remplacé par **Tri avancé…**, qui ouvre un dialogue dédié :

- Choix de la colonne à trier, avec son adresse (A, B, C…) et le nom de l’en-tête.
- Ordre croissant ou décroissant.
- Type automatique, texte, nombre ou date.
- Option pour conserver la première ligne comme en-tête.
- Les cellules vides restent à la fin, y compris en ordre décroissant.
- Le tri est stable : les lignes ayant la même valeur gardent leur ordre relatif initial.
- Les lignes sont déplacées en bloc ; les styles de cellule et les validations de données Jacopo sont remappés vers leurs nouvelles lignes.
- Les formules sont réécrites lors du déplacement : les références relatives suivent la ligne et les références absolues restent fixes.

Le mode numérique reconnaît les nombres, espaces de groupement français, virgules décimales, symboles usuels de devise et pourcentages. Le mode date reconnaît les dates ISO, les dates françaises `JJ/MM/AAAA` et les numéros de série date du classeur. En mode automatique, une colonne n’est classée numérique ou date que si toutes ses valeurs non vides sont reconnues comme telles ; sinon elle est triée comme du texte avec la collation française et l’ordre naturel des nombres dans les libellés (`Article 2` avant `Article 10`). Les valeurs non reconnues en mode numérique/date et les cellules vides sont conservées en bas de liste.

Le tri agit sur les lignes utilisées de la feuille active (maximum 10 000 lignes et 200 colonnes). Il utilise l’historique Annuler/Rétablir du classeur et le mécanisme de sauvegarde existant. Le calcul du tri est local ; les modifications peuvent ensuite être synchronisées par les mécanismes de sauvegarde déjà configurés, comme les autres modifications du classeur.

### Installation V36 sur GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier.
2. Dans un dépôt déjà configuré, ne pas écraser `firebase-config.js`, `google-drive-config.js`, `firestore.rules` ni `storage.rules` : conserver les copies déjà présentes dans le dépôt. Les quatre fichiers sont identiques à ceux de l’archive V35 fournie, mais la configuration de production doit rester celle de ton dépôt.
3. Garder `index.html` à la racine et publier via GitHub Pages en HTTPS. Aucun build npm, secret supplémentaire, plan Blaze ni nouveau scope n’est requis.
4. Après le déploiement, recharger complètement le site. Le Service Worker V36 utilise `jacopo-os-v36-shell`. Les ressources principales utilisent `v=36.0`. Les modules hérités continuent d’utiliser leurs URLs versionnées V35, V34 et V33 ; elles sont précachées par le nouveau shell.
5. Tester avec de vrais comptes séparés la connexion Google, l’isolation Firestore et la sauvegarde Drive. Le contrôle local ne valide pas les paramètres de production OAuth/Firebase.

### Tests V36 et auto-contrôle

Depuis la racine du projet, relancer :

```sh
node --test tests/*.test.mjs
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
```

Les tests V36 couvrent l’analyse numérique française, les dates ISO/françaises et sérielles, l’inspection des zones utilisées, le tri texte/nombre/date, la détection automatique, l’ordre croissant/décroissant, la stabilité, les cellules vides et valeurs non reconnues, les références relatives/absolues, les limites de sécurité et le branchement UI/PWA. Les tests hérités V13–V35 restent exécutés.

Dernier auto-contrôle local sur l’archive extraite : **536 tests Node réussis sur 536**, **59 fichiers JavaScript/MJS** acceptés par `node --check`, **29 feuilles CSS** sans erreur de parsing, **150 ressources précachées** servies en HTTP 200, zéro référence locale HTML manquante, zéro import ES module relatif manquant et zéro doublon dans la liste du Service Worker. L’archive finale a ensuite été testée, extraite dans un dossier vierge et retestée.

### Portée réelle et limites connues

Jacopo OS Portal reste une suite web personnelle et non une copie complète de macOS ou de Microsoft Office. Le Tableur reste un sous-ensemble des fonctionnalités Excel. Le tri V36 ne propose pas encore le tri multi-clés, les listes personnalisées, les tris partiels arbitraires par plage ou un mode de tri spécifique aux langues autres que le français. Les dates textuelles autres que les formats reconnus peuvent être triées comme du texte si le mode automatique est choisi ; en mode date explicite, les valeurs non reconnues sont placées après les dates valides. Les formules déplacées à l’intérieur de la zone triée voient leurs références relatives ajustées ; les formules situées hors de cette zone qui pointent vers des lignes triées ne sont pas automatiquement réécrites. Les formats complexes stockés hors des styles/validations par cellule ne sont pas transformés en nouvelles règles de tri.

Le rendu interactif sous Safari/Chrome/Firefox, GPU et 60 FPS n’est pas certifié par les tests Node/HTTP. Aucun scénario OAuth/Firebase/Drive multi-comptes de production ni essai d’import/export par Microsoft Excel/LibreOffice n’est revendiqué comme exécuté.

### Fichiers V36 ajoutés

```text
assets/v36-workspace.js
assets/v36-golden-gate.css
tests/v36-workspace.test.mjs
tests/v36-integration.test.mjs
V36_CHECKLIST.md
V36_FILE_MANIFEST.txt
```

### Fichiers V36 modifiés

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
index.html
manifest.webmanifest
privacy.html
service-worker.js
tests/v33-integration.test.mjs
tests/v34-integration.test.mjs
tests/v35-integration.test.mjs
```

La checklist et le manifeste incluent le décompte final, la liste complète des fichiers, le statut de chaque fichier et les empreintes SHA-256.

---

## Historique — livraison V35

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, site statique HTTPS, sans build
- Version : `35.0.0`
- Cache PWA : `jacopo-os-v35-shell`
- Paramètre actif du shell : `v=35.0`
- Base : archive publiée `jacopo-os-portal-v34-current.zip`

La V35 reprend les 21 applications, le Pack, le Shop, les widgets, les applications installées, les fonds d’écran et leurs crédits, le mot de passe local existant, les fenêtres, le Dock fixe en bas et les fonctions cloud/PWA de la V34. L’authentification Google/Firebase multi-utilisateur, les documents Firestore sous `users/{uid}` et le stockage des fichiers dans le Drive personnel avec le scope `drive.file` ne sont pas modifiés. Aucun service Firebase Blaze, paiement, scope OAuth élargi ou compte de service n’est ajouté.

Les quatre fichiers sensibles `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont conservés octet par octet par rapport à l’archive V34 fournie. `privacy.html` est conservé et actualisé. Le Dock reste forcé en bas ; aucune commande V35 ne le repositionne.

### Nouveautés V35 — Tableur : outils de plage

La barre d’outils du Tableur reçoit deux commandes supplémentaires :

- **Outils de plage…** : la cellule actuellement active est la cellule source. L’utilisateur saisit une cellule finale (A1 à GR10000), puis peut remplir vers le bas ou vers la droite. Le classeur réutilise la fonction native de remplissage du projet, qui translate les références relatives des formules et préserve les références absolues (`$A$1`).
- **Copier la plage** : copie les cellules de la cellule source à la cellule finale sous forme de texte TSV dans le presse-papiers, après une action explicite.
- **Exporter la plage TSV** : télécharge uniquement la plage demandée.
- **Exporter feuille TSV** : télécharge la zone utilisée de la feuille active, en conservant le contenu brut des cellules et les formules.

Le panneau valide les adresses, limite les plages à 200 000 cellules, affiche une prévisualisation du nombre de cellules et fournit une solution de repli du presse-papiers pour les navigateurs qui ne donnent pas accès à `navigator.clipboard`. Les fonctions sont locales : aucune plage n’est envoyée à Firebase, Firestore, Google Drive ou à un service externe par ces commandes. Le remplissage utilise l’API du classeur déjà présente (`fillRange`) ; aucune formule ni règle d’export existante n’est remplacée.

Exemple : sélectionnez B2, ouvrez « Outils de plage… », indiquez B10, puis « Remplir vers le bas ». Une formule `=A2*2` recopiée devient `=A3*2`, `=A4*2`, etc. Les références absolues restent fixes. Pour copier un bloc, indiquez une cellule finale située en bas à droite, par exemple D12.

Le module `assets/v35-workspace.js` expose également les utilitaires testés d’adressage A1, de validation de plage, d’extraction matricielle et de sérialisation TSV. `assets/v35-golden-gate.css` applique les surfaces opaques et états de focus en clair, sombre, contraste forcé et mouvement réduit. Aucune nouvelle icône, aucun CDN, paquet ou service distant n’est introduit.

### Installation V35 sur GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier.
2. Dans un dépôt déjà configuré, ne pas écraser `firebase-config.js`, `google-drive-config.js`, `firestore.rules` ni `storage.rules` : conserver les copies déjà présentes dans le dépôt. Les quatre fichiers sont identiques à ceux de l’archive V34 fournie, mais la configuration de production doit rester celle de ton dépôt.
3. Garder `index.html` à la racine et publier via GitHub Pages en HTTPS. Aucun build npm, secret supplémentaire, plan Blaze ni nouveau scope n’est requis.
4. Après le déploiement, recharger complètement le site. Le Service Worker V35 utilise `jacopo-os-v35-shell`. Les ressources de première couche, y compris les styles de `privacy.html`, utilisent `v=35.0`. Les modules hérités continuent d’utiliser leurs URL locales `v=34.0` et `v=33.0` ; les deux générations sont précachées.
5. Tester avec de vrais comptes séparés la connexion Google, l’isolation Firestore et la sauvegarde Drive. Le contrôle local ne valide pas les paramètres de production OAuth/Firebase.

### Tests V35 et auto-contrôle

Depuis la racine du projet, relancer :

```sh
node --test tests/*.test.mjs
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
```

Les tests V35 vérifient les adresses A1, limites de lignes/colonnes, plages inclusives, bornes anti-volume, extraction matricielle, TSV, et les branchements HTML/JS/PWA. Les tests hérités V13–V34 restent exécutés.

### Portée réelle et limites connues

Jacopo OS Portal reste une suite web personnelle et non une copie complète de macOS ou de Microsoft Office. Le Tableur reste un sous-ensemble des fonctionnalités Excel. Les outils V35 remplissent une plage verticale ou horizontale depuis une cellule source active ; ils ne gèrent pas la poignée de recopie graphique, les séries intelligentes, les plages multi-sélection ni les fonctions Excel matricielles dynamiques. L’export TSV conserve les valeurs brutes/formules ; il ne transporte pas la mise en forme, les graphiques, les validations ni les métadonnées du classeur. Les cellules contenant tabulations/guillemets/retours de ligne utilisent un échappement TSV par guillemets ; la compatibilité d’import peut dépendre du tableur cible.

Le rendu interactif sous Safari/Chrome/Firefox, GPU et 60 FPS n’est pas certifié par les tests Node/HTTP. Aucun scénario OAuth/Firebase/Drive multi-comptes de production ni ouverture du TSV par Microsoft Excel/LibreOffice n’est revendiqué comme exécuté.

### Fichiers V35 ajoutés

```text
assets/v35-workspace.js
assets/v35-golden-gate.css
tests/v35-workspace.test.mjs
tests/v35-integration.test.mjs
V35_CHECKLIST.md
V35_FILE_MANIFEST.txt
```

### Fichiers V35 modifiés

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
index.html
manifest.webmanifest
privacy.html
service-worker.js
tests/v33-integration.test.mjs
tests/v34-integration.test.mjs
```

La checklist et le manifeste incluent le décompte final, la liste complète des fichiers, le statut de chaque fichier et les empreintes SHA-256.

---

## Historique — livraison V34

### Nouveautés V34 — Tableur : fonctions de texte

Le moteur local V34 ajoute dix fonctions au guide, au calcul des cellules, aux références de cellules et aux chemins XLSX utilisés dans le Tableur. Les alias français sont traduits pour Excel lors de l’export :

| Fonction Jacopo | Fonction Excel | Comportement |
|---|---|---|
| `MAJUSCULE` | `UPPER` | Convertit le texte en majuscules selon la locale française. |
| `MINUSCULE` | `LOWER` | Convertit le texte en minuscules selon la locale française. |
| `SUPPRESPACE` | `TRIM` | Retire les espaces ASCII au début/à la fin et réduit les séquences d’espaces ASCII. |
| `NBCAR` | `LEN` | Compte les unités de code UTF-16. |
| `GAUCHE` | `LEFT` | Renvoie les premiers caractères, un par défaut. |
| `DROITE` | `RIGHT` | Renvoie les derniers caractères, un par défaut. |
| `STXT` | `MID` | Extrait une partie du texte avec une position de départ commençant à 1. |
| `CHERCHE` | `SEARCH` | Recherche sans distinguer les majuscules et minuscules, position à partir de 1. |
| `TROUVE` | `FIND` | Recherche en respectant la casse, position à partir de 1. |
| `SUBSTITUE` | `SUBSTITUTE` | Remplace toutes les occurrences ou l’occurrence spécifiée. |

Exemples :

```excel
=MAJUSCULE("école")
=MINUSCULE("JACOPO OS")
=SUPPRESPACE("  Jacopo   OS  ")
=NBCAR("Jacopo")
=GAUCHE("Jacopo OS";6)
=DROITE("Jacopo OS";2)
=STXT("Jacopo OS";8;2)
=CHERCHE("os";"Jacopo OS")
=TROUVE("OS";"Jacopo OS")
=SUBSTITUE("A-B-A";"A";"X";2)
```

Les fonctions sont calculées dans le navigateur, sans requête réseau. Elles acceptent une valeur scalaire et des formules imbriquées ; les plages comme argument texte ne sont pas transformées en matrices. `CHERCHE` et `TROUVE` ne prennent pas en charge les jokers. `NBCAR` compte les unités UTF-16, comme la convention de fonction `LEN`, et non les graphèmes visuels. `SUPPRESPACE` normalise les espaces ASCII standards ; il ne normalise pas tous les espaces Unicode insécables. Les arguments de position et de longueur doivent être des entiers dans les limites documentées par le moteur.

Le moteur V34 conserve les formules V33 (dates/heures), les branches logiques paresseuses, les références croisées de cellules, les limites anti-cycle et la conversion des noms français vers les fonctions Excel. Les chaînes de texte entre guillemets ne sont pas interprétées comme des noms de fonction. L’export XLSX repose sur la bibliothèque SheetJS déjà référencée dans le projet ; l’évaluation locale et l’export ne garantissent pas la prise en charge complète de toute formule Excel.

### Finitions V34 — applications et raccourcis

- **Texte** : en plus du compteur V33 (mots, caractères et estimation indicative du temps de lecture), le panneau de statut suit les paragraphes, fins de phrase et titres au fil de la saisie. Les exports DOCX, HTML, TXT, Markdown et l’impression PDF existants restent en place.
- **Présentation** : `Ctrl/⌘ + Alt + ↑` et `Ctrl/⌘ + Alt + ↓` déplacent la diapositive active ; `Ctrl/⌘ + Alt + N` ajoute une diapositive. Les raccourcis V33 de duplication et d’ajout restent actifs.
- **PDF** : `Page précédente` / `Page suivante` avec `PageUp`, `PageDown` ou les flèches gauche/droite ; zoom avec `+`/`−` ; `Ctrl/⌘ + F` active la recherche PDF existante. Les raccourcis ne capturent pas la saisie dans les champs éditables.
- **Finder / Explorateur** : `Ctrl/⌘ + Maj + N` crée un dossier ; `Alt + ↑` remonte au dossier parent, en invoquant les boutons de l’interface déjà présents.
- **Notes** : `Ctrl/⌘ + Maj + E` déclenche l’export Markdown existant.
- **Golden Gate** : styles V34 pour les indicateurs éditoriaux et catégories de formules. Le contenu d’un document, du canevas et de la grille reste opaque ; les effets Liquid Glass restent limités aux contrôles. Les modes sombre, contrastes forcés et réduction des animations sont traités dans la feuille V34.
- **Catalogue** : les 21 applications et le Pack affichent `34.0.0`. Les bibliothèques antérieures continuent à être chargées par les mécanismes paresseux existants ; aucune bibliothèque ou police distante nouvelle n’est introduite.

### Installation V34 sur GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier.
2. Dans un dépôt déjà configuré, ne pas écraser `firebase-config.js`, `google-drive-config.js`, `firestore.rules` ni `storage.rules` : conserver les copies déjà présentes dans le dépôt. Ces quatre fichiers sont identiques à ceux de l’archive V33 source, mais la configuration de production doit rester celle de ton dépôt.
3. Garder `index.html` à la racine et publier via GitHub Pages en HTTPS. Aucun build npm, secret supplémentaire, plan Blaze ni nouveau scope n’est requis pour les changements V34.
4. Après le déploiement, recharger complètement le site. Le Service Worker V34 utilise `jacopo-os-v34-shell`. Les scripts/styles de première couche utilisent `v=34.0`. Les modules hérités qui contiennent encore des imports internes `v=33.0` sont également précachés pour préserver l’ouverture hors ligne.
5. Tester avec de vrais comptes séparés la connexion Google, l’isolation Firestore et la sauvegarde Drive. Le contrôle local ne valide pas les paramètres de production OAuth/Firebase.

### Tests V34 et auto-contrôle

Depuis la racine du projet, relancer :

```sh
node --test tests/*.test.mjs
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
```

La checklist V34 joint les résultats des contrôles syntaxiques, CSS, imports ESM, ressources HTML, manifeste, Service Worker, cache HTTP local, noms de fonctions, fichiers protégés et intégrité SHA-256. La suite actuelle compte **504 tests réussis, aucun échec ni test ignoré** : 486 tests hérités et 18 nouveaux contrôles V34.

### Portée réelle et limites connues

Jacopo OS Portal reste une suite web personnelle et non une copie complète de macOS ou de Microsoft Office. Le moteur Tableur implémente un sous-ensemble explicite de la grammaire Excel : les formules matricielles dynamiques, macros VBA, add-ins, fonctions externes, noms de plage complexes, liaisons inter-classeurs et compatibilité parfaite avec tous les fichiers XLSX ne sont pas garanties. Les nouvelles fonctions de texte sont scalaires et n’acceptent pas les jokers dans `CHERCHE`/`TROUVE`.

Présentation sait créer/exporter les présentations Jacopo/PPTX selon les fonctions existantes, mais l’import/édition universelle de tous les PowerPoint tiers n’est pas garanti. Le DOCX complexe peut perdre certaines mises en page lors de la conversion. L’export PDF repose sur les services d’impression/rendu déjà présents. Les apps qui consomment des services météo, traduction ou cloud ont besoin du réseau. La PWA met en cache le shell statique, pas les jetons Google, les fichiers Drive, les données Firestore ou les services distants.

Les tests Node et le serveur HTTP local ne remplacent pas un test de rendu interactif sous Safari/Chrome/Firefox, une validation GPU ou 60 FPS, un scénario OAuth/Firebase/Drive multi-comptes de production, ni l’ouverture/calcul d’un classeur et d’une présentation dans Microsoft Office/LibreOffice. Aucun de ces tests externes n’est revendiqué comme effectué.

### Fichiers V34 ajoutés

```text
assets/v34-workspace.js
assets/v34-golden-gate.css
tests/v34-workspace.test.mjs
tests/v34-integration.test.mjs
V34_CHECKLIST.md
V34_FILE_MANIFEST.txt
```

### Fichiers V34 modifiés

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
index.html
manifest.webmanifest
privacy.html
service-worker.js
tests/v33-integration.test.mjs
```

La checklist et le manifeste incluent le décompte final, la liste complète des 165 fichiers, le statut de chaque fichier et les empreintes SHA-256.

---

### Historique — livraison V33

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS, site statique sans build
- Version : `33.0.0`
- Cache PWA : `jacopo-os-v33-shell`
- Paramètre actif des ressources : `v=33.0`
- Base de travail : archive publiée V32 fournie (`jacopo-os-portal-v32-current.zip`)

La V33 conserve le bureau multi-utilisateur, les 21 applications, le Dock fixe en bas, les widgets, le Pack, le Shop, les applications installées, les fonds d’écran et leurs crédits, le mot de passe local existant, la PWA et les parcours cloud déjà présents. L’authentification Google/Firebase et les données Firestore restent isolées sous `users/{uid}`. Les fichiers continuent d’être stockés dans le Drive personnel avec le scope `drive.file`. Aucun service Blaze, paiement, scope OAuth élargi ou nouvelle permission n’est ajouté.

Les fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` restent strictement inchangés. `privacy.html` est conservé et actualisé. Le Dock demeure verrouillé en bas ; les préférences et interactions ne permettent pas de le repositionner.

### Nouveautés fonctionnelles V33 — Tableur : dates et heures

Le moteur V33 étend le guide, l’évaluation des formules, les références imbriquées et les parcours XLSX (export, enregistrement et sauvegarde automatique) avec les fonctions suivantes :

| Fonction Jacopo | Équivalent Excel | Fonction |
|---|---|---|
| `TEMPS` | `TIME` | Construit une fraction de journée à partir des heures, minutes et secondes ; les dépassements positifs sont normalisés sur 24 heures. |
| `HEURE` | `HOUR` | Extrait l’heure d’un numéro de série date/heure. |
| `MINUTE` | `MINUTE` | Extrait les minutes. |
| `SECONDE` | `SECOND` | Extrait les secondes. |
| `JOURS` | `DAYS` | Calcule l’écart en jours calendaires entre deux numéros de série. |
| `NO.SEMAINE.ISO` | `ISOWEEKNUM` | Calcule la semaine ISO 8601, du lundi au dimanche. |
| `DATEVAL` | `DATEVALUE` | Convertit une date texte au format `AAAA-MM-JJ` ou `JJ/MM/AAAA` (séparateurs `/`, `.`, espace ou `-` pour le second format). |
| `TEMPSVAL` | `TIMEVALUE` | Convertit `HH:MM`, `HH:MM:SS`, les secondes fractionnaires et les suffixes `AM`/`PM`. |

Exemples :

```excel
=TEMPS(14;30;45)
=HEURE(TEMPS(14;30;45))
=MINUTE(TEMPS(14;30;45))
=SECONDE(TEMPS(14;30;45))
=JOURS(DATE(2025;1;10);DATE(2025;1;1))
=NO.SEMAINE.ISO(DATE(2025;1;1))
=DATEVAL("31/12/2025")
=TEMPSVAL("2:30:45 PM")
```

Les dates et heures sont évaluées localement dans le navigateur. Les dates utilisent l’époque de série du classeur (base 30/12/1899) et l’UTC pour éviter que le fuseau local ne déplace un jour. Les bornes validées sont 1900–9999 pour `DATEVAL` et les numéros de série de 0 à 2 958 465 pour les fonctions qui lisent une date. `TEMPS` accepte des composantes positives, les tronque à l’entier puis ramène le résultat dans une journée ; `TEMPSVAL` valide les minutes et secondes de 0 à 59. Les formats de dates ambigus, les noms de mois localisés et les textes libres ne sont pas interprétés.

Les alias français sont convertis sans toucher aux chaînes littérales entre guillemets : `TEMPS` → `TIME`, `JOURS` → `DAYS`, `NO.SEMAINE.ISO` → `ISOWEEKNUM`, `HEURE` → `HOUR`, `SECONDE` → `SECOND`, `DATEVAL` → `DATEVALUE` et `TEMPSVAL` → `TIMEVALUE`. `MINUTE` porte déjà le nom XLSX correspondant.

### Finitions des applications

- **Texte** : statistiques éditoriales actualisées à la frappe — mots, caractères et estimation du temps de lecture (base indicative de 200 mots/minute). Les fonctions d’édition, d’ouverture et les exports DOCX, HTML, Markdown, TXT et PDF par impression hérités sont conservés.
- **Présentation** : raccourcis clavier `Ctrl/⌘ + Maj + D` pour dupliquer la diapositive active et `Ctrl/⌘ + Entrée` pour en ajouter une. Les contrôles existants restent disponibles ; les exports PPTX, PDF/impression, projet Jacopo et notes restent en place.
- **Tableur** : le guide affiche les nouvelles fonctions de date/heure ; l’évaluation locale et la conversion XLSX sont branchées sur le moteur V33. Les fonctions multi-feuilles, règles, formats, raccourcis, undo/redo et exports existants restent hérités de la V32.
- **Ensemble du catalogue** : les 21 applications et le Pack affichent la version 33.0.0. Les contrôles visuels V33 renforcent la lisibilité des zones de travail opaques et gardent les effets Liquid Glass sur les commandes. Les bibliothèques de production déjà présentes restent chargées à la demande ; aucune nouvelle bibliothèque distante n’est ajoutée.

### Portée réelle et limites

Jacopo OS est une suite web personnelle, et non une copie complète de Microsoft Office ou des applications macOS natives. Le moteur de calcul prend en charge un sous-ensemble explicite de fonctions ; ce n’est pas toute la grammaire Excel. Le tableur ne lance pas les macros, ne garantit pas la fidélité des fonctions non prises en charge et ne fournit pas de calcul distribué. Les références inter-feuilles ou externes, les noms de plage et les matrices dynamiques ne sont pas généralisés à toutes les fonctions.

La présentation exporte des fichiers PPTX, mais l’import/édition de présentations PPTX tierces n’est pas pris en charge ; les projets `.jdeck.json` restent le format éditable natif. L’ouverture DOCX repose sur la bibliothèque de conversion déjà présente et peut perdre des mises en page complexes. L’export PDF utilise l’impression du navigateur. Les opérations Firebase/Drive, les services météo/traduction existants et les ressources distantes nécessitent un réseau ; le cache PWA ne met pas en cache les jetons d’authentification ou les fichiers cloud. Aucun parcours réel de comptes Google de production ni audit visuel multi-navigateurs n’est revendiqué par les tests Node.

### Fichiers V33 ajoutés

```text
assets/v33-workspace.js
assets/v33-golden-gate.css
tests/v33-workspace.test.mjs
tests/v33-integration.test.mjs
V33_CHECKLIST.md
V33_FILE_MANIFEST.txt
```

La liste des fichiers modifiés, le nombre exact de fichiers conservés, les empreintes SHA-256, les contrôles exécutés et les limites de validation sont répertoriés dans `V33_CHECKLIST.md` et `V33_FILE_MANIFEST.txt`.


### Installation GitHub Pages V33 (historique)

1. Décompresser le contenu de `Jacopo-OS-Portal-V33.zip` directement à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier supplémentaire.
2. Lors de la copie dans un dépôt déjà configuré, **ne pas écraser** les fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` de l’installation existante. Les copies fournies dans l’archive sont identiques à la base V32, mais les configurations privées du dépôt publié doivent rester celles de ce dépôt.
3. Vérifier que le site GitHub Pages sert `index.html` à la racine et que le dépôt reste en mode statique. Aucun build, npm install ou secret supplémentaire n’est requis pour les changements V33.
4. Après publication, recharger complètement le site. Le Service Worker V33 utilise `jacopo-os-v33-shell` et les ressources actives portent `v=33.0`. En cas d’ancien affichage, fermer les onglets Jacopo OS puis recharger le site afin de laisser le nouveau cache remplacer l’ancien.
5. Tester séparément la connexion Google, l’isolation des comptes et une sauvegarde dans le Drive personnel ; les vérifications locales de l’archive ne certifient pas les services de production.

### Tests et contrôles V33 (historique)

La checklist `V33_CHECKLIST.md` documente les tests rejoués après extraction du ZIP final, les contrôles syntaxiques, CSS, imports, HTML, Service Worker, HTTP local et préservation des fichiers sensibles. La suite Node V33 complète est annoncée à **486 tests réussis, 0 échec, 0 ignoré** (469 hérités, 9 tests moteur V33 et 8 tests d’intégration). La liste et les empreintes des fichiers sont dans `V33_FILE_MANIFEST.txt`.

Les tests automatisés ne remplacent pas les essais visuels sur Safari/Chrome/Firefox, l’essai réel du Service Worker dans un navigateur, la connexion OAuth/Firebase/Drive avec plusieurs comptes de production, ni l’ouverture et le recalcul d’un classeur dans Excel ou LibreOffice. L’environnement d’assemblage n’a pas permis de faire terminer Chromium headless, même sur une page minimale ; aucun résultat de rendu réel ou de performance 60 FPS n’est revendiqué.

## Livraison V32 — historique

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `32.0.0`
- Cache PWA : `jacopo-os-v32-shell`
- Paramètre actif des ressources : `v=32.0`
- Base de travail : archive V31 fournie (`jacopo-os-portal-v31-current.zip`)

La V32 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, l’authentification Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont préservés octet par octet ; `privacy.html` est conservé et actualisé pour décrire le shell V32.

## Nouveautés fonctionnelles V32 — logique avancée du Tableur

Le moteur du Tableur ajoute quatre fonctions de choix/logique et une fonction logique exclusive. Il améliore aussi `SI` et `SI.MULTIPLE` pour n’évaluer que les branches nécessaires.

| Fonction Jacopo | Équivalent Excel | Comportement |
|---|---|---|
| `SI.CONDITIONS` | `IFS` | Teste les conditions dans l’ordre et renvoie le premier résultat associé à un test vrai. |
| `SI.MULTIPLE` | `SWITCH` | Compare une expression à des valeurs et renvoie le premier résultat correspondant, avec défaut facultatif. |
| `CHOISIR` | `CHOOSE` | Sélectionne une valeur à partir d’un index commençant à 1. |
| `SI.NON.DISP` | `IFNA` | Remplace uniquement `#N/A`, sans masquer les autres erreurs. |
| `OU.EXCLUSIF` | `XOR` | Renvoie VRAI si un nombre impair de conditions est vrai. |

### Exemples

```excel
=SI.CONDITIONS(A2>=16;"Très bien";A2>=10;"Admis";A2<10;"À revoir")
=SI.MULTIPLE(A2;1;"Brouillon";2;"En cours";"Terminé")
=CHOISIR(2;"Petit";"Moyen";"Grand")
=SI.NON.DISP(RECHERCHEX(E2;A2:A20;B2:B20);"Introuvable")
=OU.EXCLUSIF(A2>0;B2>0;C2>0)
```

### Évaluation paresseuse

- `SI` évalue le test logique puis uniquement la branche sélectionnée. Si le test est FAUX et que la branche fausse est omise, le résultat est FAUX.
- `SI.CONDITIONS` évalue les tests séquentiellement et s’arrête à la première condition vraie ; si aucune condition ne correspond, elle renvoie `#N/A`.
- `SI.MULTIPLE` compare les cas dans l’ordre et n’évalue que le résultat choisi ou le défaut.
- `CHOISIR` évalue uniquement l’argument correspondant à l’index sélectionné. L’index est tronqué vers zéro.
- `SI.NON.DISP` n’évalue la valeur de secours qu’en présence de `#N/A` ; `#DIV/0!`, `#VALUE!` et les autres erreurs restent visibles.
- `OU.EXCLUSIF` évalue ses arguments et renvoie VRAI lorsque leur nombre de résultats vrais est impair.

Les fonctions utilisent les cellules simples, références absolues, formules imbriquées et valeurs calculées par les moteurs historiques. Les formules historiques peuvent également lire les cellules calculées par V32. Les cycles, erreurs, tailles de plages et profondeurs restent bornés.

### Export XLSX

Les noms français sont convertis sans toucher aux chaînes littérales entre guillemets : `SI.CONDITIONS` → `IFS`, `SI.MULTIPLE` → `SWITCH`, `CHOISIR` → `CHOOSE`, `SI.NON.DISP` → `IFNA` et `OU.EXCLUSIF` → `XOR`. `SI` est converti en `IF`. Les parcours XLSX existants (export, enregistrement et sauvegarde automatique) utilisent le convertisseur V32.

### Limites du sous-ensemble

- Les tests logiques acceptent les booléens, les nombres finis et les chaînes explicites `VRAI`/`FAUX`; les autres textes renvoient `#VALUE!`.
- `SI.CONDITIONS` exige des paires test/résultat et renvoie `#N/A` sans correspondance.
- `SI.MULTIPLE` effectue des correspondances exactes ; les textes sont comparés sans distinction de casse, mais un nombre et son équivalent textuel restent distincts.
- `CHOISIR` accepte un index numérique tronqué vers zéro ; index hors limites ou non numérique : `#VALUE!`.
- `OU.EXCLUSIF` accepte des arguments scalaires logiques ou numériques, pas des matrices.
- Plages bornées à 250 000 cellules, profondeur des formules à 64 niveaux, 255 arguments maximum.
- Les macros, matrices dynamiques, noms de plage, références inter-feuilles ou externes et toute la grammaire Excel ne sont pas pris en charge.

## Livraison V31 — historique

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `31.0.0`
- Cache PWA : `jacopo-os-v31-shell`
- Paramètre actif des ressources : `v=31.0`

La V31 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, l’authentification Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. Les configurations Firebase/Drive et les règles héritées de la V30 sont inchangées.

## Nouveautés fonctionnelles — logique et contrôle de type

Le Tableur ajoute huit fonctions intégrées au moteur de calcul, au calcul des cellules dépendantes, au Guide formules et à la conversion des formules pour les exports XLSX.

### `ESTNUM` / `ISNUMBER`

Syntaxe : `=ESTNUM(valeur)`

Renvoie VRAI si la valeur évaluée est un nombre fini. Les textes numériques, valeurs logiques, cellules vides et erreurs renvoient FAUX.

Exemples :

```excel
=ESTNUM(125)
=ESTNUM(A2)
=ESTNUM(SOMME(B2:B8))
```

### `ESTTEXTE` / `ISTEXT`

Syntaxe : `=ESTTEXTE(valeur)`

Renvoie VRAI si la valeur évaluée est un texte, y compris une chaîne vide produite par une formule. Les nombres, valeurs logiques, cellules vides et erreurs renvoient FAUX.

Exemples :

```excel
=ESTTEXTE("Jacopo")
=ESTTEXTE(A2)
=ESTTEXTE(CONCAT("Ref-";A2))
```

### `ESTVIDE` / `ISBLANK`

Syntaxe : `=ESTVIDE(référence)`

Renvoie VRAI uniquement pour une référence directe à une cellule réellement vide. Une cellule contenant une formule qui renvoie `""` n’est pas considérée vide. Une valeur littérale, même composée d’espaces, n’est pas vide. La fonction est limitée à une seule référence de cellule ; les plages ne sont pas prises en charge.

Exemples :

```excel
=ESTVIDE(A2)
=ESTVIDE($B$4)
```

### `ESTERREUR` / `ISERROR`

Syntaxe : `=ESTERREUR(valeur)`

Renvoie VRAI si l’évaluation de l’argument produit une erreur de formule, y compris une erreur de référence, de division par zéro, de valeur, de nom, numérique ou de cycle.

Exemples :

```excel
=ESTERREUR(A2)
=ESTERREUR(1/0)
=ESTERREUR(RECHERCHEX("X";A2:A8;B2:B8))
```

### `ESTNA` / `ISNA`

Syntaxe : `=ESTNA(valeur)`

Renvoie VRAI uniquement lorsque l’argument produit l’erreur `#N/A`. Les autres erreurs renvoient FAUX.

Exemples :

```excel
=ESTNA(A2)
=ESTNA(RECHERCHEX("X";A2:A8;B2:B8))
```

### `ESTLOGIQUE` / `ISLOGICAL`

Syntaxe : `=ESTLOGIQUE(valeur)`

Renvoie VRAI pour les valeurs booléennes VRAI/FAUX et FAUX pour le texte `"VRAI"` ou `"FAUX"`.

Exemples :

```excel
=ESTLOGIQUE(VRAI)
=ESTLOGIQUE(A2)
```

### `ESTPAIR` / `ISEVEN` et `ESTIMPAIR` / `ISODD`

Syntaxes :

- `=ESTPAIR(nombre)`
- `=ESTIMPAIR(nombre)`

Vérifient la parité de la partie entière de la valeur. Les décimales sont tronquées vers zéro ; le signe n’influence pas la parité. Les nombres négatifs et les chaînes numériques sont acceptés. Une valeur non numérique renvoie `#VALUE!` ; une erreur de calcul est propagée.

Exemples :

```excel
=ESTPAIR(24)
=ESTPAIR(-24.9)
=ESTIMPAIR(17)
=ESTIMPAIR(A2)
```

## Calculs, dépendances et erreurs

Les nouvelles fonctions acceptent les références simples et absolues, les cellules contenant des formules V31 ou historiques, les appels imbriqués et les noms anglais. Le résolveur de dépendances évalue les cellules V31 avant les formules qui les utilisent, tout en détectant les références circulaires.

Comportements importants :

- `ESTNUM`, `ESTTEXTE` et `ESTLOGIQUE` renvoient FAUX lorsque l’argument produit une erreur.
- `ESTERREUR` capture toute erreur de formule ; `ESTNA` ne capture que `#N/A`.
- `ESTVIDE` exige une référence de cellule directe et inspecte le contenu réel de la cellule source.
- `ESTPAIR` et `ESTIMPAIR` propagent les erreurs et renvoient `#VALUE!` pour les valeurs non numériques.
- Les erreurs générées par une fonction V31 imbriquée restent visibles pour une fonction extérieure telle que `ESTERREUR`.

## Conversion XLSX

Le convertisseur traduit les fonctions françaises en noms Excel anglais :

| Jacopo | Excel |
|---|---|
| `ESTNUM` | `ISNUMBER` |
| `ESTTEXTE` | `ISTEXT` |
| `ESTVIDE` | `ISBLANK` |
| `ESTERREUR` | `ISERROR` |
| `ESTNA` | `ISNA` |
| `ESTLOGIQUE` | `ISLOGICAL` |
| `ESTPAIR` | `ISEVEN` |
| `ESTIMPAIR` | `ISODD` |

Les traductions antérieures V13 à V30 restent actives. Les textes littéraux entre guillemets ne sont pas modifiés. Les formules sont écrites dans les parcours XLSX existants ; le recalcul réel doit être contrôlé dans Excel ou LibreOffice.

Le Guide formules ajoute la catégorie « Logique et contrôle », avec description, syntaxe, équivalent Excel et exemple insérable pour chacune des huit fonctions.

## Limites du sous-ensemble de formules

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites comprennent notamment :

- plages limitées à 250 000 cellules ;
- profondeur maximale de formule de 64 niveaux ;
- feuilles limitées à 10 000 lignes × 200 colonnes ;
- fonctions V31 à argument scalaire ; `ESTVIDE` accepte uniquement une référence de cellule directe ;
- les références non contiguës, noms de plage, références inter-feuilles ou externes, macros, tableaux dynamiques et toute la grammaire Excel ne sont pas pris en charge ;
- les modes de compatibilité sont le sous-ensemble décrit dans ce document ; le moteur n’est pas un interpréteur complet de toutes les subtilités de coercition Excel.

Les fonctions V13 à V30 restent disponibles. Les formules historiques peuvent lire les valeurs calculées par V31 et inversement.

## Structure et conservation

Les cinq fichiers ajoutés en V31 sont :

```text
V31_CHECKLIST.md
V31_FILE_MANIFEST.txt
assets/v31-golden-gate.css
assets/v31-workspace.js
tests/v31-workspace.test.mjs
```

Les 21 fichiers modifiés sont :

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
assets/v14-workspace.js
assets/v15-workspace.js
assets/v16-workspace.js
assets/v18-workspace.js
assets/v21-workspace.js
assets/v22-workspace.js
assets/v23-workspace.js
assets/v24-workspace.js
assets/v25-workspace.js
assets/v26-workspace.js
assets/v27-workspace.js
assets/v28-workspace.js
assets/v29-workspace.js
assets/v30-workspace.js
hig-review.md
index.html
manifest.webmanifest
service-worker.js
```

Les 14 modules de workspace listés ont uniquement leur paramètre d’import local actualisé vers `v=31.0`, afin d’aligner les URL de modules et de limiter les instances ES dupliquées. Les autres modifications raccordent le moteur V31, son guide, les styles, les métadonnées et le shell PWA. Tous les 143 fichiers de la V30 sont conservés ; aucun fichier n’est supprimé. Les quatre fichiers sensibles restent identiques octet par octet à la V30 :

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Aucun service payant, plan Firebase Blaze, scope Google Drive ou permission OAuth supplémentaire n’est ajouté. Le scope Drive demeure `drive.file`. Aucun nouveau paquet externe, CDN, police ou service distant n’est ajouté en V31.

## Installation GitHub Pages

1. Décompresser le contenu de l’archive à la racine du dépôt, sans créer un sous-dossier supplémentaire.
2. Conserver les fichiers Firebase/Google Drive et règles existants ; les fichiers sensibles de l’archive sont identiques à la V30 source.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V31 utilise `jacopo-os-v31-shell` et les ressources actives sont référencées en `v=31.0`.

Ne pas publier de secrets privés dans le dépôt. `firebase-config.js` contient la configuration cliente du projet Firebase ; les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La checklist `V31_CHECKLIST.md` donne les résultats exécutés après extraction du ZIP final. Les suites automatisées couvrent les nouvelles fonctions V31 et les fonctions héritées V13 à V30. Les contrôles statiques incluent la syntaxe JavaScript, l’analyse CSS, les références locales, les imports, les ressources PWA, les fichiers sensibles, les empreintes SHA-256 et l’intégrité ZIP.

Les tests automatisés ne remplacent pas les essais visuels dans les navigateurs cibles, OAuth/Firebase/Drive en production, ni l’ouverture et le recalcul d’un véritable XLSX dans Excel ou LibreOffice. Les limites et tests restant à effectuer sont documentés dans la checklist.

## Licences et crédits

Aucune nouvelle bibliothèque externe, police, API distante ou dépendance de calcul n’est ajoutée en V31. `assets/v31-workspace.js`, `assets/v31-golden-gate.css` et `tests/v31-workspace.test.mjs` sont du code original Jacopo OS ; ils utilisent les API ES natives et les modules locaux du projet. Consulter `THIRD_PARTY_NOTICES.md` et `assets/wallpapers/CREDITS.md` pour les licences et crédits historiques.


## Installation GitHub Pages — V32

1. Décompresser le contenu de l’archive V32 directement à la racine du dépôt, sans créer de sous-dossier supplémentaire.
2. Conserver les configurations Firebase/Google Drive et les règles existantes ; les fichiers sensibles de la V32 ont été comparés à la V31 source.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V32 utilise `jacopo-os-v32-shell` et les ressources actives sont référencées en `v=32.0`.

Ne pas publier de secrets privés dans le dépôt. Les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles V32

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La checklist `V32_CHECKLIST.md` documente les tests rejoués après extraction du ZIP final, les contrôles de ressources PWA, les fichiers préservés, les empreintes et les limites. La suite Node complète compte 469 tests réussis (434 hérités et 35 tests V32), sans échec ni test ignoré. Ces tests automatisés ne remplacent pas les essais visuels dans les navigateurs cibles, OAuth/Firebase/Drive en production, ni l’ouverture et le recalcul d’un véritable XLSX dans Excel ou LibreOffice.

L’archive finale contient 153 fichiers : 5 ajouts V32 (module, CSS, tests, checklist et manifeste), 23 fichiers modifiés par rapport à la V31 et 125 fichiers inchangés. Aucun fichier V31 n’est supprimé. La liste exacte, les tailles et empreintes SHA-256 sont dans `V32_FILE_MANIFEST.txt`.
