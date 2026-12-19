# Jacopo OS Portal V14

**Version :** 14.0  
**Type :** application web statique HTML/CSS/JavaScript, prévue pour GitHub Pages et HTTPS.  
**Langue :** français.

Jacopo OS est une interface web de bureau. Elle ne remplace pas macOS et ne possède pas d'accès natif aux processus, fenêtres ou périphériques de l'ordinateur au-delà des API autorisées par le navigateur.

## Nouveautés V14

### Jacopo Tableur
- Métadonnées de validation, mise en forme conditionnelle, styles et volets de gel organisés par feuille dans le projet Jacopo V14.
- Format projet `.jbook.json` version 2 : données multi-feuilles et métadonnées par feuille. Les projets V13 version 1 restent lisibles et sont normalisés à l'ouverture.
- Feuille technique masquée `__JACOPO_META` au format V14 version 3 dans les exports XLSX Jacopo. Les formats de métadonnées V12/V13 restent lisibles.
- Import CSV/TSV avec gestion des guillemets, séparateurs, BOM UTF-8, CRLF et champs multilignes. Les guillemets inattendus et les champs mal formés sont rejetés avec un message explicite.
- Export CSV UTF-8 avec BOM et protection contre les cellules textuelles commençant par `=`, `+`, `-` ou `@` (les littéraux numériques négatifs sont conservés).
- Formules supplémentaires : `NB.VIDE`, `MEDIANE`, `ARRONDI.SUP`, `ARRONDI.INF`, `ENT`, `MOD`, `SIERREUR`, `JOINDRE.TEXTE`, `SOMMEPROD` et `PI`, en plus du sous-ensemble V13.
- Gel de la ligne d'en-tête, en complément du gel de la première colonne.
- L'export XLSX conserve les formules et les styles de format pris en charge ; `.jbook.json` est le format recommandé pour préserver les métadonnées Jacopo.

### Jacopo Présentation
- Export TXT séparé des notes du présentateur, sans modifier le projet ou les diapositives.
- Les transitions et notes des projets `.jdeck.json` V3 restent conservées ; les V1/V2 restent compatibles.

### Finder, Navigateur et Notes
- Finder : export CSV de l'inventaire visible, avec nom, type, taille, date, étiquette et dossier. Les contenus binaires ne sont pas inclus.
- Navigateur : export JSON des onglets et historiques HTTP/HTTPS de la session. Ce fichier peut contenir des adresses consultées ; examinez-le avant de le partager.
- Notes : impression de la note active dans une page isolée, sans modifier son contenu.

### Cohérence et stabilité
- Nouvelle feuille `assets/v14-golden-gate.css` : commandes plus cohérentes, surfaces de travail opaques, états pressés/sélectionnés/désactivés et focus clavier visibles.
- Nouveau module `assets/v14-workspace.js` : normalisation des projets multi-feuilles, métadonnées V14 et import/export CSV robuste.
- Les paramètres et fonctions V13/V12 restent compatibles ; aucune nouvelle bibliothèque tierce n'est ajoutée.
- Le Dock reste fixé en bas ; les anciens réglages de position ne sont pas réintroduits.
- Service Worker `jacopo-os-v14-shell` et références statiques `v=14.0`.

## Installation / publication

1. Décompresser l'archive à la racine du dépôt GitHub Pages, sans créer un sous-dossier supplémentaire.
2. Conserver `firebase-config.js` et `google-drive-config.js` avec les identifiants publics déjà configurés pour le projet.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google.
4. Vérifier les règles Firestore et Storage sur le projet existant avant publication.
5. Publier sur HTTPS.
6. Après publication, recharger complètement une fois pour activer le Service Worker V14. Si l'ancienne interface reste affichée, fermer les onglets Jacopo puis rouvrir le site.

Aucun secret, aucun paiement, aucun service Blaze ni aucune nouvelle configuration Firebase n'est ajouté par cette version.

## Formats et persistance

### Tableur
- `.jbook.json` version 2 conserve les données multi-feuilles et les métadonnées V14 par feuille. Les anciens projets version 1 sont acceptés.
- La feuille masquée `__JACOPO_META` version 3 est un format de métadonnées spécifique à Jacopo. Les métadonnées V12/V13 restent lisibles. Excel et LibreOffice ne transforment pas automatiquement ces métadonnées en règles natives de validation ou de mise en forme conditionnelle.
- Le CSV ne stocke qu'une feuille et ne conserve ni styles, ni validations, ni règles. Les formules sont exportées comme valeurs calculées lorsque le calcul Jacopo a pu les évaluer.
- Le parseur limite les imports à 12 Mo, 10 000 lignes, 200 colonnes et 500 000 cellules ; les projets natifs sont limités à 8 Mo et les métadonnées XLSX à 60 Ko.
- L'export CSV préfixe une apostrophe aux textes susceptibles d'être interprétés comme formules dans un tableur. Les nombres négatifs purs restent inchangés.
- Le moteur de formules est un sous-ensemble ; il n'exécute ni macros, ni VBA, ni code arbitraire.

### Présentation
- `.jdeck.json` V3 conserve diapositives, notes et transitions Jacopo ; les V1/V2 restent lisibles.
- Le TXT des notes est un export séparé.
- PPTX exporte les contenus compatibles ; les transitions Jacopo ne sont pas converties en animations natives PowerPoint.
- L'import de PPTX tiers en présentation Jacopo entièrement éditable n'est pas proposé.

### Vidéo
- Les sous-titres multi-entrées restent synchronisés dans les préférences personnelles Firestore via le champ compatible historique `v12VideoCaptionProjects` et peuvent être importés/exportés en SRT.
- Le SRT est un fichier séparé : les sous-titres ne sont pas incrustés dans la vidéo.
- L'export vidéo dépend de `MediaRecorder`, `captureStream` et des codecs proposés par le navigateur.

### Exports Finder / Navigateur / Notes
- L'inventaire Finder CSV contient des métadonnées de fichiers, jamais leur contenu.
- La session Navigateur JSON peut contenir les URL et l'historique de consultation. Ne diffusez pas ce fichier sans l'avoir relu.
- L'impression Notes ouvre une fenêtre séparée ; les fenêtres pop-up doivent être autorisées.

## Limites honnêtes

- Les formules Tableur prises en charge constituent un sous-ensemble ; elles ne couvrent pas toute la grammaire Excel, les tableaux croisés dynamiques, Power Query ou VBA.
- Les métadonnées XLSX et `.jbook.json` sont propres à Jacopo ; Excel/LibreOffice ne restaurent pas les règles Jacopo comme règles natives.
- Les transitions de présentation sont propres au diaporama web Jacopo.
- Le PDF et la vidéo restent soumis aux bibliothèques et codecs disponibles localement dans le navigateur.
- Les services Firebase, Google Drive, MyMemory, Open-Meteo et les bibliothèques CDN nécessitent une connexion réseau.
- Les sites qui interdisent les iframes ne peuvent pas être forcés dans le Navigateur intégré ; il faut les ouvrir à l'extérieur.
- Le verrouillage Jacopo demeure une barrière visuelle locale, non une authentification serveur.
- Les 60 FPS ne sont pas certifiés ; les performances doivent être mesurées sur le matériel cible.
- Les contrôles automatisés ne remplacent pas un test OAuth, Firestore, Drive ou une validation graphique en navigateur.

## Contrôles automatisés fournis

Depuis la racine de l'archive, exécuter :

```bash
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
node --test tests/v13-workspace.test.mjs tests/v14-workspace.test.mjs
```

La première commande vérifie chaque fichier JavaScript et ESM présent dans l'archive, y compris les configurations et le Service Worker. Les tests V13 vérifient la compatibilité des formules et projets antérieurs ; les tests V14 couvrent les métadonnées par feuille, la migration V13, l'import/export CSV et la protection des cellules interprétables comme formules.

## Fichiers importants

- `app.js` : application et raccordement des logiciels.
- `assets/v13-workspace.js` : évaluateur de formules et normalisation historique V13, étendus pour les formules V14.
- `assets/v14-workspace.js` : format `.jbook.json` V2, métadonnées XLSX V14 et CSV robuste.
- `assets/v14-golden-gate.css` : finition visuelle V14.
- `service-worker.js` : cache V14.
- `privacy.html` : données traitées et services externes.
- `THIRD_PARTY_NOTICES.md` : bibliothèques et licences.
- `hig-review.md` : audit des écarts et limites.
- `assets/checklist.md` : auto-contrôle et tests de publication.
