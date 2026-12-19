# Jacopo OS Portal V12 — Golden Gate

**V12.0 · Interface française · Site statique GitHub Pages · Firebase Auth · Firestore · Google Drive**

La V12 reprend `jacopo-os-portal-v11-current.zip` et met en priorité la persistance réelle des fonctions de création. Elle corrige le statut temporaire des règles de validation et de mise en forme conditionnelle du Tableur, formalise la conservation des transitions dans les projets Jacopo Présentation, et remplace le sous-titre unique V11 de Jacopo Vidéo par un éditeur multi-entrées synchronisé et exportable en SRT.

Le portail reste une application web statique. Il ne remplace pas macOS, Excel, PowerPoint, Word, Acrobat, Photoshop, un logiciel de montage natif ou Chrome. Les fonctions décrites ci-dessous sont celles réellement présentes ; les limites de compatibilité sont indiquées.

## Préserver l'existant

- `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont conservés octet par octet par rapport à V11.
- Les chemins Firestore existants `users/{uid}`, les préférences générales, les applications installées, les documents et les identifiants Drive ne sont pas migrés vers un nouveau schéma racine.
- Les préférences V12 ajoutées sont des champs supplémentaires dans le document de préférences personnel de l'utilisateur.
- Le Dock demeure fixé en bas ; aucun réglage de position n'est ajouté.
- `privacy.html`, les règles, les fonds d'écran et leurs crédits, le manifeste PWA et le Service Worker sont conservés et mis à jour.
- Aucun secret, paiement, service Blaze ou nouvelle bibliothèque tierce n'est ajouté. Le module `assets/v12-document-formats.js` est du code local Jacopo, pas une dépendance tierce.
- Les bibliothèques documentaires existantes restent chargées à la demande ; un CDN indisponible ne doit pas bloquer le shell initial.

## Correctif et améliorations V12

### Jacopo Tableur

**Règles de validation et de mise en forme conditionnelle désormais persistantes dans les fichiers XLSX.**

- Les règles de validation nombre/minimum/maximum, date ISO et liste de valeurs sont stockées par feuille et adresse de cellule.
- Les règles conditionnelles `>=`, `<=` et `contient` sont enregistrées par feuille.
- À l'export XLSX et à l'enregistrement Drive, Jacopo ajoute une feuille technique `__JACOPO_META`, masquée dans le classeur, qui contient les métadonnées JSON V12.
- À la réouverture d'un XLSX produit par Jacopo, cette feuille est lue, ses règles sont restaurées et la feuille technique n'est pas affichée comme une feuille de travail.
- Les classeurs XLSX/CSV tiers et les anciens fichiers sans cette feuille continuent de s'ouvrir ; ils n'ont simplement pas de règles Jacopo à restaurer.
- La recherche, le gel de la première colonne, la grille multi-feuilles, les formules disponibles, le tri, le filtre, les graphiques, les imports XLSX/XLS/XLSM/CSV/TSV, les exports XLSX/CSV et l'impression sont conservés.

**Limites Tableur :** la feuille `__JACOPO_META` est une convention propre à Jacopo ; Excel ne l'interprète pas comme une validation de données Excel native ou une mise en forme conditionnelle native. Les règles sont réappliquées par Jacopo lors de l'ouverture du fichier. Elles ne sont pas transportées dans un export CSV. Les formules restent un sous-ensemble ; pas de macros VBA, Power Query, tableaux croisés dynamiques ou couverture complète des fonctions Excel. La grille affiche jusqu'à 100 lignes et 26 colonnes par vue, les données au-delà restent dans le classeur. Les formats et styles avancés ne sont pas tous exportés.

### Jacopo Présentation

- Les projets `.jdeck.json` sont maintenant au format version 2 et déclarent explicitement la conservation des transitions.
- Chaque diapositive enregistre sa transition `none`, `fade`, `slide` ou `zoom` dans son propre objet.
- Les fichiers `.jdeck.json` V1 restent lisibles ; les transitions absentes sont normalisées sur `fade`.
- L'enregistrement Drive et l'export local du projet conservent le réglage de transition.

**Limites Présentation :** les transitions sont jouées dans le diaporama web, pas exportées comme animations PowerPoint dans le PPTX. Le fichier PPTX reste un export de contenu, pas une copie à l'identique du projet web. Le panneau de notes est sur le même écran, pas une console présentateur multi-écran. L'import et l'édition de PPTX tiers ne sont pas disponibles.

### Jacopo Vidéo

- Un éditeur de sous-titres multi-entrées est ajouté : début et fin en secondes, texte, sélection, modification et suppression.
- Import d'un fichier `.srt`, conservation de plusieurs entrées, tri chronologique et export d'un véritable fichier SRT multi-blocs.
- L'aperçu affiche l'entrée active lorsqu'une vidéo est lue ou parcourue.
- Les projets de sous-titres sont synchronisés dans les préférences Firestore personnelles, par identifiant de fichier Drive ou empreinte des fichiers locaux importés.
- La version précédente du bouton SRT à sous-titre unique est retirée.

**Limites Vidéo :** le SRT est un fichier séparé ; les sous-titres ne sont pas encore incrustés dans le fichier vidéo exporté ni mixés dans une piste de rendu complète. La timeline vidéo/image/audio reste un éditeur web simplifié. L'export MP4 dépend de `MediaRecorder` et des codecs du navigateur ; WebM est généralement plus disponible. Les projets locaux non sauvegardés ne survivent pas à la fermeture de l'onglet, à l'exception des sous-titres synchronisés.

### Jacopo Texte et PDF

- Texte conserve styles, listes, tableaux simples, images locales, marqueurs de page, recherche/remplacement, sommaire, statistiques et les formats d'export déjà présents.
- PDF conserve lecture, recherche textuelle, miniatures différées, annotations, export annoté et fusion locale multi-PDF.

### Studio Photo et Jacopo Dessin

- Studio Photo conserve ses calques raster, visibilité, opacité, réglages, outils, historique et exports PNG/JPG aplatis.
- Dessin conserve les calques raster, pinceau, gomme, formes, texte, historique et export PNG aplati.

**Limites :** les calques des deux applications ne sont pas exportés dans un projet PSD ou vectoriel réouvrable ; les images et dessins exportés sont aplatis.

### Autres applications et exports utiles

- **Notes :** export TXT de la note active.
- **Photos :** export CSV du catalogue d'images avec nom, taille et type MIME ; les fichiers photo ne sont pas inclus dans le CSV.
- **Musique :** export M3U de la liste de lecture ; les fichiers audio doivent accompagner le fichier M3U dans le même dossier.
- **Navigateur :** export HTML des favoris HTTP/HTTPS.
- **Calendrier :** export ICS existant.
- **Rappels :** export CSV existant.
- **Portefeuille :** export CSV limité aux champs non sensibles existant.
- **Finder, Shop, Réglages, Traducteur, Météo, Horloge et Calculatrice :** fonctions V11 conservées, avec les limites réseau et navigateur déjà documentées.

Aucune application n'est présentée comme une application macOS native. Les exporteurs ajoutés sont de vrais fichiers locaux ; ils ne changent pas les structures des fichiers sources dans Drive.

## Cohérence Golden Gate et accessibilité

La V12 suit les principes de macOS 27 Golden Gate : matières translucides réservées aux couches de navigation et de commande, barres d'outils structurées, sidebars affleurantes, cohérence des coins de fenêtre, contraste plus soutenu et contenu de travail lisible. Le niveau d'intensité du verre, le contraste renforcé et la réduction de transparence/mouvement restent sous le contrôle des préférences et des capacités CSS du navigateur.

Les animations privilégient `transform`, `opacity` et les mises à jour `requestAnimationFrame` lorsque le composant les utilise. Les 60 FPS ne sont pas garantis : ils doivent être mesurés sur le navigateur et le matériel cible.

## Données, confidentialité et synchronisation

- Les règles du Tableur sont stockées dans la feuille technique masquée du fichier XLSX exporté ou enregistré dans Drive. Elles ne sont pas envoyées séparément dans un nouveau service.
- Les projets de sous-titres vidéo sont enregistrés dans le document de préférences Firestore personnel (`users/{uid}/settings/preferences`) sous `v12VideoCaptionProjects`. Jusqu'à 12 projets de sous-titres sont conservés dans le champ V12 ; les entrées sont limitées à 100 par projet.
- Les noms et empreintes des fichiers locaux servent à associer la liste de sous-titres à un projet local. Le contenu audio/vidéo n'est pas téléversé par cette fonctionnalité.
- Les fichiers M3U, TXT, HTML, CSV et SRT sont téléchargés localement quand l'utilisateur déclenche leur export.
- Voir `privacy.html` pour les informations sur Firebase, Drive, le Traducteur et les services tiers.

## Mise en ligne GitHub Pages

1. Décompresser l'archive et publier le contenu de son dossier racine à la racine du dépôt GitHub Pages.
2. Vérifier que les fichiers réels `firebase-config.js` et `google-drive-config.js` correspondent au projet Firebase et au Client ID Google Drive déjà configurés.
3. Vérifier les domaines OAuth/Firebase autorisés, les règles Firestore/Storage déployées et le scope Google Drive `drive.file`.
4. Publier sur HTTPS et effectuer les tests prioritaires de `assets/checklist.md`.
5. Confirmer l'activation du Service Worker `jacopo-os-v12-shell`. Si l'ancien shell reste en cache, recharger le site après mise à jour ; supprimer les données du site ne doit être envisagé qu'en dernier recours et ne supprime pas les fichiers cloud.

## Bibliothèques et licences

Aucune nouvelle bibliothèque n'est ajoutée en V12. Le portail conserve les dépendances existantes chargées paresseusement : Firebase JS SDK 10.14.1, SheetJS 0.18.5, Mammoth 1.8.0, docx 8.5.0, PptxGenJS 3.12.0, pdfjs-dist 4.10.38, pdf-lib 1.17.1 et html2canvas 1.4.1. Les licences restent détaillées dans `THIRD_PARTY_NOTICES.md`. Les services Google, MyMemory et Open-Meteo conservent leurs propres conditions.

## Fichiers importants

- `index.html` : shell et références V12.
- `app.js` : logique applicative, métadonnées XLSX, projets de diapositives V2 et éditeur SRT multi-entrées.
- `assets/v12-document-formats.js` : sérialisation des règles Jacopo et fonctions de conversion/import/export SRT testables indépendamment.
- `assets/v12-golden-gate.css` : finitions V12 et styles de l'éditeur de sous-titres.
- `styles.css`, `assets/golden-gate-tokens.css`, `assets/v10-golden-gate.css`, `assets/v11-golden-gate.css` : styles hérités conservés.
- `service-worker.js`, `manifest.webmanifest` : shell PWA et cache V12.
- `privacy.html` : politique de confidentialité mise à jour.
- `hig-review.md` : audit Golden Gate.
- `assets/checklist.md` : contrôles statiques réellement exécutés et parcours de validation en production.
