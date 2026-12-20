# Jacopo OS Portal — V23 Golden Gate

**Version livrée :** `23.0.0`  
**Interface :** français  
**Publication :** site statique GitHub Pages  
**Dépôt :** `RANKOKX/Jacopo-OS-Portal`  
**URL :** <https://rankokx.github.io/Jacopo-OS-Portal/>

Jacopo OS Portal est un bureau web personnel inspiré de macOS. Il s'exécute dans le navigateur : ce n'est ni macOS, ni un système d'exploitation installé, ni un remplacement intégral de Microsoft 365 ou d'Adobe. Les applications utilisent les API du navigateur, les permissions accordées, les codecs présents et les services tiers indiqués dans ce document.

## Nouveautés V23

La V23 enrichit les applications existantes sans réécrire les comptes, les données cloud, les formats historiques, les règles ni les bibliothèques. Elle ajoute une barre d'outils métiers à l'intérieur des fenêtres concernées, une couche Liquid Glass pour les contrôles uniquement, et un cache PWA versionné.

| Application | Nouvel outil V23 | Résultat concret |
|---|---|---|
| **Tableur** | Analyser une plage A1, importer CSV/TSV, recopier vers le bas ou la droite | Rapport TXT avec statistiques descriptives ; collage dans la feuille active ; remplissage avec translation relative des formules via le moteur existant |
| **Présentation** | Exporter les notes du présentateur et la fiche de présentation | Fichiers TXT séparés du projet `.jdeck.json` et du PPTX |
| **Texte** | Insérer une structure éditoriale ; statistiques du document | Insertion au curseur et rapport de mots, caractères, paragraphes, titres et temps de lecture |
| **PDF** | Exporter la page actuellement rendue en PNG ; exporter les notes | Image PNG de la page affichée et fichier TXT des notes |
| **Studio Photo** | Fiche image | Rapport TXT des dimensions, pixels, calques et réglages courants |
| **Dessin** | Fiche de la toile | Rapport TXT des dimensions et calques ; l'export PNG aplati existant reste disponible |
| **Vidéo** | Exporter la liste de montage | CSV des médias visibles dans les pistes vidéo/image et audio |
| **Traducteur** | Exporter la traduction | TXT contenant le texte source, les langues choisies et le résultat reçu |
| **Finder** | Exporter cette vue en CSV | CSV du dossier ou des résultats actuellement affichés, pas de tout le Drive |
| **Notes** | Exporter en Markdown | Fichier `.md` de la note active |
| **Navigateur** | Copier l'adresse | Copie de l'URL de l'onglet actif, avec solution de repli lisible si le presse-papiers est refusé |
| **Calculatrice** | Exporter l'historique | CSV des calculs de la session visible |

### Tableur : périmètre des nouveaux outils

- **Analyser plage** accepte une adresse unique ou un rectangle, par exemple `B2:D40`. Le rapport compte les cellules vides, remplies, les formules, les textes et les constantes numériques ; il calcule somme, moyenne, médiane, minimum, maximum et écart-type de population.
- Les valeurs des cellules contenant une formule sont comptées séparément : l'outil d'analyse V23 **ne recalcule pas** ces formules et ne prétend pas extraire leur résultat affiché. Les statistiques numériques du rapport portent donc sur les constantes numériques uniquement.
- **Importer CSV / TSV** lit les séparateurs virgule, point-virgule et tabulation, les champs entre guillemets, les guillemets doublés et les retours à la ligne dans un champ cité. Les guillemets incorrects sont rejetés. Le collage est borné à 10 000 lignes, 200 colonnes et 200 000 cellules ; la cellule de départ est choisie par l'utilisateur.
- **Remplir vers le bas / droite** réutilise l'API du classeur, qui adapte les références relatives des formules et conserve les références absolues reconnues par le moteur existant.
- Les exports CSV de la nouvelle couche protègent les cellules qui pourraient être interprétées comme des formules par un tableur lors de l'ouverture du fichier.

La V23 ne prétend pas transformer le moteur existant en moteur Excel complet. Le calcul des formules reste un sous-ensemble Jacopo sécurisé et documenté dans les guides historiques et les tests V13–V22.

## Les 21 applications conservées

| Application | Fonctions disponibles dans la base V22, conservées en V23 |
|---|---|
| **Tableur** | Classeurs multi-feuilles, cellules et formules prises en charge, mise en forme, tri, filtre, graphiques simples, import/export XLSX et CSV, sauvegarde Drive, historique d'annulation/rétablissement et guide des formules |
| **Présentation** | Diapositives modifiables, notes, thèmes, images, transitions de présentation, projet Jacopo `.jdeck.json`, export PPTX et impression PDF |
| **Texte** | Éditeur riche, import DOCX/TXT/MD, mise en forme, recherche/remplacement, sommaire, exports DOCX/HTML/Markdown/TXT et impression PDF |
| **PDF** | Ouverture et rendu PDF, navigation, zoom, recherche et annotations prévues par l'interface, export annoté et impression |
| **Studio Photo** | Éditeur raster avec calques, visibilité et opacité, pinceau/gomme, réglages d'image, rotation, miroir, texte, export PNG/JPG et sauvegarde Drive |
| **Dessin** | Toile Canvas multicouche, pinceau, gomme, formes, texte, annulation/rétablissement, export PNG et sauvegarde Drive |
| **Vidéo** | Import de médias, pistes de timeline, sélection, déplacement, division, suppression, filtres, vitesse, texte, export SRT et export vidéo selon MediaRecorder/codecs |
| **Traducteur** | Traduction en ligne MyMemory, langues source/cible, historique récent, copie, synthèse vocale et export V23 source/résultat |
| **Finder** | Dossiers et fichiers du compte, import, création, déplacement, suppression, recherche, tri et vues grille/liste |
| **Navigateur** | Onglets, historique, favoris et ouverture externe des sites qui interdisent l'intégration |
| **Notes** | Notes liées au compte, édition, enregistrement et export texte/Markdown |
| **Photos** | Bibliothèque de photos du compte et export du catalogue existant |
| **Musique** | Lecture des médias audio, commandes de lecture, file d'attente et export de liste M3U |
| **Calendrier** | Calendrier personnel et export au format ICS |
| **Rappels** | Création et suivi de rappels, dates/priorités et export CSV |
| **Météo** | Recherche de ville, météo courante et prévisions Open-Meteo ; géolocalisation uniquement après autorisation du navigateur |
| **Horloge** | Horloges mondiales, chronomètre, minuteur et alarmes locales tant que l'onglet reste ouvert |
| **Calculatrice** | Calculs usuels et scientifiques disponibles, historique de session et export CSV V23 |
| **Portefeuille** | Vue et gestion des données de portefeuille prévues par l'application ; aucun paiement ou transfert bancaire réel n'est ajouté |
| **Shop** | Catalogue des applications et gestion de leur état d'installation par compte ; aucun achat n'est facturé |
| **Réglages** | Préférences d'apparence, compte, stockage, confidentialité, gestion des applications et mot de passe local existant |

Le bureau, le Dock, le Pack, les widgets, le Centre de contrôle, Launchpad, la Corbeille, les fonds d'écran et leurs crédits, les icônes applicatives originales ainsi que la PWA sont conservés. Les applications du Shop font partie du code statique du portail ; leur installation est une préférence utilisateur et ne télécharge pas de binaire séparé.

## Apparence Golden Gate / Liquid Glass

- Les **surfaces de documents et de travail restent opaques** : tableur, éditeur, toile, page PDF, panneaux de données et rapports utilisent les fonds de contenu du thème.
- L'effet Liquid Glass est limité aux commandes, barres de contrôles, petites surfaces flottantes et éléments de navigation. La V23 ajoute ses boutons et barres d'outils avec transparence et flou maîtrisés ; elle ne rend pas les zones de travail translucides.
- Les couleurs s'appuient sur les jetons Golden Gate existants pour conserver le contraste en mode clair et sombre. La V23 ajoute focus clavier visible, prise en compte de la réduction de transparence, réduction des animations et adaptation `forced-colors`.
- Le **Dock reste ancré au centre du bas de l'écran**. Les classes de position latérale sont retirées et les anciennes déclarations ne peuvent plus le déplacer à gauche ou à droite.

## Données, authentification et sécurité

- **Site statique** : l'hébergement visé est GitHub Pages en HTTPS. La V23 n'ajoute ni serveur applicatif, ni fonction cloud, ni service backend payant.
- **Firebase Authentication** conserve la connexion Google. Les documents de données Firestore restent isolés sous `users/{uid}` selon l'identifiant de l'utilisateur connecté.
- **Google Drive** reste le stockage personnel des fichiers. Le seul scope OAuth demandé par le code est `https://www.googleapis.com/auth/drive.file` ; aucun scope global de lecture/écriture Drive n'est ajouté. Le code vérifie que le compte Drive autorisé correspond au compte connecté lorsque l'adresse est disponible.
- `firebase-config.js` et `google-drive-config.js` ont été conservés **octet pour octet** depuis l'archive V22. Ils sont présents dans le ZIP pour garder une archive complète, mais **ne remplace pas tes fichiers de configuration personnalisés du dépôt** : conserve ceux qui sont déjà publiés.
- `firestore.rules`, `storage.rules` et `privacy.html` sont identiques octet pour octet à la V22 source. Les règles ne sont ni élargies ni remplacées. Vérifie également dans la console Firebase que les règles déployées à distance correspondent à celles du dépôt.
- Aucun service **Firebase Blaze**, moyen de paiement, abonnement, Stripe, clé secrète ou nouveau droit OAuth n'est introduit.
- Le mot de passe local existant et ses préférences sont conservés. Il constitue un verrouillage local d'interface, pas une authentification serveur, un coffre-fort ni une protection contre quelqu'un ayant accès au profil navigateur ou aux outils développeur.
- Les nouveaux outils V23 travaillent dans la fenêtre ouverte. Ils ne transfèrent pas les données vers un service externe ; les seuls envois réseau existants restent ceux déjà décrits (authentification, Firestore, Drive, Traduction, Météo, polices et bibliothèques distantes).

## Cache, PWA et dépendances

- Version applicative : `23.0` ; les références locales et importations de modules utilisent `v=23.0`.
- Cache Service Worker : `jacopo-os-v23-shell`. Le shell ajoute les fichiers CSS et JavaScript V23 aux ressources mises en cache. Les anciennes clés `jacopo-os-*` sont supprimées lors de l'activation du nouveau cache, comme dans la version précédente.
- Le manifeste PWA conserve son nom, son démarrage, son périmètre et ses icônes ; sa description est mise à jour pour V23.
- Aucun nouveau CDN, paquet, moteur de calcul, police, service externe ou bibliothèque n'est ajouté. Le module V23 utilise JavaScript et les API natives du navigateur.
- Les bibliothèques déjà présentes (SheetJS, Mammoth, docx, PptxGenJS, PDF.js, pdf-lib, html2canvas et SDK Firebase) restent chargées à la demande par les applications qui en ont besoin. Elles ne sont pas copiées dans cette archive ; leurs versions et licences historiques figurent dans `THIRD_PARTY_NOTICES.md`.
- Les icônes V23 sont celles du projet : aucune nouvelle icône tierce ou marque déposée n'est ajoutée.

## Limites fonctionnelles à connaître

### Tableur et présentation

- Le moteur de formules n'implémente qu'un sous-ensemble de fonctions ; ce n'est pas Excel. Les macros/VBA, Power Query, tableaux croisés dynamiques, noms de plages, références inter-feuilles, références non contiguës et matrices dynamiques ne sont pas garantis.
- Les feuilles restent bornées à 10 000 lignes et 200 colonnes. Le format CSV reste mono-feuille et ne conserve pas les styles, validations, règles conditionnelles ou métadonnées Jacopo.
- Le projet `.jbook.json` / les métadonnées Jacopo conservent les fonctions propres à Jacopo. L'export XLSX ne certifie pas le recalcul identique dans Excel, LibreOffice ou Numbers.
- L'import de fichiers PPTX tiers entièrement éditables dans Jacopo n'est pas proposé. Le projet natif `.jdeck.json` est le format de modification ; le PPTX est un export de compatibilité.

### Texte, PDF, Photo, Dessin et Vidéo

- Jacopo Texte n'est pas une reproduction complète de Word. La fidélité de documents DOCX complexes, polices, tableaux, zones flottantes et pagination peut varier.
- Jacopo PDF n'est pas Acrobat : OCR général, modification structurelle avancée, formulaires complexes et conformité PDF/A ne sont pas certifiés.
- Studio Photo est un éditeur raster web ; l'export composite est aplati. Il ne remplace pas un flux RAW/PSD professionnel.
- Dessin reste un éditeur Canvas raster, pas un outil vectoriel et pas un éditeur SVG complet.
- L'export Vidéo dépend de `MediaRecorder`, `captureStream` et des codecs annoncés par le navigateur et l'appareil. La piste audio séparée de la timeline n'est pas mixée dans l'export de cette base ; le CSV V23 décrit les clips mais ne contient pas les médias.
- Les outils V23 PDF/Fiche image/Fiche de toile produisent des rapports ou des exports des éléments actuellement affichés ; ils ne changent pas le fichier source original.

### Services en ligne, stockage et système web

- Traducteur et Météo requièrent un accès réseau et dépendent respectivement de MyMemory et Open-Meteo. Le texte soumis au Traducteur est transmis à MyMemory ; n'y collez pas de contenu confidentiel.
- Google Drive, Firebase, Google Fonts et les bibliothèques chargées à la demande dépendent du réseau, des quotas, des domaines autorisés, des consentements OAuth et de la configuration du propriétaire.
- Les sites qui interdisent l'intégration iframe ne peuvent pas être forcés dans le navigateur interne ; utilisez l'ouverture externe.
- Les alarmes locales de l'Horloge fonctionnent tant que la page reste ouverte et active. Le mode hors ligne ne permet pas la synchronisation Drive/Firestore ni les API Météo/Traduction.
- Le portail ne pilote pas les processus, fenêtres système, pilotes, applications natives, fichiers système ou périphériques de l'ordinateur. Aucune garantie de 60 FPS ou de compatibilité identique avec tous les navigateurs n'est donnée.

## Fichiers V23 ajoutés et modifiés

**Nouveaux fichiers :**

```text
V23_CHECKLIST.md
V23_FILE_MANIFEST.txt
assets/v23-golden-gate.css
assets/v23-workspace.js
tests/v23-workspace.test.mjs
```

**Fichiers hérités modifiés :**

```text
README.md
app.js
assets/v12-document-formats.js
assets/v14-workspace.js
assets/v22-workspace.js
index.html
manifest.webmanifest
service-worker.js
tests/v14-workspace.test.mjs
```

La livraison contient **108 fichiers** : 94 fichiers V22 inchangés, 9 fichiers hérités modifiés et 5 fichiers V23 ajoutés. Aucun fichier de la base V22 n'est supprimé. Le manifeste `V23_FILE_MANIFEST.txt` contient la taille et le SHA-256 de chaque fichier livré, sauf son propre hash afin d'éviter une référence circulaire.

## Publication GitHub Pages

1. Décompresser `Jacopo-OS-Portal-V23.zip` à la racine du dépôt, sans créer de sous-dossier supplémentaire.
2. Faire une sauvegarde ou un commit de la version publiée.
3. **Ne pas remplacer** `firebase-config.js` ni `google-drive-config.js` dans le dépôt : conserve les exemplaires déjà configurés. Les versions incluses dans cette archive sont restées identiques à la base V22 fournie.
4. Conserver les règles Firestore/Storage du dépôt. Vérifier les domaines autorisés Firebase Authentication et le client OAuth Google ; l'URL publique doit être servie en HTTPS.
5. Publier sur GitHub Pages, puis ouvrir le portail et vérifier la connexion Google, l'ouverture de Drive et les données de deux comptes distincts.
6. Pour tester la mise à jour PWA, fermer les anciens onglets du site puis recharger. Le nouveau Service Worker est `jacopo-os-v23-shell` et les ressources actives portent `v=23.0`.

## Tests et auto-contrôle de la livraison

Les contrôles réellement exécutés pour cette archive sont consignés dans `V23_CHECKLIST.md`. Ils comprennent :

```bash
node --test tests/*.test.mjs
# Chaque fichier .js : node --input-type=module --check < fichier.js
# Chaque fichier .mjs : node --check fichier.mjs
unzip -t Jacopo-OS-Portal-V23.zip
```

La V23 passe **163 tests Node** des suites V13 à V23, et la syntaxe des **29 fichiers JavaScript/MJS** est vérifiée. Les séquences d'échappement de saut de ligne ont été normalisées en échappements Unicode `\u000A` dans les sources JS/MJS, sans changer les caractères produits à l'exécution ; aucun `\n` littéral ne reste dans ces fichiers. Le contrôle CSS, HTML, imports locaux, manifeste JSON, ressources du Service Worker, empreintes des fichiers protégés et intégrité ZIP est détaillé dans `V23_CHECKLIST.md`.

Ces tests ne simulent pas un véritable navigateur connecté aux projets Firebase/Google. Les parcours OAuth réels, l'isolation Firestore entre comptes, les droits et quotas Drive, l'installation PWA sur chaque système, l'affichage pixel-perfect, les lecteurs d'écran et l'ouverture/recalcul de fichiers Office/PDF tiers doivent encore être vérifiés manuellement en production.

## Licences et crédits

La V23 n'ajoute aucune bibliothèque tierce. Les dépendances historiques et leurs licences sont conservées dans `THIRD_PARTY_NOTICES.md`. Les fonds d'écran et leurs crédits sont conservés dans `assets/wallpapers/CREDITS.md`. Les icônes, styles, fonctionnalités et outils V23 nouveaux sont du code original du portail. Les bibliothèques distantes restent soumises à leurs licences et conditions de service ; voir les notices fournies avant toute redistribution.
