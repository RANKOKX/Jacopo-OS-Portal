# Jacopo OS Portal V22 — auto-contrôle et tests

Date de contrôle : 20 décembre 2026  
Base de comparaison : `jacopo-os-portal-v21-current.zip` fourni dans la conversation.  
Archive livrée : `Jacopo-OS-Portal-V22.zip`.

## Résultat global

- Base V21 : 98 fichiers.
- V22 : 103 fichiers.
- 5 fichiers ajoutés, 8 fichiers modifiés, 90 fichiers inchangés.
- 0 fichier supprimé.
- Les 4 fichiers sensibles (`firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules`) sont identiques octet par octet à la V21.

## Contrôles automatisés effectués

| Contrôle | Résultat |
|---|---:|
| Suites Node historiques V13–V21 + V22 | 151 réussis, 0 échoué, 0 ignoré |
| Fichiers `.js` et `.mjs` passés à `node --check` | 27/27 |
| Feuilles CSS analysées avec tinycss2 | 15, 0 erreur de parsing |
| Identifiants dans `index.html` | 58, aucun doublon |
| Références locales `src`/`href` dans les 2 pages HTML | 36, aucune cible manquante |
| Imports JavaScript locaux statiques analysés | 41, aucune cible manquante |
| Ressources déclarées dans le shell Service Worker | 73/73 présentes |
| Requêtes GET locales des ressources du shell | 73/73 HTTP 200 |
| Manifeste PWA | JSON valide |
| Empreintes du manifeste | 102 fichiers listés et vérifiables (le manifeste ne se référence pas lui-même) |
| ZIP final | archive testée, aucune erreur CRC |

Vérifications spécifiques au code ajouté :

- Les 15 noms de fonctions déclarées dans `assets/v22-workspace.js` sont uniques.
- Aucun `eval()` ou `new Function()` dans ce module.
- Aucun `\\n` littéral dans les trois nouveaux fichiers de code (`v22-workspace.js`, `v22-golden-gate.css`, `v22-workspace.test.mjs`).
- Les fonctions V22 sont intégrées à l’évaluateur appelé par le Tableur et aux quatre parcours d’écriture/export XLSX présents dans `app.js` (enregistrement, export, sauvegarde automatique et export des classeurs).
- Les noms français des neuf fonctions sont convertis vers les noms Excel anglais lors de l’écriture de formules XLSX ; les textes littéraux entre guillemets sont préservés.

## Couverture des 15 tests V22

1. Version, cache, limites et catalogue hérités.
2. Écart-type de population et d’échantillon.
3. Variance de population et d’échantillon.
4. Quartiles et centiles inclusifs avec interpolation.
5. Mode, égalité de fréquence et absence de mode.
6. Moyennes géométrique et harmonique.
7. Plusieurs plages et texte ignoré dans les plages.
8. Fonctions statistiques imbriquées dans des expressions.
9. Cellules contenant une formule V22.
10. Compatibilité avec les formules V13–V21.
11. Erreurs de plages, références circulaires et propagation d’erreurs.
12. Rejet des fonctions inconnues et expressions exécutables.
13. Conversion XLSX des neuf fonctions sans modifier les chaînes.
14. Conversion de toutes les entrées V22 du guide.
15. Évaluation de chaque exemple du guide.

La suite totale contient également 136 tests historiques issus des versions précédentes ; total exécuté : 151 tests.

## Limites fonctionnelles connues

- Le moteur est un sous-ensemble Jacopo et non un moteur de calcul Microsoft Excel complet.
- Les plages sont rectangulaires et limitées à 250 000 cellules ; les adresses sont limitées à 10 000 lignes et 200 colonnes.
- Les plages non contiguës, noms de plage, références inter-feuilles et matrices dynamiques ne sont pas ajoutés.
- Dans les plages, les textes, cellules vides et booléens sont ignorés ; les erreurs de cellules sont propagées.
- `ECARTYPE.STANDARD` et `VAR.S` demandent au moins deux valeurs numériques.
- `QUARTILE.INCLURE` accepte un entier de 0 à 4 ; `CENTILE.INCLURE` accepte `k` de 0 à 1. Les deux utilisent l'interpolation inclusive `(n−1)×k`.
- `MODE.SIMPLE` renvoie le premier mode qui atteint la fréquence maximale ; sans répétition numérique, renvoie `#N/A`.
- Les moyennes géométrique et harmonique exigent des valeurs strictement positives.
- Les fonctions d'agrégat acceptent jusqu'à 255 arguments.
- L'ouverture et le recalcul d'un XLSX produit dans Excel/LibreOffice n'ont pas été certifiés dans ce contrôle.

## Tests manuels / production encore nécessaires

- Essayer le guide de formules et le Tableur dans Safari, Chrome et Firefox sur les tailles d'écran cibles.
- Ouvrir un XLSX exporté dans Excel et LibreOffice, vérifier les neuf fonctions, puis enregistrer/réouvrir le classeur.
- Vérifier les thèmes clair/sombre et le contraste forcé sur les vrais appareils cibles.
- Tester Firebase Auth Google, l'isolation Firestore entre deux comptes et les sauvegardes Drive avec le scope `drive.file` sur le projet publié.
- Vérifier le cycle d'activation/mise à jour du Service Worker V22 sur GitHub Pages et le démarrage hors ligne du shell statique.
- Effectuer un parcours visuel complet des 21 applications. Les tests Node n'équivalent pas à un test graphique de bout en bout.

## Périmètre de la livraison

V22 ajoute neuf fonctions statistiques au Tableur, enrichit le guide, convertit leurs noms lors de l'export XLSX et actualise l'habillage, les références de ressources et le cache PWA. Les autres applications héritent de leurs capacités V21 et antérieures ; cette version ne réécrit pas leurs moteurs.
