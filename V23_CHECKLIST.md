# Checklist de contrôle — Jacopo OS Portal V23

Version contrôlée : **23.0.0**  
Base : archive V22 fournie dans cette conversation.  
Périmètre : archive V23 extraite dans son intégralité, contrôles statiques, tests Node et serveur HTTP local.

## Résultats automatisés

| Contrôle | Résultat |
|---|---:|
| Fichiers dans la livraison | 108 |
| Fichiers V22 conservés | 103/103 |
| Fichiers V22 inchangés | 95 |
| Fichiers V22 modifiés | 8 |
| Nouveaux fichiers V23 | 5 |
| Fichiers JavaScript et MJS passés par `node --check` | 29 |
| Feuilles CSS analysées | 16 |
| Tests Node cumulés V13–V23 | 173 réussis, 0 échec, 0 ignoré |
| Ressources du shell PWA | 81 déclarées et présentes |
| Ressources testées sur le serveur HTTP local | 81 réponses HTTP 200 |
| Empreintes du manifeste contrôlées | 107 |
| Déclarations de fonctions scannées dans les JS/MJS | 490, sans doublon par fichier |
| Fichiers protégés identiques à V22 | 4/4 |

Les 173 tests se composent des **151 tests historiques V13 à V22** et des **22 tests V23**. Ils vérifient les fonctions précédentes ainsi que les nouvelles fonctions de régression et de corrélation, les erreurs, les cellules calculées, les formules imbriquées, les limites de plages, les cycles et la conversion des noms pour XLSX.

Les 29 fichiers `.js` et `.mjs` ont chacun été contrôlés individuellement avec `node --check`. Les 16 feuilles CSS ont été analysées avec tinycss2. Les documents HTML, identifiants, références locales, imports ES, manifeste PWA et URL du shell Service Worker ont été contrôlés sur l'extraction finale.

Les URL historiques encore présentes dans le Service Worker sont uniquement les versions exactes demandées par les imports ES transitifs des modules V13–V22. Elles sont mises en cache en plus des ressources actives `v=23.0` afin de préserver le chargement hors ligne du graphe de modules.

## Vérification de préservation

Ces quatre fichiers ont été comparés par SHA-256 à l'archive V22 :

- `firebase-config.js` — identique ;
- `google-drive-config.js` — identique ;
- `firestore.rules` — identique ;
- `storage.rules` — identique.

Les 103 fichiers V22 sont présents dans V23. Aucun fichier de base n'a été supprimé. Les cinq nouveaux fichiers sont les deux documents V23, le module de calcul, sa feuille CSS et sa suite de tests.

## Contrôles de sécurité et de version

- Aucun `eval()` ni `new Function()` dans le nouveau moteur V23.
- Aucun nom de fonction déclaré deux fois dans chacun des 29 fichiers JS/MJS (490 déclarations scannées).
- Aucun `\\n` littéral dans les trois nouveaux fichiers de code/style/test.
- Le cache Service Worker est `jacopo-os-v23-shell`.
- Les ressources principales de la page, de l'application et du manifeste utilisent `v=23.0`.
- Aucune bibliothèque externe ou nouvelle permission OAuth n'est ajoutée.
- Google Drive conserve le scope `drive.file` ; aucun service Blaze ni paiement n'est ajouté.
- Le Dock est toujours forcé en bas par le code de compatibilité existant.

## Limites fonctionnelles V23

La V23 ajoute huit fonctions de corrélation et de régression au Tableur : `CORREL`, `PEARSON`, `PENTE`, `ORDONNEE.ORIGINE`, `RSQ`, `COVARIANCE.P`, `COVARIANCE.S` et `PREVISION.LINEAIRE`.

Les deux séries d'une fonction à deux plages doivent avoir le même nombre de cellules après aplatissement. Les valeurs sont appariées par position ; les paires contenant une cellule vide ou textuelle sont ignorées ; les erreurs de cellule sont propagées. Les calculs de corrélation et de régression demandent assez de paires numériques et une variation suffisante. Les plages sont rectangulaires et bornées à 250 000 cellules, dans la limite du classeur (10 000 lignes × 200 colonnes).

Ce moteur est un sous-ensemble Jacopo compatible avec les fonctions documentées, pas un remplacement complet d'Excel. Les références non contiguës, noms de plage, références inter-feuilles ou externes, tableaux dynamiques, macros et moteur complet de recalcul XLSX ne sont pas fournis. Le parcours d'export écrit les noms Excel correspondants ; l'ouverture et le recalcul par un logiciel tiers doivent encore être vérifiés.

La V23 améliore le Tableur et son guide. Elle ne réécrit pas les moteurs métier des 20 autres applications, qui conservent leurs fonctions antérieures.

## Tests prioritaires après publication

1. Publier sur GitHub Pages et vérifier une installation fraîche du Service Worker V23, puis un rechargement hors ligne du shell.
2. Ouvrir le Tableur et essayer les huit fonctions avec des données connues, des cellules vides, des textes et une erreur.
3. Exporter un classeur XLSX qui contient les huit fonctions ; l'ouvrir et le recalculer dans Excel et LibreOffice pour comparer les résultats.
4. Tester la connexion Google réelle, les règles Firestore et l'isolation des données entre deux comptes distincts.
5. Tester création, lecture et mise à jour des fichiers dans le Drive autorisé avec le scope `drive.file`.
6. Parcourir les interfaces et raccourcis dans Safari, Chrome et Firefox, en modes clair/sombre et avec contraste forcé.
7. Mesurer les performances sur les appareils cibles ; aucun objectif de 60 FPS n'est certifié par les tests Node.

## Ce qui n'a pas été certifié

Les tests automatisés et HTTP locaux ne prouvent pas le bon fonctionnement d'OAuth, des règles Firebase distantes, de Google Drive en production, d'Excel/LibreOffice, du rendu graphique dans chaque navigateur ni des performances. Ces essais nécessitent le site publié et des comptes/appareils réels. Le lancement Chromium headless tenté dans cet environnement n’a pas rendu le DOM avant le délai imposé ; la validation visuelle reste donc à faire. Aucun résultat de production n’est revendiqué ici.
