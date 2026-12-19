# Jacopo OS Portal V13

**Version :** 13.0  
**Type :** application web statique HTML/CSS/JavaScript, prévue pour GitHub Pages et HTTPS.  
**Langue :** français.

Jacopo OS est une interface web de bureau. Elle ne remplace pas macOS et ne possède pas d'accès natif aux processus, fenêtres ou périphériques de l'ordinateur au-delà des API autorisées par le navigateur.

## Nouveautés V13

### Jacopo Tableur
- Nouveau moteur de formules en descente récursive, sans `eval` ni exécution de JavaScript arbitraire.
- Fonctions supplémentaires : `NB.SI`, `SOMME.SI`, `MOYENNE.SI`, `CONCATENER`, `GAUCHE`, `DROITE`, `STXT`, `NBCAR`, `MAJUSCULE`, `MINUSCULE`, `RACINE`, `PUISSANCE`, `ET`, `OU`, `NON`.
- Conversion des noms de fonctions françaises vers les noms XLSX courants à l'export.
- Persistance V13 des validations, règles conditionnelles, styles de cellule (fond, gras, format) et gel de première colonne dans la feuille masquée `__JACOPO_META`.
- Nouveau projet natif `.jbook.json` : export/import de plusieurs feuilles, données, validations, conditions, styles et état du gel ; ouverture directe depuis le Finder Jacopo lorsque Tableur est installé.
- Compatibilité de lecture avec les métadonnées V1/V12 existantes et les anciens classeurs sans métadonnées.

### Jacopo Présentation
- Format projet `.jdeck.json` V3.
- Les projets V1 et V2 restent lisibles ; les diapositives, notes et transitions prises en charge sont normalisées au chargement.
- Les transitions restent jouées dans le diaporama web ; elles ne sont pas exportées comme animations PPTX natives.

### Jacopo Vidéo
- Sous-titres multi-entrées conservés dans les préférences personnelles Firestore, avec maintien du champ historique `v12VideoCaptionProjects` afin de ne pas dupliquer les données existantes.
- Normalisation et validation des projets de sous-titres avant stockage et relecture.
- Import/export SRT multi-blocs ; le SRT reste séparé de la vidéo.

### Autres applications
- Jacopo Texte : export Markdown et vérification orthographique native du navigateur.
- Traducteur : export TXT du texte source et de sa traduction.
- Notes : export Markdown en complément du TXT.
- Shop : export JSON du catalogue et indication des versions V13.
- Finder, Navigateur, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Réglages, Studio Photo, Jacopo Dessin et Jacopo PDF conservent leurs fonctions V12 ; la finition visuelle globale V13 unifie les barres d'outils et les surfaces de travail.

### Interface et compatibilité
- Nouvelle feuille `assets/v13-golden-gate.css`.
- Contrôles uniformisés, focus clavier visible et surfaces de travail opaques.
- Le Dock demeure fixé en bas ; les anciens réglages de position ne sont pas réintroduits.
- Service Worker `jacopo-os-v13-shell` et références statiques `v=13.0`.

## Installation / publication

1. Décompresser l'archive à la racine du dépôt GitHub Pages.
2. Conserver `firebase-config.js` et `google-drive-config.js` avec les identifiants publics déjà configurés pour le projet.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google.
4. Vérifier les règles Firestore et Storage sur le projet existant avant publication.
5. Publier sur HTTPS.
6. Sur le site publié, recharger complètement une fois pour activer le Service Worker V13. Si l'ancienne interface reste affichée, fermer les onglets Jacopo puis rouvrir le site.

Aucun secret, aucun paiement, aucun service Blaze ni aucune nouvelle configuration Firebase n'est ajouté par cette version.

## Formats et persistance

### Tableur
- XLSX reste le format d'échange avec Excel/LibreOffice.
- `__JACOPO_META` est une feuille masquée au format spécifique Jacopo. Excel et LibreOffice conservent parfois cette feuille mais ne transforment pas les métadonnées Jacopo en validations/mises en forme conditionnelles Excel natives.
- `.jbook.json` est le format Jacopo recommandé pour préserver au mieux l'état éditable du classeur, y compris les styles Jacopo et validations.
- CSV ne peut conserver qu'une feuille et ne peut pas conserver styles, validations ou règles.

### Présentation
- `.jdeck.json` V3 conserve les transitions Jacopo et notes.
- PPTX exporte les contenus compatibles ; les transitions Jacopo ne sont pas converties en animations natives PowerPoint.
- L'import de PPTX tiers en présentation Jacopo entièrement éditable n'est pas proposé.

### Vidéo
- Les sous-titres sont synchronisés dans Firestore sous `users/{uid}` via le champ compatible historique `v12VideoCaptionProjects`.
- Import/export `.srt` multi-entrées.
- Les sous-titres ne sont pas incrustés dans le fichier vidéo.
- L'export vidéo dépend de `MediaRecorder`, `captureStream` et des codecs proposés par le navigateur.

## Limites honnêtes

- Les formules Tableur prises en charge constituent un sous-ensemble ; elles ne couvrent pas toute la grammaire Excel, les tableaux croisés dynamiques, Power Query ou VBA.
- La persistance des styles Jacopo et du gel de colonne est fiable dans `.jbook.json` ; XLSX utilise une feuille de métadonnées spécifique Jacopo, non interprétée comme des règles natives Excel.
- Les transitions de présentation sont propres au diaporama Jacopo.
- Le PDF et la vidéo restent soumis aux bibliothèques et codecs disponibles localement dans le navigateur.
- Les services Firebase, Google Drive, MyMemory, Open-Meteo et les bibliothèques CDN nécessitent une connexion réseau.
- Les sites qui interdisent les iframes ne peuvent pas être forcés dans le Navigateur intégré ; il faut les ouvrir à l'extérieur.
- Le verrouillage Jacopo demeure une barrière visuelle locale, non une authentification serveur.
- Les 60 FPS ne sont pas certifiés ; les performances doivent être mesurées sur le matériel cible.
- Les contrôles automatisés ne remplacent pas un test OAuth, Firestore, Drive ou une validation graphique en navigateur.

## Contrôles automatisés fournis

Les tests V13 sont fournis dans `tests/v13-workspace.test.mjs` (16 tests unitaires).

Depuis la racine de l'archive, exécuter :

```bash
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
node --test tests/v13-workspace.test.mjs
```

Cette commande vérifie chaque fichier JavaScript et ESM présent dans l'archive, y compris les configurations, le Service Worker et le module de tests.

## Fichiers importants

- `app.js` : application et raccordement des logiciels.
- `assets/v13-workspace.js` : formules, métadonnées, normalisation des projets.
- `assets/v13-golden-gate.css` : finition visuelle V13.
- `service-worker.js` : cache V13.
- `privacy.html` : données traitées et services externes.
- `THIRD_PARTY_NOTICES.md` : bibliothèques et licences.
- `hig-review.md` : audit des écarts et limites.
- `assets/checklist.md` : auto-contrôle et tests de publication.

