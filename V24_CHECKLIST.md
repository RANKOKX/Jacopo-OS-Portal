# Checklist de contrôle — Jacopo OS Portal V24

Version contrôlée : **24.0.0**  
Base : archive V23 fournie dans cette conversation.  
Périmètre : extraction complète de la V24 finale, contrôles statiques, tests Node et serveur HTTP local.

## Résultats automatisés

| Contrôle | Résultat |
|---|---:|
| Fichiers dans la livraison | 113 |
| Fichiers V23 conservés | 108/108 |
| Fichiers V23 inchangés | 100 |
| Fichiers V23 modifiés | 8 |
| Nouveaux fichiers V24 | 5 |
| Fichiers JavaScript/MJS passés par `node --check` | 31/31 |
| Feuilles CSS analysées avec tinycss2 | 17/17, 0 erreur |
| Tests Node cumulés V13–V24 | 197 réussis, 0 échec, 0 ignoré |
| Ressources du shell PWA | 83 déclarées et présentes |
| Ressources testées sur le serveur HTTP local | 83 réponses HTTP 200 |
| Identifiants dans `index.html` | 58, aucun doublon |
| Références locales de `index.html` | 28, aucune cible manquante |
| Imports JavaScript/MJS statiques | aucune cible manquante |
| Déclarations de fonctions nommées | aucun doublon détecté dans un même fichier |
| Empreintes du manifeste contrôlées | 112 |
| Fichiers protégés identiques à V23 | 4/4 |
| Intégrité ZIP | 113 entrées, aucune erreur CRC |

Les 197 tests se composent des **173 tests historiques V13 à V23** et des **24 tests V24**. Les nouveaux tests couvrent les cinq fonctions de classement, les erreurs, les cellules vides et textuelles, les ex æquo, les ordres croissant/décroissant, les références de cellules calculées, les cycles, les limites et les conversions XLSX.

Les 31 fichiers `.js` et `.mjs` ont chacun été contrôlés individuellement avec `node --check`. Les 17 feuilles CSS ont été analysées avec tinycss2. Les documents HTML, identifiants, références locales, imports ES, manifeste PWA et URL du shell Service Worker ont été contrôlés sur l'extraction finale.

Les 83 URL du shell Service Worker ont été demandées depuis un serveur statique local ; chacune a répondu HTTP 200. Les URL historiques requises par les imports ES transitifs sont incluses avec leurs paramètres de requête exacts.

## Fichiers ajoutés et modifiés

**Ajoutés :**
```text
V24_CHECKLIST.md
V24_FILE_MANIFEST.txt
assets/v24-golden-gate.css
assets/v24-workspace.js
tests/v24-workspace.test.mjs
```

**Modifiés :**
```text
README.md
THIRD_PARTY_NOTICES.md
app.js
hig-review.md
index.html
manifest.webmanifest
privacy.html
service-worker.js
```

Les 108 fichiers V23 sont présents ; aucun n'a été supprimé. Les quatre fichiers Firebase/Drive et règles ont été comparés par SHA-256 à l'archive V23 :

- `firebase-config.js` — identique ;
- `google-drive-config.js` — identique ;
- `firestore.rules` — identique ;
- `storage.rules` — identique.

## Contrôles de sécurité et de version

- Aucun `eval()` ni `new Function()` dans le nouveau moteur V24.
- Aucun nom de fonction déclaré deux fois par fichier dans les scripts JS/MJS.
- Aucun `\\n` littéral dans les trois nouveaux fichiers de code/style/test.
- Le cache Service Worker est `jacopo-os-v24-shell`.
- Les ressources principales de la page, de l'application et du manifeste utilisent `v=24.0`.
- Le module V24 importe la V23 avec le paramètre exact `v=24.0` ; les dépendances historiques nécessaires aux modules V23 à V13 sont préservées dans le shell.
- Aucune bibliothèque externe ou nouvelle permission OAuth n'est ajoutée.
- Google Drive conserve le scope `drive.file` ; aucun service Blaze ni paiement n'est ajouté.
- Le Dock est toujours forcé en bas par le wrapper de compatibilité existant et réappliqué par le wrapper V24.

## Limites fonctionnelles V24

La V24 ajoute cinq fonctions au Tableur : `GRANDE.VALEUR`, `PETITE.VALEUR`, `RANG.EQ`, `RANG.MOYEN` et `MOYENNE.REDUITE`.

Les plages acceptées sont rectangulaires et limitées à 250 000 cellules, dans la limite du classeur (10 000 lignes × 200 colonnes). Les cellules vides et textuelles rencontrées dans les plages sont ignorées ; les erreurs de cellules sont propagées. `GRANDE.VALEUR` et `PETITE.VALEUR` exigent un rang entier valide. `RANG.EQ` classe par ordre décroissant par défaut ; tout ordre non nul inverse le classement. `RANG.MOYEN` moyenne les positions occupées par les ex æquo. `MOYENNE.REDUITE` accepte un pourcentage entre 0 et 1 et supprime symétriquement le nombre de points arrondi vers le bas au nombre pair le plus proche.

Ce moteur est un sous-ensemble Jacopo compatible avec les fonctions documentées, pas un remplacement complet d'Excel. Les références non contiguës, noms de plage, références inter-feuilles ou externes, tableaux dynamiques, macros et moteur complet de recalcul XLSX ne sont pas fournis. Le parcours d'export écrit les noms Excel correspondants ; l'ouverture et le recalcul par un logiciel tiers doivent encore être vérifiés.

La V24 améliore le Tableur et son guide. Elle ne réécrit pas les moteurs métier des 20 autres applications, qui conservent leurs fonctions antérieures.

## Tests prioritaires après publication

1. Publier sur GitHub Pages et vérifier une installation fraîche du Service Worker V24, puis un rechargement hors ligne du shell.
2. Ouvrir le Tableur et essayer les cinq fonctions avec des données connues, des cellules vides, des textes et une erreur.
3. Exporter un classeur XLSX qui contient les cinq fonctions ; l'ouvrir et le recalculer dans Excel et LibreOffice pour comparer les résultats.
4. Tester la connexion Google réelle, les règles Firestore et l'isolation des données entre deux comptes distincts.
5. Tester création, lecture et mise à jour des fichiers dans le Drive autorisé avec le scope `drive.file`.
6. Parcourir les interfaces et raccourcis dans Safari, Chrome et Firefox, en modes clair/sombre et avec contraste forcé.
7. Mesurer les performances sur les appareils cibles ; aucun objectif de 60 FPS n'est certifié par les tests Node.

## Ce qui n'a pas été certifié

Les tests automatisés et HTTP locaux ne prouvent pas le bon fonctionnement d'OAuth, des règles Firebase distantes, de Google Drive en production, d'Excel/LibreOffice, du rendu graphique dans chaque navigateur ni des performances. Ces essais nécessitent le site publié et des comptes/appareils réels. Une tentative Chromium headless sur le serveur local a dépassé le délai imposé sans produire de DOM exploitable ; aucune validation graphique complète n'est revendiquée. Aucun résultat de production n'est revendiqué ici.
