# Checklist de livraison — Jacopo OS Portal V20

Date de contrôle : 20 décembre 2026  
Base de travail : `jacopo-os-portal-v19-current.zip` fournie dans la conversation.  
Version produite : `20.0.0`.

## Résultat des contrôles exécutés

| Contrôle | Résultat |
|---|---:|
| Fichiers JavaScript / MJS passés à `node --check` | 23 / 23 |
| Tests Node (suites V13 à V20) | 118 réussis / 0 échec |
| Feuilles CSS analysées avec tinycss2 | 13 / 13, 0 erreur |
| Identifiants dans `index.html` | 58, 0 doublon |
| Références locales `href` / `src` de `index.html` et `privacy.html` | 0 cible manquante |
| Imports ES locaux | 0 cible manquante |
| Manifeste PWA | JSON valide |
| Entrées du shell Service Worker | 69 / 69 présentes, toutes uniques |
| Requêtes HTTP locales du shell | 69 / 69 réponses 200, corps lus |
| Fichiers protégés identiques à la V19 | 4 / 4 |
| Ressources V19 supprimées | 0 |
| Entrées ZIP endommagées | 0 |

## Tests fonctionnels V20

Les 20 tests V20 couvrent :
- version et nom du cache ;
- catalogue d’aide et ses 23 entrées ;
- NOMPROPRE, EXACT, REMPLACER, REPETER, EPURAGE, CAR et CODE ;
- SIGNE, TRONQUE, FACT, COMBIN, PGCD, PPCM et LOG10 ;
- conversion degrés/radians et fonctions trigonométriques, dont ATAN2 ;
- cellules contenant une valeur ou une formule V20 ;
- propagation des erreurs et détection des références circulaires ;
- conservation des moteurs de formules V19/V15 ;
- rejet des noms inconnus et des expressions qui tenteraient d’exécuter du code ;
- conversion des 23 noms du guide vers les fonctions XLSX attendues, sans modifier les chaînes citées ; validité de chaque exemple affiché dans le guide.

## Préservation exacte

Comparaison octet par octet avec l'archive V19 :
- `firebase-config.js` : identique ;
- `google-drive-config.js` : identique ;
- `firestore.rules` : identique ;
- `storage.rules` : identique.

88 fichiers de base conservés ; 8 fichiers modifiés ; 5 fichiers ajoutés ; aucun fichier supprimé. Total de l'archive : 93 fichiers.

## Fichiers ajoutés

```text
V20_CHECKLIST.md
V20_FILE_MANIFEST.txt
assets/v20-golden-gate.css
assets/v20-workspace.js
tests/v20-workspace.test.mjs
```

## Fichiers modifiés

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

## Limites des vérifications

Les tests unitaires et contrôles statiques ne constituent pas une validation complète du navigateur. Aucun test visuel Playwright/Safari/Chrome de bout en bout n'est déclaré ici. Les tests OAuth Google, règles Firestore/Storage distantes, isolation réelle de deux comptes et écritures Drive n'ont pas été exécutés : ils nécessitent le projet Firebase et les comptes de production.

Le contrôle HTTP a été réalisé sur un serveur statique local, pas sur GitHub Pages. Il ne prouve pas que le déploiement distant est publié ni que les anciens caches de tous les navigateurs sont évacués.

## Tests prioritaires après publication

1. Ouvrir le Tableur, rechercher une fonction dans « Guide formules », insérer un exemple, le modifier, l'annuler/rétablir et enregistrer.
2. Exporter un classeur XLSX comprenant les fonctions V20 et l'ouvrir dans Excel ou LibreOffice. Vérifier les résultats recalculés.
3. Vérifier un ancien classeur V13–V19 et ses formules, feuilles, styles et métadonnées.
4. Tester le dialogue de formules au clavier, avec un lecteur d'écran, en clair/sombre et avec `forced-colors`.
5. Vérifier le Service Worker V20 sur HTTPS, notamment une première installation, une mise à jour et un rechargement hors ligne.
6. Tester Auth Google, deux comptes distincts, l'isolation `users/{uid}` et le scope Google Drive `drive.file`.
7. Parcourir les 21 applications sur Chrome, Safari et Firefox ; contrôler exports, codecs, pop-ups et permissions.
