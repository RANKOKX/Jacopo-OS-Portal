# Jacopo OS Portal V35 — checklist de livraison et d’auto-contrôle

Date de préparation : 20 décembre 2026  
Base de travail : `jacopo-os-portal-v34-current.zip` (165 fichiers).  
Version : `35.0.0` · Service Worker : `jacopo-os-v35-shell` · cache de première couche : `v=35.0`.

## Résultat de la livraison

- [x] Archive V35 complète préparée à la racine du projet, prête à intégrer au dépôt GitHub Pages.
- [x] 171 fichiers au total : 6 ajouts, 9 modifications, 156 fichiers conservés sans changement.
- [x] Aucun fichier de la V34 supprimé.
- [x] `privacy.html`, PWA, Shop, applications installées, Pack, widgets, fonds d’écran, crédits et mot de passe local existant conservés.
- [x] Le Dock est forcé en bas de l’écran ; aucune préférence de position n’est ajoutée.
- [x] Les versions et références de la première couche utilisent `35.0` ; les dépendances historiques explicitement utilisées restent précachées sous leurs URL locales `34.0` et `33.0`.
- [x] Aucun nouveau paquet, CDN, police, API distante, scope OAuth, permission Drive ou service payant ajouté.
- [x] Le contenu et les formules continuent à utiliser le classeur Jacopo existant ; pas de remplacement du moteur historique.

## Nouveautés fonctionnelles V35

### Tableur — outils de plage

- [x] Bouton « Outils de plage… » ajouté à la barre du Tableur.
- [x] Cellule active utilisée comme cellule source ; adresse finale saisie en notation A1.
- [x] Remplissage vers le bas ou vers la droite par l’API native existante `fillRange`.
- [x] Traduction des références relatives assurée par le moteur historique V16 ; références absolues conservées selon les règles de ce moteur.
- [x] Copie de la plage au format TSV vers le presse-papiers après action explicite.
- [x] Export TSV d’une plage et export TSV de la zone utilisée de la feuille active.
- [x] Export UTF-8 avec BOM pour faciliter la détection des accents par les tableurs de bureau.
- [x] Validation des cellules, limites de 10 000 lignes et 200 colonnes, limite de volume de 200 000 cellules.
- [x] Sérialisation TSV avec échappement des guillemets, tabulations et retours de ligne intégrés aux cellules.
- [x] Dialogue accessible : libellé, annonce de prévisualisation, focus initial, retour du focus, fermeture par Échap et boucle de tabulation.
- [x] Aucun contenu de plage transmis à Firebase, Firestore, Google Drive ou à un service distant par les nouvelles commandes.

### Présentation, design et compatibilité

- [x] Feuille CSS V35 autonome : surfaces de contenu opaques, états de focus visibles, thème clair/sombre, couleurs forcées et mouvement réduit.
- [x] Les applications, fichiers de configuration et bibliothèques antérieurs restent présents.
- [x] Les icônes et polices existantes ne sont pas remplacées ; aucune nouvelle bibliothèque n’est chargée.

## Liste exacte des fichiers ajoutés

```text
assets/v35-golden-gate.css
assets/v35-workspace.js
tests/v35-integration.test.mjs
tests/v35-workspace.test.mjs
V35_CHECKLIST.md
V35_FILE_MANIFEST.txt
```

## Liste exacte des fichiers modifiés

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

## Fichiers inchangés

156 fichiers de l’archive V34 sont conservés octet par octet. La liste exhaustive et l’empreinte SHA-256 de chacun sont dans `V35_FILE_MANIFEST.txt`. Aucun fichier n’a été supprimé.

Les quatre fichiers protégés ont été comparés directement à la base V34 :

| Fichier | SHA-256 | Résultat |
|---|---|---|
| `firebase-config.js` | `5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86` | Identique |
| `google-drive-config.js` | `6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e` | Identique |
| `firestore.rules` | `7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1` | Identique |
| `storage.rules` | `7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8` | Identique |

## Auto-contrôle exécuté

| Contrôle | Résultat |
|---|---:|
| Tests Node historiques + V35 (`node --test tests/*.test.mjs`) | **521 réussis / 521** |
| Syntaxe Node (`node --check`) sur tous les fichiers `.js` et `.mjs` | **56 contrôlés / 0 erreur** |
| Analyse des feuilles CSS avec `tinycss2` | **28 contrôlées / 0 erreur de parsing** |
| Imports relatifs locaux dans les scripts | **0 chemin manquant** |
| Références locales `src`/`href` de `index.html` et `privacy.html` | **0 ressource manquante** |
| Entrées du cache `SHELL` du Service Worker | **148** |
| Réponses HTTP locales des ressources du `SHELL` | **148 × HTTP 200** |
| Entrées de cache Service Worker en double | **0** |
| Identifiants dans `index.html` | **58 / aucun doublon** |
| Déclarations de fonctions nommées en double (audit textuel par fichier) | **0 détectée** |
| Séquences échappées `\\n` / `\\r` dans les fichiers V35 ajoutés et le bloc V35 de `app.js` | **0** |
| Fichiers protégés identiques à la base | **4 / 4** |
| Fichiers V34 supprimés | **0** |

Les 148 ressources PWA ont été demandées à un serveur HTTP local depuis les chemins déclarés par le Service Worker. Les statuts HTTP 200 confirment l’existence et le service local de ces ressources ; cela ne constitue pas un test de déploiement GitHub Pages.

## Limites non couvertes

- Aucun test visuel interactif complet dans Safari, Chrome ou Firefox n’est revendiqué. La suite prouve la syntaxe, les imports, les tests logiques, les chemins locaux et le service HTTP ; elle ne mesure ni fluidité GPU ni 60 FPS.
- Aucun parcours OAuth/Firebase réel avec plusieurs comptes n’a été exécuté. Les paramètres de production et règles du dépôt doivent encore être vérifiés après publication.
- Aucun transfert réel Google Drive ni test d’isolation Firestore en production n’est revendiqué.
- Aucun aller-retour du TSV par Microsoft Excel ou LibreOffice n’a été exécuté. Le TSV transporte du contenu brut et des formules, mais pas les mises en forme, graphiques, validations, volets figés ni métadonnées propres au classeur.
- Les outils de remplissage ne sont pas une poignée de recopie Excel ; ils gèrent seulement une direction verticale ou horizontale depuis une cellule source active.
- Le classeur reste un sous-ensemble des fonctionnalités Excel. Les limites historiques (10 000 lignes, 200 colonnes) demeurent.
- Les dépendances historiques utilisant des CDN ou services externes restent soumises à la connexion et à leurs conditions/licences d’origine ; la V35 n’en ajoute pas.

## Tests prioritaires après publication

1. Ouvrir le site publié en HTTPS, vérifier le démarrage, le cache `jacopo-os-v35-shell` et le rechargement complet.
2. Dans le Tableur, tester remplissage vertical/horizontal avec formules relatives et absolues, copie TSV, export de plage et export de feuille.
3. Importer les TSV dans Excel et LibreOffice et contrôler les accents, guillemets, tabulations et formules.
4. Tester avec deux comptes Google distincts l’authentification, l’isolation `users/{uid}` et les fichiers Drive personnels sous le seul scope `drive.file`.
5. Vérifier les thèmes clair/sombre et la navigation clavier dans un navigateur réel.

## Commandes reproductibles

```sh
node --test tests/*.test.mjs
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
```

**Conclusion : contrôles locaux exécutés et réussis. La V35 est préparée pour publication ; elle n’a pas été déployée sur GitHub Pages depuis cette session.**
