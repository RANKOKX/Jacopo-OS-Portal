# Jacopo OS Portal V25 — checklist de livraison et d'auto-contrôle

**Version :** 25.0.0  
**Base de travail :** `jacopo-os-portal-v24-current.zip` fournie dans la conversation  
**Archive :** `Jacopo-OS-Portal-V25.zip`  
**Hébergement visé :** GitHub Pages, dépôt `RANKOKX/Jacopo-OS-Portal`

## Nouveautés livrées

- Trois fonctions de critères multiples : `NB.SI.ENS` / `COUNTIFS`, `SOMME.SI.ENS` / `SUMIFS`, `MOYENNE.SI.ENS` / `AVERAGEIFS`.
- Opérateurs `>=`, `<=`, `<>`, `=`, `>` et `<` ; jokers texte `*` et `?`, échappés avec `~`.
- Comparaison textuelle insensible à la casse ; critères texte, nombres, booléens et références à des cellules.
- Plages rectangulaires de mêmes dimensions, cellules calculées, formules imbriquées et propagation des erreurs.
- Conversion des noms français en fonctions anglaises pour les formules XLSX ; textes littéraux entre guillemets préservés.
- Catégorie « Critères multiples » dans le Guide formules et finition Golden Gate dédiée.
- Cache PWA `jacopo-os-v25-shell`, ressources actives `v=25.0`.

## Fichiers

**Ajoutés (5) :**

```text
V25_CHECKLIST.md
V25_FILE_MANIFEST.txt
assets/v25-golden-gate.css
assets/v25-workspace.js
tests/v25-workspace.test.mjs
```

**Modifiés (8) :** `README.md`, `THIRD_PARTY_NOTICES.md`, `app.js`, `hig-review.md`, `index.html`, `manifest.webmanifest`, `privacy.html`, `service-worker.js`.

Les 113 fichiers V24 sont conservés ; 105 restent inchangés et les 8 ci-dessus sont modifiés. Aucun fichier V24 n'est supprimé. La livraison compte 118 fichiers.

## Contrôles automatisés réellement exécutés

- Tests Node : **224/224 réussis** (197 tests V13–V24 + 27 tests V25), 0 échec, 0 test ignoré.
- `node --check` : **33/33 fichiers JS/MJS** sans erreur.
- Analyse CSS par `tinycss2` : **18/18 feuilles**, 0 erreur de parsing.
- `manifest.webmanifest` : JSON valide.
- HTML : **58 identifiants** analysés, aucun doublon ; **34 références locales** contrôlées, aucune cible manquante.
- Modules : **64 imports locaux** analysés, aucune cible manquante.
- Service Worker : **85 URL uniques**, aucun doublon ; 85/85 ressources présentes et réponses HTTP 200 vérifiées sur un serveur statique local.
- Archive finale : extraction vérifiée, **118 fichiers**, aucune erreur CRC.
- Manifeste : **117 empreintes SHA-256** contrôlées après extraction ; le manifeste ne référence pas sa propre empreinte.
- Préservation par comparaison SHA-256 avec la V24 : `firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules` identiques.
- Les trois nouveaux fichiers de code/style/tests ne contiennent pas la séquence littérale `\n` ; le nouveau moteur n'utilise ni `eval()` ni `new Function()`.
- Les déclarations `function` analysées ne présentent pas de doublon de nom dans un même fichier.

## Couverture des 27 tests V25

1. Version, cache, limites et catalogue hérité.
2. Comptage selon plusieurs conditions et alias anglais.
3. Un seul couple de critères et opérateurs numériques.
4. Comparaison de texte sans distinction de casse.
5. Jokers `*` et `?`.
6. Échappement des jokers avec `~`.
7. Critères vides et non vides.
8. Critères numériques scalaires.
9. Somme conditionnelle multi-critères.
10. Ignorer texte et cellules vides de la plage de somme.
11. Moyenne conditionnelle multi-critères.
12. Ignorer les cellules non numériques de la plage moyenne.
13. Résultats lorsqu'aucune ligne ne correspond.
14. Dimensions et arité des plages.
15. Références invalides et plages trop grandes.
16. Limite de 2 000 000 de comparaisons par formule.
17. Propagation des erreurs des plages de critères et des sommes sélectionnées.
18. Ignorer une erreur de plage de somme sur une ligne non sélectionnée.
19. Erreurs provenant de cellules calculées.
20. Cellules calculées et références sans boucle.
21. Détection des références circulaires.
22. Formules V25 présentes dans une plage utilisée par une formule historique.
23. Imbrication des fonctions et critères stockés dans une cellule.
24. Compatibilité avec les moteurs et fonctions précédentes.
25. Conversion des trois fonctions vers les noms Excel.
26. Préservation des chaînes littérales et formules anciennes à l'export.
27. Rejet du dépassement de la limite d'arguments.

## Limites fonctionnelles

- Plages rectangulaires uniquement ; pas de références non contiguës, noms de plage, références inter-feuilles ou externes, macros, tableaux dynamiques ni moteur Excel complet.
- Jusqu'à 255 arguments (jusqu'à 127 paires plage/critère pour `NB.SI.ENS`). Les critères textuels sont limités à 512 caractères.
- Chaque plage est limitée à 250 000 cellules et une formule à 2 000 000 de comparaisons multi-critères.
- Les critères concaténés à la volée (`">="&A1`) ne sont pas pris en charge ; saisir le critère complet dans une cellule puis référencer cette cellule.
- Les erreurs dans les plages de critères sont propagées. Pour les plages de somme/moyenne, une erreur n'est propagée que si la ligne correspond aux critères.
- `SOMME.SI.ENS` ignore les valeurs non numériques de la plage de somme ; `MOYENNE.SI.ENS` calcule sur les seules valeurs numériques correspondantes et renvoie `#DIV/0!` si aucune ne reste.
- Les capacités métier des 20 autres applications ne sont pas réécrites par cette version ; elles héritent de la V24 et des versions antérieures.

## Tests prioritaires après publication

1. Sur GitHub Pages, vérifier l'installation du Service Worker V25 et un second chargement hors ligne du shell statique.
2. Dans le Tableur, essayer les trois fonctions avec plusieurs critères, caractères génériques, critères vides, plages calculées et erreurs.
3. Exporter un fichier XLSX contenant les trois fonctions ; l'ouvrir et le recalculer dans Excel puis LibreOffice.
4. Vérifier Auth Google, isolation Firestore entre deux comptes et règles `users/{uid}`.
5. Vérifier sauvegarde, lecture et mise à jour Google Drive avec le scope `drive.file`.
6. Parcourir les interfaces et raccourcis dans Safari, Chrome et Firefox, en clair/sombre et avec contraste forcé.
7. Mesurer les performances sur les appareils cibles ; aucun objectif de 60 FPS n'est certifié par les tests Node.

## Ce qui n'a pas été certifié

Les 85 URL ont répondu HTTP 200 sur un serveur statique local. En revanche, deux tentatives Chromium headless ont dépassé le délai de l'environnement sans produire de DOM exploitable. Aucune validation visuelle complète n'est donc revendiquée. OAuth, Firebase/Firestore distants, Google Drive, les exports dans Excel/LibreOffice et le comportement de la PWA sur GitHub Pages nécessitent encore des essais en production avec de vrais comptes et navigateurs.

Aucun résultat de production n'est revendiqué ici.
