# Jacopo OS Portal V27 — checklist de contrôle

## Périmètre livré

V27.0.0 ajoute quatre fonctions du Tableur : `MAX.SI.ENS`, `MIN.SI.ENS`, `NBVAL` et `NB.VIDE`. Elles sont intégrées à l’évaluation des formules, aux références de cellules et plages, au Guide formules ainsi qu’à la conversion des noms français pour les exports XLSX.

### Comportements testés

- `MAX.SI.ENS` et `MIN.SI.ENS` acceptent plusieurs paires plage/critère, des comparateurs (`=`, `<>`, `<`, `>`, `<=`, `>=`), les jokers `*`/`?` et l’échappement `~`.
- Les plages de calcul et les plages de critères doivent être rectangulaires et de mêmes dimensions.
- Les textes, booléens et cellules vides de la plage cible sont ignorés ; les erreurs de plage cible ne sont propagées que pour les lignes retenues.
- Les erreurs dans les plages de critères sont propagées.
- Aucun résultat numérique correspondant renvoie `0` pour MAX/MIN SI ENS.
- `NBVAL` compte les erreurs et les cellules contenant une formule même si elles affichent un texte vide.
- `NB.VIDE` compte les cellules réellement vides et les formules qui renvoient un texte vide, mais pas les erreurs.
- Les cellules contenant des formules V27 peuvent être lues par les fonctions V27 et par les formules/agrégats historiques V26.
- Le convertisseur XLSX traduit `MAX.SI.ENS` → `MAXIFS`, `MIN.SI.ENS` → `MINIFS`, `NBVAL` → `COUNTA` et `NB.VIDE` → `COUNTBLANK`, sans modifier les textes littéraux entre guillemets.

## Fichiers V27

### Ajoutés (5)

```text
V27_CHECKLIST.md
V27_FILE_MANIFEST.txt
assets/v27-golden-gate.css
assets/v27-workspace.js
tests/v27-workspace.test.mjs
```

### Modifiés (18)

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
assets/v14-workspace.js
assets/v15-workspace.js
assets/v16-workspace.js
assets/v18-workspace.js
assets/v21-workspace.js
assets/v22-workspace.js
assets/v23-workspace.js
assets/v24-workspace.js
assets/v25-workspace.js
assets/v26-workspace.js
hig-review.md
index.html
manifest.webmanifest
privacy.html
service-worker.js
```

Les références de cache des modules et feuilles de style historiques sont réactualisées en `v=27.0`. Les 105 autres fichiers V26 sont inchangés. Aucun fichier V26 n’est supprimé : la V27 contient 128 fichiers.

## Tests unitaires

- 35 tests V27 dédiés couvrent :
  - version, cache, limites et catalogue ;
  - MAX/MIN SI ENS, valeurs numériques, plusieurs critères, jokers et casse ;
  - résultats sans correspondance, erreurs et plages aux dimensions incompatibles ;
  - plages trop grandes et plafond de comparaisons ;
  - critères provenant de cellules calculées ;
  - NBVAL sur les cellules simples, plages, erreurs et formules qui renvoient `""` ;
  - NB.VIDE sur cellules vides, formules vides, erreurs et références invalides ;
  - références circulaires, formules imbriquées et dépendances vers des cellules V27 ;
  - compatibilité avec les formules historiques et conversion XLSX.
- Les 259 tests V13 à V26 sont conservés.
- Total exécuté : **294 tests réussis, aucun échec, aucun test ignoré**.

## Contrôles statiques et PWA

Résultats V27 après exécution finale sur le dossier de travail puis répétition depuis l’archive extraite :

- 294/294 tests Node réussis ;
- 37 fichiers JavaScript/MJS vérifiés avec `node --check`, sans erreur ;
- 20 feuilles CSS analysées par tinycss2, sans erreur de parsing ;
- 58 identifiants HTML dans `index.html`, tous uniques ;
- 30 références locales HTML vérifiées, aucune cible manquante ;
- 86 imports ES relatifs analysés, aucune cible manquante ;
- 83 ressources locales déclarées par le Service Worker, toutes présentes ;
- les 83 ressources Service Worker ont répondu HTTP 200 individuellement sur un serveur statique local ;
- manifeste PWA JSON valide ;
- 570 déclarations de fonctions nommées analysées, aucun doublon dans un même fichier ;
- aucun `eval()` ou `new Function()` dans le module V27 ;
- aucun `\n` littéral dans les trois nouveaux fichiers de code, style et tests ;
- 128 fichiers dans l’archive, sans erreur CRC ;
- 127 empreintes SHA-256 vérifiées (manifeste exclu).

Les quatre fichiers sensibles ont été comparés octet par octet à l’archive V26 :

- `firebase-config.js` : identique ;
- `google-drive-config.js` : identique ;
- `firestore.rules` : identique ;
- `storage.rules` : identique.

Aucun paiement, plan Firebase Blaze, scope Drive supplémentaire, permission OAuth ou bibliothèque tierce n’est ajouté. Le scope Google Drive reste `drive.file`. Le Dock demeure fixé en bas.

## Limites et essais de production

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites incluent notamment :

- plages limitées à 250 000 cellules ;
- 255 arguments maximum ;
- MAX/MIN SI ENS limités à 2 000 000 de comparaisons par formule ;
- pas de plages non contiguës, noms de plage, références inter-feuilles ou externes, macros, tableaux dynamiques ni critères construits par concaténation à la volée ;
- `NB.VIDE` n’accepte qu’une seule plage/référence ;
- le recalcul est effectué par le moteur Jacopo dans le navigateur, pas par un moteur Excel tiers.

Les tests locaux ne certifient pas :
- le rendu visuel interactif complet dans Safari, Chrome et Firefox ;
- la fluidité/FPS sur des appareils réels ;
- l’authentification Google, l’isolation Firestore entre comptes ou les sauvegardes Drive réelles ;
- le fonctionnement du Service Worker sur GitHub Pages après publication ;
- l’ouverture/recalcul des fichiers XLSX dans Excel ou LibreOffice.

Une tentative de lancement Chromium headless sur l’environnement local n’a pas produit de DOM exploitable avant expiration du délai ; aucune validation visuelle complète n’est revendiquée. Ces essais restent à effectuer après déploiement avec les navigateurs et comptes de production.

## Commandes de vérification

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```
