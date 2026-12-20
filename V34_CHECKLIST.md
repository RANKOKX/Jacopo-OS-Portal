# Jacopo OS Portal V34 — checklist de livraison et d’auto-contrôle

Date de préparation : 20 décembre 2026  
Base de travail : `jacopo-os-portal-v33-current.zip` fourni dans la conversation.  
Site cible : https://rankokx.github.io/Jacopo-OS-Portal/  
Dépôt cible : `RANKOKX/Jacopo-OS-Portal`  
Version applicative : `34.0.0`  
Cache PWA : `jacopo-os-v34-shell`  
Paramètres d’URL : `v=34.0` pour les ressources versionnées de première couche ; les chemins `v=33.0` encore utilisés par certains imports internes hérités sont volontairement précachés.

## 1. Résumé de livraison

- [x] Archive reconstruite à partir de la V33 fournie, sans repartir d’une copie antérieure.
- [x] 165 fichiers au total dans le projet livré.
- [x] 6 fichiers ajoutés, 8 fichiers modifiés, 151 fichiers conservés sans changement.
- [x] Aucun fichier supprimé.
- [x] Les fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont identiques octet par octet à ceux de l’archive V33 source.
- [x] `privacy.html`, le manifeste, le Service Worker, les icônes, les fonds d’écran, les crédits, le Shop, le Pack, les widgets, le catalogue et les fonctions existantes sont conservés.
- [x] Aucun nouveau paquet, CDN, service payant, permission OAuth ou scope Google Drive n’est ajouté.
- [x] Le Dock est explicitement maintenu au bas de l’écran.

## 2. Nouveautés fonctionnelles V34

### Tableur — dix fonctions texte supplémentaires

| Fonction | Alias Excel | Couverture testée |
|---|---|---|
| `MAJUSCULE` | `UPPER` | Accents, alias anglais, chaînes et références. |
| `MINUSCULE` | `LOWER` | Accents et alias anglais. |
| `SUPPRESPACE` | `TRIM` | Espaces ASCII en début/fin et espaces répétés. |
| `NBCAR` | `LEN` | Longueur, chaîne vide et unités UTF-16. |
| `GAUCHE` | `LEFT` | Paramètre par défaut, zéro, limite négative et valeur supérieure à la longueur. |
| `DROITE` | `RIGHT` | Paramètre par défaut et extraction depuis la fin. |
| `STXT` | `MID` | Position commençant à 1, zéro et arguments hors limite. |
| `CHERCHE` | `SEARCH` | Recherche sans distinction de casse, position de départ et absence de résultat. |
| `TROUVE` | `FIND` | Recherche sensible à la casse et chaîne recherchée vide. |
| `SUBSTITUE` | `SUBSTITUTE` | Remplacement global, remplacement d’une occurrence et arguments invalides. |

Le moteur V34 conserve l’évaluation héritée V33 pour les dates/heures et les fonctions logiques, les références de cellules, les formules imbriquées, les conditions à évaluation paresseuse et la conversion des noms de fonctions vers Excel/XLSX. Le moteur de l’ancien parcours de feuille simple est également enveloppé par l’évaluateur V34, avec son évaluateur historique conservé comme repli.

### Texte, Présentation, PDF, Finder, Notes

- **Texte** : indicateur de structure mis à jour à la saisie — paragraphes, fins de phrase et titres — en complément du compteur V33 de mots, caractères et temps de lecture estimé.
- **Présentation** : `Ctrl/⌘ + Alt + ↑/↓` pour déplacer la diapositive active ; `Ctrl/⌘ + Alt + N` pour ajouter une diapositive. Les commandes et raccourcis V33 de duplication et d’ajout restent présents.
- **PDF** : `PageUp`/`PageDown` ou flèches gauche/droite pour changer de page ; `+`/`−` pour le zoom ; `Ctrl/⌘ + F` active la recherche PDF déjà existante. Le lecteur reçoit un point de focus accessible pour les raccourcis.
- **Finder / Explorateur** : `Ctrl/⌘ + Maj + N` pour créer un dossier ; `Alt + ↑` pour remonter au dossier parent. Les actions réutilisent les commandes déjà présentes.
- **Notes** : `Ctrl/⌘ + Maj + E` déclenche l’export Markdown existant.
- **Golden Gate** : styles locaux pour les indicateurs éditoriaux et les catégories de formules ; contenu de document, canevas et grille opaques ; contrôle de thème sombre, couleurs contrastées et réduction des animations.

Les autres applications conservent leurs parcours V33, leurs exports et leurs interactions antérieures. La V34 n’affirme pas que chaque application est devenue un substitut complet de Microsoft Office ou des applications macOS natives.

## 3. Liste exacte des fichiers

### Ajoutés (6)

```text
assets/v34-golden-gate.css
assets/v34-workspace.js
tests/v34-integration.test.mjs
tests/v34-workspace.test.mjs
V34_CHECKLIST.md
V34_FILE_MANIFEST.txt
```

### Modifiés (8)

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

### Conservés sans modification (151)

Tous les autres fichiers issus de l’archive V33 sont restés identiques, y compris les quatre fichiers sensibles cités au §1, les anciennes versions des modules, les tests historiques, les règles, les icônes et les fonds d’écran. Le manifeste `V34_FILE_MANIFEST.txt` énumère individuellement tous les fichiers de l’archive, avec leur taille et leur SHA-256, à l’exception de lui-même (auto-référence).

## 4. Résultats de l’auto-contrôle exécuté

Les contrôles ont été exécutés dans le dossier du projet avant archivage. Les assertions bloquantes ont toutes réussi.

| Contrôle | Résultat observé |
|---|---:|
| Suite `node --test tests/*.test.mjs` | **504 réussis, 0 échec, 0 ignoré** |
| Tests historiques V33 et antérieurs | 486 réussis |
| Nouveaux tests V34 | 18 réussis (11 moteur, 7 intégration) |
| Syntaxe `node --check` sur tous les `.js` et `.mjs` | **53/53 OK** |
| Parsing CSS via `tinycss2` | **27 fichiers, 0 erreur** |
| Manifeste PWA | JSON valide, nom V34 |
| Références locales `index.html` | 37 résolues, 0 manquante |
| Références locales `privacy.html` | 6 résolues, 0 manquante |
| Identifiants HTML dans `index.html` | 58, aucun doublon |
| Imports ESM relatifs analysés | 134 résolus, 0 chemin manquant |
| Déclarations de fonctions nommées comptabilisées | 746, aucun doublon dans un même fichier |
| Ressources distinctes du shell Service Worker | 115, aucun doublon ni chemin absent |
| Requêtes HTTP locales sur les ressources du shell | **115/115 HTTP 200** |
| Séquences littérales `\n` dans les 4 nouveaux fichiers source/tests et le bloc V34 de `app.js` | aucune détectée |
| Fichiers protégés comparés octet par octet à la V33 | **4/4 identiques** |
| Fichiers supprimés de la base | 0 |

### Empreintes des fichiers protégés

| Fichier | SHA-256 (source V33 et V34) |
|---|---|
| `firebase-config.js` | `5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86` |
| `google-drive-config.js` | `6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e` |
| `firestore.rules` | `7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1` |
| `storage.rules` | `7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8` |

## 5. Limites et vérifications non effectuées

- **Rendu visuel navigateur** : tentative Chromium headless sur le serveur local arrêtée après 25 secondes sans capture d’écran. Le rendu interactif n’est donc pas certifié dans cette préparation.
- **Navigateurs et fluidité** : aucun benchmark Safari, Chrome graphique, Firefox, GPU ni 60 FPS n’est revendiqué.
- **Services de production** : aucun login OAuth réel, compte Firebase, isolation multi-utilisateur Firestore ou upload/download Google Drive de production n’a été exécuté. Les valeurs de configuration et les règles déployées doivent être vérifiées dans le projet du propriétaire.
- **Formats bureautiques** : les fonctions de conversion et d’export locales sont couvertes par des tests de code, mais l’ouverture et le recalcul d’un classeur dans Excel/LibreOffice ou d’un PowerPoint tiers n’ont pas été testés dans les logiciels externes.
- **Couverture du moteur** : les nouvelles fonctions texte sont scalaires ; les jokers de `CHERCHE`/`TROUVE` ne sont pas pris en charge. `NBCAR` compte les unités UTF-16 ; `SUPPRESPACE` normalise les espaces ASCII standards, pas toutes les espaces Unicode. Le moteur reste un sous-ensemble des formules Excel.
- **Cloud et réseau** : le shell statique PWA est précaché. Les jetons d’authentification, les fichiers cloud privés et les données Firestore ne le sont pas. Les services en ligne existants demandent une connexion.
- **Publication** : aucune modification n’a été poussée au dépôt GitHub et le site public n’a pas été déployé depuis cet environnement.

## 6. Essais prioritaires après publication

1. Publier l’archive à la racine du dépôt en conservant les configurations Firebase/Drive et les règles déjà présentes dans le dépôt.
2. Recharger le site, vérifier que le cache `jacopo-os-v34-shell` s’installe et que le bureau démarre normalement en ligne et après une première mise en cache.
3. Se connecter avec deux comptes de test distincts ; vérifier les documents, préférences et fichiers Drive de chaque utilisateur et confirmer qu’aucun élément n’apparaît dans l’autre compte.
4. Dans le Tableur, recalculer les dix fonctions texte sur des cellules et exporter un XLSX ; ouvrir le fichier avec Excel ou LibreOffice pour vérifier les formules et les valeurs.
5. Tester les raccourcis Présentation, PDF, Finder et Notes avec les champs de texte et contrôles focalisés, en modes clair/sombre et avec mouvement réduit.
6. Importer des fichiers de taille réelle dans les applications concernées et vérifier les limites mémoire/navigateur.

## 7. Commandes pour rejouer les contrôles

Depuis la racine extraite :

```sh
node --test tests/*.test.mjs
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
```

Les contrôles CSS, d’imports, HTML, shell HTTP et empreintes sont détaillés ci-dessus et peuvent être rejoués avec les mêmes outils Python/Node. Le manifeste `V34_FILE_MANIFEST.txt` permet de vérifier les empreintes des fichiers après extraction.
