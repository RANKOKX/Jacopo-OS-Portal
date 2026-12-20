# Jacopo OS Portal V26 — checklist de contrôle

## Périmètre livré

V26.0.0 ajoute quatre fonctions du Tableur : `NB.SI`, `SOMME.SI`, `MOYENNE.SI` et `SOMMEPROD`. Elles sont intégrées à l’évaluation de formules, au Guide formules et à la conversion des noms français pour XLSX.

## Tests unitaires

- 35 tests dédiés V26, couvrant :
  - version, cache, limites et catalogue ;
  - opérateurs de critères, jokers, casse, blancs et critères référencés ;
  - comportement de `SOMME.SI` et `MOYENNE.SI` avec/sans plages de somme/moyenne ;
  - arguments invalides, dimensions incompatibles et erreurs ;
  - `SOMMEPROD` avec une plage, plusieurs plages, scalaires diffusés, textes, cellules calculées et fonctions V26 imbriquées ;
  - erreurs et références circulaires ;
  - limites de plage et plafond d’opérations ;
  - compatibilité des formules antérieures et conversion XLSX, y compris les littéraux entre guillemets.
- Les suites héritées V13 à V25 sont conservées.

## Contrôles de livraison à relancer

Depuis la racine du projet :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

Vérifier également :
- les ressources du Service Worker, toutes présentes dans l’archive ;
- les références HTML et imports ES locaux ;
- l’absence de doublons d’identifiants HTML et de déclarations de fonctions dans un même fichier ;
- le JSON du manifeste PWA ;
- les empreintes SHA-256 et l’intégrité CRC du ZIP ;
- l’identité des quatre fichiers sensibles avec la V25 ;
- l’absence de `\n` littéral dans les trois nouveaux fichiers de code, style et tests.

## Résultats finaux

Résultats V26 après exécution finale :
- 259/259 tests Node réussis (224 tests hérités V13–V25 + 35 tests V26), aucun échec ou test ignoré ;
- 35 fichiers JavaScript/MJS vérifiés avec `node --check`, sans erreur ;
- 19 feuilles CSS analysées sans erreur ;
- 58 identifiants HTML uniques dans `index.html` ;
- 81 ressources Service Worker uniques, toutes présentes ; les 81 requêtes HTTP locales répondent 200 ;
- 123 fichiers dans l’archive : 5 ajouts, 17 fichiers modifiés et 101 fichiers inchangés ; aucun fichier supprimé ;
- 122 empreintes SHA-256 vérifiées (manifeste exclu) et ZIP sans erreur CRC.
Les tests ont été rejoués depuis l’archive extraite, pas seulement depuis le dossier de travail.

## Limites et essais de production

Les tests unitaires ne certifient pas :
- le rendu interactif complet dans Safari, Chrome et Firefox ;
- la fluidité ou les FPS sur appareils réels ;
- l’authentification Google, l’isolation Firestore entre comptes ou les sauvegardes Drive réelles ;
- le fonctionnement du Service Worker sur GitHub Pages après déploiement ;
- le recalcul réel des fichiers XLSX dans Excel ou LibreOffice.

Une tentative de démarrage Chromium headless sur le serveur local a été bloquée par l’environnement (`ERR_BLOCKED_BY_ADMINISTRATOR`) ; aucune validation visuelle DOM complète n’est revendiquée. Ces essais restent à effectuer avec les comptes et navigateurs de production. Les capacités et limites du sous-ensemble de formules sont documentées dans `README.md`.
