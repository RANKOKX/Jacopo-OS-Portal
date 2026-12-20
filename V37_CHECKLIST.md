# Jacopo OS Portal — Checklist V37.0

Date de contrôle : 20 décembre 2026  
Base de travail : `jacopo-os-portal-v36-current.zip` (archive fournie dans cette conversation).  
Version : `37.0.0` · Service Worker : `jacopo-os-v37-shell` · cache URL actif : `v=37.0`.

## Résumé de livraison

La V37 ajoute le **tri hiérarchique jusqu’à trois niveaux** au Tableur. Chaque niveau définit sa propre colonne, son ordre croissant/décroissant et son type (automatique, texte, nombre ou date). Le tri est stable, conserve les lignes complètes, maintient les cellules vides en bas, utilise les valeurs calculées disponibles pour comparer les formules et s’intègre au mécanisme existant de sauvegarde, Annuler/Rétablir, styles, validations et translation des références relatives des formules déplacées.

Le dialogue est accessible au clavier, permet d’ajouter/retirer les critères, empêche les colonnes répétées, propose la conservation de la première ligne comme en-tête et prévisualise les paramètres avant application. Le moteur et les commandes restent locaux au navigateur. Aucun CDN, service ou paquet tiers supplémentaire n’est introduit.

## Liste exacte des fichiers

### Ajoutés (6)

```text
assets/v37-workspace.js
assets/v37-golden-gate.css
tests/v37-workspace.test.mjs
tests/v37-integration.test.mjs
V37_CHECKLIST.md
V37_FILE_MANIFEST.txt
```

### Modifiés (11)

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
```

### Inchangés (166)

Tous les autres fichiers présents dans la V36, notamment les fonds d’écran et crédits, les icônes, les modules/applications précédents, les règles et configurations. Aucun fichier n’a été supprimé.

Total final : **183 fichiers** (6 ajoutés, 11 modifiés, 166 inchangés, 0 supprimé). Le détail fichier par fichier et les empreintes se trouvent dans `V37_FILE_MANIFEST.txt`.

## Protections vérifiées

Les empreintes SHA-256 des fichiers suivants correspondent à celles de l’archive V36 fournie :

| Fichier | SHA-256 |
|---|---|
| `firebase-config.js` | `5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86` |
| `google-drive-config.js` | `6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e` |
| `firestore.rules` | `7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1` |
| `storage.rules` | `7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8` |

`privacy.html` existe toujours et a été mise à jour pour refléter V37. Le Dock est réaffirmé en bas. Le Pack, Shop, applications installées, widgets, fonds/crédits, PWA et verrouillage local hérités ne sont pas supprimés. Aucun scope OAuth Drive au-delà de `drive.file`, paiement ou exigence Firebase Blaze n’est ajouté.

## Auto-contrôle exécuté

Contrôles exécutés sur le dossier de travail :

| Contrôle | Résultat |
|---|---:|
| `node --test tests/*.test.mjs` | **559/559 réussis** |
| `node --check` sur les scripts `.js` et `.mjs` | **62/62 réussis** |
| Analyse CSS avec `tinycss2` | **30/30 sans erreur de parsing** |
| Références locales `src`/`href` de `index.html` et `privacy.html` | **48 vérifiées, 0 manquante** |
| Imports ES modules relatifs | **144 vérifiés, 0 manquant** |
| Entrées du précache Service Worker | **152 uniques, 0 fichier local manquant** |
| Requêtes HEAD HTTP sur les 152 ressources du shell | **152/152 HTTP 200** |
| Déclarations de fonctions nommées en doublon détectées par l’audit statique | **0** |
| Séquences `\n` littérales dans les 4 nouveaux fichiers source/test V37 | **0** |
| Configurations/règles protégées identiques à la V36 | **4/4** |

Les 559 tests comprennent les suites héritées V13 à V36, ainsi que les tests V37 portant sur les critères à deux et trois niveaux, les directions indépendantes, les nombres français, les dates, les vides, la stabilité, les formules calculées et leur déplacement, les en-têtes, les limites, la validation des paramètres et la compatibilité des options mono-colonne V36.

Les 152 ressources HTTP ont été demandées avec un serveur HTTP local démarré explicitement sur le dossier V37. `unzip -t` et une extraction dans un dossier vierge ont également été exécutés ; les tests et contrôles ont ensuite été rejoués depuis cette extraction.

## Limites connues

- La limite de la fonction est de **3 critères**, **10 000 lignes** et **200 colonnes** ; le tri vise les lignes utilisées de la feuille active.
- Pas de critères personnalisés, de tri par couleur/format, de listes de priorité définies par l’utilisateur, de plages partielles arbitraires ou de colonnes-clés calculées séparément du mécanisme de valeurs affichées existant.
- Les références relatives des formules présentes dans les lignes déplacées sont adaptées par le mécanisme historique V36. Les formules externes qui référencent directement les lignes réordonnées ne sont pas toutes réécrites comme le ferait un tableur de bureau complet.
- Les styles de cellule et validations associés aux lignes sont remappés. Les règles de mise en forme/structures externes à ces métadonnées ne deviennent pas des règles de tri natives supplémentaires.
- Les tests Node et HTTP ne certifient pas le rendu interactif, l’accessibilité à la souris, la fluidité GPU ni 60 FPS. Le lancement Chromium headless tenté dans l’environnement de préparation s’est terminé par un dépassement de délai ; aucun test visuel navigateur concluant n’est revendiqué.
- OAuth Google, multi-comptes Firebase, isolation Firestore en production, transferts Drive réels et ouverture Excel/LibreOffice n’ont pas été testés sur des comptes/services de production.
- La publication GitHub Pages n’a pas été effectuée dans cette tâche.

## Tests prioritaires après publication

1. Ouvrir le Tableur, effectuer un tri à deux puis trois critères avec des ordres et types différents ; vérifier les valeurs, styles et validations.
2. Utiliser Annuler/Rétablir immédiatement après le tri, puis recharger le classeur pour contrôler la persistance.
3. Contrôler les formules déplacées et les formules externes qui référencent les lignes réordonnées.
4. Tester le dialogue au clavier (Tab, Maj+Tab, Échap) et en clair/sombre sur Chrome, Safari et Firefox.
5. Tester la connexion de plusieurs comptes Google, les droits Firestore par UID et les opérations Drive dans le dépôt/projet de production.
6. Ouvrir les exports concernés dans Excel et LibreOffice.

## Publication

Archive statique prévue pour être intégrée à la racine du dépôt `RANKOKX/Jacopo-OS-Portal` et publiée par GitHub Pages, sans build. Conserver les configurations de production propres au dépôt lors de l’intégration. Cette archive n’a pas été poussée sur GitHub.


## Validation finale de l’archive

- `unzip -t Jacopo-OS-Portal-V37.zip` : aucune erreur de compression/intégrité.
- Extraction dans un dossier vide : **183 fichiers** retrouvés à la racine du projet, sans répertoire parent artificiel.
- Après extraction : **559/559 tests Node réussis**.
- Après extraction : **62/62 scripts** acceptés par `node --check` et **30/30 feuilles CSS** sans erreur de parsing.
- Après extraction : **48/48 références HTML locales**, **144/144 imports relatifs** et **152/152 ressources du shell** vérifiés ; les 152 ressources répondent HTTP 200 sur un serveur local.
- Manifeste : **183 chemins listés**, **182/182 empreintes SHA-256 vérifiées** (l’empreinte du manifeste est explicitement exclue pour éviter l’auto-référence).
- Les quatre fichiers Firebase/Drive/règles correspondent encore octet par octet à la base V36 fournie.

La taille et l’empreinte SHA-256 de l’archive finale sont indiquées dans le message de livraison ; le manifeste contient les empreintes des fichiers internes.
