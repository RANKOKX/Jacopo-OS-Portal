# Jacopo OS Portal — V16 Golden Gate

**Version livrée :** 16.0.0  
**Langue :** français  
**Hébergement visé :** GitHub Pages (site statique HTTPS)  
**Dépôt :** `RANKOKX/Jacopo-OS-Portal`  
**URL :** <https://rankokx.github.io/Jacopo-OS-Portal/>

Jacopo OS Portal est un bureau web personnel inspiré de macOS. Il ne remplace pas macOS : il fonctionne dans un navigateur et reste soumis à ses API, permissions, quotas, codecs et limites de sécurité.

## Nouveautés V16

### Tableur : calculs, remplissage et collage

- Nouvelles fonctions dans le parseur sécurisé partagé : `AUJOURDHUI`, `MAINTENANT`, `DATE`, `ANNEE`, `MOIS`, `JOUR`, `JOURSEM`, `VALEUR`, `ESTTEXTE`, `ESTLOGIQUE`, `ESTERREUR`, `LOG`, `LN`, `EXP`, `SOMME.CARRES`, `RANG` / `RANG.EQ` et `SI.MULTIPLE`.
- `JOURSEM` prend en charge les types 1, 2 et 3 ; les autres types renvoient une erreur de fonction plutôt que de produire une valeur ambiguë.
- Remplissage vers le bas ou vers la droite depuis la cellule sélectionnée. Les références A1 relatives sont décalées ; les références absolues avec `$` restent fixes. Un décalage hors limites produit `#REF!`.
- Raccourcis `Ctrl/Cmd + D` (remplir vers le bas) et `Ctrl/Cmd + R` (remplir vers la droite) lorsque la grille du Tableur a le focus.
- Collage multi-cellules depuis un texte tabulé (TSV), avec limites de plage contrôlées avant l'écriture. Les cellules sont collées comme valeurs/formules textuelles ; les styles du presse-papiers ne sont pas importés.
- La conversion des nouvelles fonctions françaises vers les noms Excel correspondants est couverte par les tests. La compatibilité reste celle du sous-ensemble de formules Jacopo.

### Documents récents et recherche

- Les 12 derniers documents ouverts sont affichés dans Launchpad ; le panneau montre jusqu'à 8 entrées.
- La recherche Launchpad filtre également ces documents récents, et Spotlight ajoute des résultats correspondants parmi les fichiers connus.
- « Effacer l'historique » retire uniquement la liste des références récentes. Cela ne supprime ni notes ni fichiers.
- Seules les métadonnées minimales (ID de l'élément, nom, type, application et date d'ouverture) sont enregistrées dans les préférences Firestore personnelles ; le contenu des fichiers n'est pas recopié dans cet historique.

### Système et interface

- Feuille `assets/v16-golden-gate.css` : focus clavier visible, états de contraste renforcé et forced-colors, prise en compte de la réduction des animations et traitements clair/sombre pour la nouvelle surface des récents.
- Les surfaces de travail des logiciels restent opaques ; les matériaux translucides sont réservés aux contrôles et éléments de navigation.
- Le Dock demeure fixé en bas et aucun réglage de position du Dock n'est ajouté.
- Version applicative, titre, description PWA, Service Worker et paramètres de cache sont passés en V16 (`v=16.0`, cache `jacopo-os-v16-shell`).
- Les applications existantes reçoivent les métadonnées de catalogue `16.0.0`. Cela ne signifie pas que chaque moteur applicatif a été réécrit en V16 : les améliorations fonctionnelles spécifiques de cette version concernent surtout le Tableur, Launchpad et la recherche.

## Applications conservées

Le portail conserve les applications et le Pack existants : **Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo, Traducteur, Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages**, ainsi que le Terminal, la Corbeille, les widgets, le Centre de contrôle, le bureau, Launchpad et la PWA.

Les fonctions historiques sont conservées dans la mesure des parcours déjà implémentés par V15 et les versions antérieures : feuilles/classeurs multi-feuilles et exports, projets de diapositives et exports, documents texte, outils PDF disponibles, retouche photo raster, dessin, timeline vidéo, sous-titres SRT, traduction en ligne, recherche de fichiers, onglets/favoris du Navigateur, notes, calendrier, rappels, météo, outils d'horloge/calculatrice, portefeuille sans paiement, catalogue Shop et réglages. Les détails et limites figurent dans les interfaces et la politique de confidentialité.

## Architecture, données et sécurité

- Site statique : aucune API backend Jacopo n'est ajoutée par V16.
- **Firebase Authentication** assure la connexion Google. Les données utilisateur sont stockées dans l'espace Firestore personnel `users/{uid}` ; les règles existantes restent celles du dépôt et doivent être conservées telles quelles.
- **Google Drive** est le stockage personnel des fichiers. Le scope OAuth reste `https://www.googleapis.com/auth/drive.file` ; aucun accès global au Drive n'est demandé.
- Les préférences, dont la liste V16 des récents, restent liées au compte de l'utilisateur connecté.
- Aucun service Firebase Blaze, moyen de paiement, abonnement ou nouveau secret n'est introduit.
- `firebase-config.js` et `google-drive-config.js` sont les fichiers de configuration propres au projet : conservez vos exemplaires existants. Ne les remplacez pas par des fichiers d'exemple.
- `firestore.rules` et `storage.rules` sont conservés sans modification dans cette livraison. Vérifiez-les dans la console du projet avant publication ; une archive statique ne peut pas garantir la configuration du projet Firebase distant.
- Le mot de passe local existant reste une barrière visuelle locale ; ce n'est pas une authentification serveur ou un coffre-fort.

## Installation et publication GitHub Pages

1. Décompresser le ZIP à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, sans créer de sous-dossier supplémentaire.
2. Conserver les fichiers `firebase-config.js` et `google-drive-config.js` du projet, ainsi que les règles Firestore/Storage.
3. Vérifier les domaines autorisés dans Firebase Authentication et les paramètres OAuth de Google ; l'URL de production doit être en HTTPS.
4. Activer GitHub Pages sur la branche et le dossier configurés pour le dépôt.
5. Publier, puis ouvrir le site en HTTPS. Le nouveau Service Worker utilise `jacopo-os-v16-shell` et les ressources applicatives sont demandées avec `v=16.0`.
6. Si un ancien écran reste visible, fermer les anciens onglets du site puis recharger. Ne supprimez pas les fichiers de configuration pour résoudre un problème de cache.

## Formats et limites fonctionnelles

### Tableur

- L'évaluateur est un parseur Jacopo sécurisé, pas un moteur Excel complet. Il n'exécute pas de macros et n'utilise pas `eval` ou `new Function`.
- Le remplissage V16 reconnaît les références A1 et les marqueurs absolus `$A$1`, `$A1`, `A$1`. Les références structurées Excel, noms de plages, références 3D, références inter-feuilles et toute la grammaire Excel ne sont pas garanties.
- Les fonctions répertoriées plus haut sont celles ajoutées ou étendues en V16 ; d'autres fonctions présentes dans les versions précédentes sont conservées.
- Les projets `.jbook.json` et métadonnées Jacopo restent le format natif de conservation. Les extensions de métadonnées Jacopo ne deviennent pas des règles natives dans Excel/LibreOffice.
- Le CSV est mono-feuille ; styles, validations, règles conditionnelles, mise en forme et plusieurs feuilles ne sont pas conservés.
- VBA, Power Query, tableaux croisés dynamiques et actualisation de données externes ne sont pas pris en charge.

### Présentation, Texte et PDF

- `.jdeck.json` est le format de projet Jacopo modifiable. L'export PPTX est destiné à la compatibilité des diapositives ; les transitions Jacopo ne sont pas garanties comme animations PowerPoint natives.
- L'import de PPTX tiers en présentation Jacopo entièrement éditable n'est pas proposé.
- Jacopo Texte propose des fonctions d'édition et d'export web ; ce n'est pas un remplacement complet de Microsoft Word.
- Les fonctions PDF dépendent des bibliothèques chargées à la demande et du navigateur. L'édition avancée de structure, l'OCR général et la reproduction complète d'Acrobat ne sont pas promises.

### Photo, Dessin et Vidéo

- Studio Photo travaille sur des images raster et exporte un rendu aplati ; ce n'est pas un pipeline RAW/PSD professionnel.
- Dessin reste un éditeur de dessin web ; les calques disponibles ne valent pas un système vectoriel complet.
- L'export vidéo dépend de `MediaRecorder`, `captureStream` et des codecs pris en charge par le navigateur et l'appareil. Il n'est pas garanti sur chaque navigateur.
- Les sous-titres SRT restent des fichiers séparés ; ils ne sont pas automatiquement incrustés dans la vidéo.

### Services en ligne et navigateur

- Traducteur (MyMemory), Météo (Open-Meteo), Firebase, Google Drive, Google Fonts et les bibliothèques CDN nécessitent une connexion réseau et dépendent de leurs fournisseurs.
- Le texte envoyé au Traducteur est transmis au fournisseur externe ; ne lui soumettez pas d'informations confidentielles ou sensibles.
- Les sites interdisant l'intégration en iframe ne peuvent pas être forcés dans le Navigateur interne : ouvrez-les dans un navigateur externe.
- Les API de localisation, presse-papiers, capture, audio, vidéo et autres fonctions matérielles dépendent du navigateur, du HTTPS et des autorisations accordées.

### Système web

- Jacopo ne contrôle pas les processus, fenêtres système, pilotes, appareils, fichiers système ou applications natives de l'ordinateur.
- Le verrouillage local ne protège pas les données chargées en mémoire et ne remplace pas le verrouillage de session du système.
- Le mode hors ligne peut afficher le shell statique mis en cache ; il ne promet pas la synchronisation cloud hors ligne, l'accès Drive, les API météo/traduction ou le chargement des bibliothèques distantes.
- Les performances varient avec l'appareil, le navigateur, les fichiers et les codecs. **60 FPS ne sont pas certifiés.**

## Dépendances et licences

Aucune nouvelle bibliothèque, police, API distante ou dépendance de calcul n'est ajoutée par V16. Les bibliothèques déjà utilisées par les applications existantes continuent d'être chargées à la demande depuis leurs sources déclarées. Le code V16, le parseur et les tests V16 sont du code original du projet et utilisent les API du navigateur et les modules natifs Node pour les tests. Voir [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) et [`assets/wallpapers/CREDITS.md`](assets/wallpapers/CREDITS.md) pour les dépendances, licences et crédits déjà présents.

## Tests et auto-contrôle

Depuis la racine du projet, avec une version de Node.js qui prend en charge les modules ES et `node:test` :

```bash
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --test tests/*.test.mjs
unzip -t ../Jacopo-OS-Portal-V16.zip
```

La livraison V16 est accompagnée de [`assets/checklist.md`](assets/checklist.md), qui distingue les vérifications exécutées des tests qui nécessitent encore un vrai compte et le navigateur de production. [`V16_FILE_MANIFEST.txt`](V16_FILE_MANIFEST.txt) donne la liste exhaustive des 73 fichiers embarqués.

## Historique de compatibilité

La V16 est construite sur l'archive V15 fournie. Les modules V13, V14 et V15, les formats historiques, les applications, les fonds/crédits, le Pack, les widgets, la PWA, la politique de confidentialité, le Dock fixe et les fonctionnalités existantes sont conservés sauf mention contraire explicite. Les fichiers de configuration Firebase/Drive et les règles Firestore/Storage sont inchangés octet par octet par rapport à la source V15 fournie.
