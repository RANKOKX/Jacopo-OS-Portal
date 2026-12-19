# Jacopo OS Portal V15

**Version :** 15.0  
**Type :** application web statique HTML/CSS/JavaScript, prévue pour GitHub Pages et HTTPS.  
**Langue :** français.

Jacopo OS est un bureau web personnel inspiré de macOS. Il ne remplace pas macOS et ne possède pas d'accès natif aux processus, fenêtres système ou périphériques au-delà des API autorisées par le navigateur.

## Nouveautés V15

### Jacopo Tableur

- Règles conditionnelles multiples par feuille : jusqu'à 8 règles par feuille (`>=`, `<=`, texte contenant, égalité, cellule non vide), couleur choisie et retrait individuel ou global.
- Règles conservées dans les projets `.jbook.json` V3 sous `metadataV15` et dans les métadonnées `__JACOPO_META` des XLSX Jacopo sous l'extension `v15`.
- Lecture tolérante des métadonnées héritées V12/V13/V14. Les anciens classeurs sans extension V15 restent ouvrables.
- Import et export multi-feuilles conservés ; `.jbook.json` reste le format de projet Jacopo recommandé.
- Formules supplémentaires : `NB.SI.ENS`, `SOMME.SI.ENS`, `MOYENNE.SI.ENS`, `SUBSTITUE`, `SUPPRESPACE`, `CHERCHE`, `TROUVE`, `ESTNUM`, `ESTVIDE`, `TEXTE`, `GRANDE.VALEUR`, `PETITE.VALEUR`, `PLANCHER`, `PLAFOND` et `ARRONDI.AU.MULTIPLE`, en complément du sous-ensemble des versions précédentes.
- Conversion des noms de fonctions françaises vers les noms de fonctions attendus dans les formules XLSX prises en charge.
- Les règles, validations, styles et volets de gel existants sont conservés par feuille lorsque le format Jacopo le permet.

### Jacopo Présentation

- Nouveaux projets `.jdeck.json` version 4, avec normalisation des projets V1/V2/V3 et conservation des diapositives, notes et transitions reconnues.
- Enregistrement Drive et export local passent par le normaliseur V15 ; les transitions reconnues restent une fonction du diaporama web Jacopo.
- L'export PPTX reste disponible ; il n'encode pas les transitions Jacopo comme animations PowerPoint natives.

### Jacopo Vidéo

- Normalisation V15 des projets de sous-titres multi-entrées ; les entrées sont nettoyées, bornées et triées avant sauvegarde ou affichage.
- Compatibilité maintenue avec les tableaux de sous-titres antérieurs et le champ Firestore historique `v12VideoCaptionProjects`.
- Import/export SRT multi-blocs conservé. Le fichier SRT reste séparé de la vidéo et n'est pas incrusté automatiquement.

### Commandes de l'application

- Palette de commandes universelle dans les fenêtres qui possèdent une barre d'outils prise en charge.
- Raccourci `Ctrl/Cmd + Maj + P` ou bouton « ⌘ Commandes ».
- La palette ne fabrique pas d'actions : elle présente les boutons et liens actuellement visibles et activés dans la fenêtre active. Recherche, navigation avec les flèches, validation avec Entrée et fermeture avec Échap.

### Formules et sécurité

- L'évaluateur reste un parseur en JavaScript original : aucune utilisation de `eval`, `Function` ou exécution de code fourni dans une formule.
- Les limites de profondeur, les références de cellule et les erreurs de formule sont conservées par le moteur historique ; les tests incluent des références circulaires et des expressions hostiles.

### Finition Golden Gate

- Nouvelle feuille `assets/v15-golden-gate.css` pour les outils, commandes, états pressés/désactivés, focus clavier, règles Tableur et palette de commandes.
- Les contenus de travail restent opaques et lisibles ; le verre est réservé aux commandes et surfaces de navigation existantes.
- Le Dock demeure fixé en bas ; aucun réglage de position n'est ajouté.
- Réduction des animations/transparence et thèmes clair/sombre sont respectés dans les styles V15.

## Applications conservées

Le Pack Texte/Tableur/Présentation/PDF et les applications Studio Photo, Jacopo Dessin, Jacopo Vidéo, Traducteur, Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages conservent leurs fonctions V14 antérieures. La V15 met particulièrement l'accent sur Tableur, les projets Présentation, la normalisation des sous-titres et l'accès aux commandes dans les fenêtres. Les autres applications ne sont pas présentées comme ayant toutes reçu un moteur métier neuf.

## Installation / publication

1. Décompresser l'archive à la racine du dépôt GitHub Pages, sans créer de sous-dossier supplémentaire.
2. Conserver `firebase-config.js` et `google-drive-config.js` avec les identifiants publics déjà configurés pour le projet.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google.
4. Vérifier les règles Firestore et Storage du projet existant avant publication.
5. Publier sur HTTPS.
6. Après publication, recharger complètement une fois pour activer le Service Worker `jacopo-os-v15-shell`. Si l'ancienne interface reste affichée, fermer les onglets Jacopo puis rouvrir le site.

Aucun secret, paiement, service Blaze ou nouvelle configuration Firebase n'est ajouté par cette version. Les quatre fichiers de configuration et de règles ont été comparés à la source V14 et préservés octet par octet.

## Formats, compatibilité et persistance

### Tableur

- `.jbook.json` V3 conserve les feuilles, cellules et métadonnées Jacopo, dont `metadataV15.conditionalRulesBySheet`.
- Les projets `.jbook.json` historiques et les métadonnées XLSX antérieures V12/V13/V14 restent lisibles par les normaliseurs existants.
- La feuille masquée `__JACOPO_META` des XLSX Jacopo contient les métadonnées compatibles V14 plus l'extension JSON V15 (`v15.version = 1`). Les métadonnées sont propres à Jacopo : Excel/LibreOffice ne restaurent pas automatiquement ces règles en tant que règles natives.
- Maximum 8 règles conditionnelles par feuille, 60 feuilles traitées par le normaliseur et 60 Ko de métadonnées XLSX. Les projets sont limités à 8 Mo.
- Le CSV est mono-feuille ; styles, validations, règles et plusieurs feuilles ne peuvent pas y être conservés. Les règles Jacopo sont perdues dans un export CSV.
- Le moteur de formules est un sous-ensemble et ne prend pas en charge les macros VBA, Power Query, tableaux croisés dynamiques ou l'intégralité de la grammaire Excel.

### Présentation

- `.jdeck.json` V4 conserve diapositives, notes, images intégrées et transitions reconnues ; V1/V2/V3 restent lisibles et sont normalisés lors de l'ouverture.
- Les transitions s'exécutent dans le diaporama web Jacopo. Elles ne deviennent pas des animations PowerPoint natives dans l'export PPTX.
- L'import de PPTX tiers en présentation Jacopo entièrement éditable n'est pas proposé.

### Vidéo

- Les sous-titres SRT multi-entrées sont limités à 100 entrées par projet et à 500 caractères par texte.
- Ils sont normalisés avant sauvegarde et restent enregistrés dans le champ compatible historique `v12VideoCaptionProjects`, sans créer de seconde copie Firestore.
- Les médias vidéo/audio ne sont pas téléversés par la fonction de sous-titres. Le SRT n'est pas incrusté dans la vidéo.
- L'export vidéo dépend de `MediaRecorder`, `captureStream` et des codecs disponibles dans le navigateur.

### Palette de commandes

- Les commandes sont collectées depuis les éléments visibles et activés de la fenêtre active. Une action masquée, désactivée ou non représentée par un bouton/lien n'apparaît pas dans la palette.
- La palette fonctionne dans la fenêtre et le document Jacopo ; elle ne commande pas les applications natives de l'ordinateur.

## Limites honnêtes

- Jacopo est une application web statique ; les capacités varient selon le navigateur, les permissions, le matériel et les services externes.
- Les métadonnées XLSX et `.jbook.json` sont propres à Jacopo ; elles ne deviennent pas des règles Excel natives.
- Les formules Tableur ne couvrent pas toute la grammaire Excel ; VBA, Power Query et tableaux croisés dynamiques ne sont pas disponibles.
- Les transitions de présentation sont propres au diaporama web et ne sont pas converties en animations PPTX natives.
- Le PDF et la vidéo restent soumis aux bibliothèques et codecs disponibles dans le navigateur.
- Firebase, Google Drive, MyMemory, Open-Meteo et les bibliothèques CDN nécessitent une connexion réseau.
- Les sites qui interdisent les iframes ne peuvent pas être forcés dans le Navigateur intégré ; il faut les ouvrir à l'extérieur.
- Le verrouillage Jacopo demeure une barrière visuelle locale, non une authentification serveur.
- Les 60 FPS ne sont pas certifiés ; les performances doivent être mesurées sur le matériel cible.
- Les contrôles automatisés ne remplacent pas un test OAuth, Firestore, Drive ou une validation graphique en navigateur.

## Contrôles automatisés

Depuis la racine de l'archive :

```bash
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --test tests/*.test.mjs
```

La première commande vérifie chaque fichier JavaScript et ESM, y compris les configurations et le Service Worker. Les tests V13/V14 préservent les compatibilités héritées ; `tests/v15-workspace.test.mjs` couvre les règles conditionnelles multiples, les métadonnées XLSX V15, la migration `.jbook.json`, la normalisation des présentations/sous-titres et les nouvelles formules.

## Fichiers importants

- `app.js` : application, raccordement des logiciels, palette de commandes et règles conditionnelles Tableur.
- `assets/v13-workspace.js` : normalisation historique et évaluateur de formules étendu.
- `assets/v14-workspace.js` : format `.jbook.json` V2/V14, métadonnées XLSX V14 et CSV robuste.
- `assets/v15-workspace.js` : métadonnées XLSX V15, règles conditionnelles, projets Tableur V15, Présentation V4 et normalisation SRT.
- `assets/v15-golden-gate.css` : finition visuelle V15 et palette de commandes.
- `service-worker.js` : shell cache `jacopo-os-v15-shell`.
- `privacy.html` : données traitées et services externes.
- `THIRD_PARTY_NOTICES.md` : bibliothèques et licences.
- `hig-review.md` : audit des écarts et limites.
- `assets/checklist.md` : contrôles exécutés et tests de publication.
