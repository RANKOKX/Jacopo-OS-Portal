# Jacopo OS Portal — Checklist V38.0

Date de contrôle : 20 décembre 2026  
Base de travail : `jacopo-os-portal-v37-current.zip` (archive fournie).  
Version : `38.0.0` · Service Worker : `jacopo-os-v38-shell` · cache URL actif : `v=38.0`.

## Résumé de livraison

La V38 ajoute au Tableur des **filtres avancés non destructifs par colonne**, avec jusqu’à huit critères sur huit colonnes distinctes, combinables en ET ou OU. Les opérateurs couvrent les comparaisons textuelles, numériques, calendaires, les plages et les cellules vides. Les filtres agissent uniquement sur les indices de lignes affichés ; la matrice, les formules, les métadonnées et les exports complets restent inchangés. Les filtres sont temporaires à la session et mémorisés séparément par feuille tant que le classeur reste ouvert.

Le dialogue comprend une prévisualisation, l’ajout/retrait de critères, le contrôle des colonnes uniques, un choix d’en-tête, une navigation clavier, Échap, le retour du focus, des états de focus visibles, ainsi que des finitions clair/sombre, couleurs forcées et réduction des animations. Le champ historique de recherche reste combinable avec les filtres V38. Aucun nouveau CDN, paquet, service externe, scope OAuth, paiement ou dépendance distante n’est ajouté.

## Liste exacte des fichiers

### Ajoutés (6)

```text
assets/v38-workspace.js
assets/v38-golden-gate.css
tests/v38-workspace.test.mjs
tests/v38-integration.test.mjs
V38_CHECKLIST.md
V38_FILE_MANIFEST.txt
```

### Modifiés (12)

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

### Inchangés (171)

Tous les autres fichiers provenant de la V37, notamment les modules historiques, les applications, les icônes originales, les fonds d’écran, `assets/wallpapers/CREDITS.md`, les images et les ressources PWA. Aucun fichier n’a été supprimé.

Total final attendu : **189 fichiers** (6 ajoutés, 12 modifiés, 171 inchangés, 0 supprimé). Le manifeste fournit le statut et le SHA-256 de chaque fichier sauf lui-même.

## Configurations protégées

Les empreintes SHA-256 sont comparées à l’archive V37 fournie :

| Fichier | SHA-256 |
|---|---|
| `firebase-config.js` | `5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86` |
| `google-drive-config.js` | `6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e` |
| `firestore.rules` | `7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1` |
| `storage.rules` | `7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8` |

## Auto-contrôle technique

- `node --check` sur chaque fichier `.js` et `.mjs` : **65/65**, aucune erreur.
- Tests automatisés : **592/592**, suites historiques V13–V37 incluses, plus 21 tests unitaires V38 et 12 tests d’intégration V38.
- Feuilles CSS analysées avec `tinycss2` : **31/31**, aucune erreur de parsing.
- `manifest.webmanifest` : JSON valide.
- Imports relatifs contrôlés dans tous les fichiers JS/MJS : **147**, aucun chemin manquant.
- Références locales `src`/`href` : index `42` références (aucune manquante) ; confidentialité `13` références (seul lien `./` vers la racine du site, valide).
- Service Worker : **154/154** ressources locales présentes, sans doublon, toutes répondues HTTP 200 par le serveur local.
- Déclarations `function` nommées comptées : **793**, aucun doublon détecté dans un même fichier.
- Séquences `\n` littérales : aucune dans les nouveaux fichiers V38 ou dans le bloc V38 ajouté à `app.js`.
- Les quatre empreintes des fichiers protégés correspondent à celles de la V37 jointe.
- Archive : `unzip -t`, extraction dans un dossier vierge et tests relancés depuis l’extraction.

## Limites connues

Huit critères au maximum, un critère par colonne, 10 000 lignes et 200 colonnes maximum. Les filtres par couleur, les listes de valeurs cochables, les jokers Excel, les critères imbriqués complexes et les plages partielles arbitraires ne sont pas inclus. Les filtres ne sont pas enregistrés dans le fichier, les métadonnées ou Firestore et ne sont pas synchronisés entre appareils. Ils sont effacés lors de l’import d’un autre classeur ou de la création d’un classeur neuf.

Une tentative Chromium headless (`--headless --dump-dom`, limite de 35 secondes) n’a pas produit de DOM avant le timeout ; aucun rendu visuel n’est certifié. La validation automatisée ne certifie pas le rendu visuel interactif ni les performances GPU. Les connexions Google/Firebase multi-comptes, l’isolation Firestore réelle, les transferts Drive en production, la publication GitHub Pages et l’ouverture dans Excel/LibreOffice doivent être testés sur les services et appareils de production.

## Tests prioritaires après publication

1. Ouvrir un classeur de test et appliquer deux critères ET, puis OU.
2. Essayer nombres français, devises, pourcentages, dates ISO/françaises, cellules vides et cellules de formules.
3. Vérifier la combinaison avec le champ historique « Filtrer les lignes » et la navigation/pagination.
4. Exporter XLSX/CSV/TSV pendant qu’un filtre est actif et confirmer que l’export contient toutes les lignes.
5. Changer de feuille, revenir, créer/importer un classeur et vérifier la portée temporaire des critères.
6. Vérifier le focus clavier, Échap, les modes clair/sombre, couleurs forcées et mobile.
7. Tester deux comptes Google distincts, l’isolation Firestore et les sauvegardes Drive après publication.
