# Checklist d’auto-contrôle — Jacopo OS Portal V29

Date : 20 décembre 2026  
Base : archive fournie `jacopo-os-portal-v28-current.zip`  
Livraison : `Jacopo-OS-Portal-V29.zip`

## Résumé des changements

### Fichiers ajoutés (5)

```text
V29_CHECKLIST.md
V29_FILE_MANIFEST.txt
assets/v29-golden-gate.css
assets/v29-workspace.js
tests/v29-workspace.test.mjs
```

### Fichiers modifiés (8)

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

Les 133 fichiers V28 sont tous conservés : 125 sont inchangés et 8 sont modifiés. Aucun fichier n’est supprimé. Le résultat final contient 138 fichiers.

## Fonctionnalités V29

Le Tableur ajoute quatre fonctions texte modernes :

- `TEXTEAVANT` / `TEXTBEFORE` : renvoie la partie précédant la n-ième occurrence d’un délimiteur. Occurrence négative depuis la fin, mode de casse 0/1, `match_end` 0/1 et valeur de remplacement facultative.
- `TEXTEAPRES` / `TEXTAFTER` : renvoie la partie suivant la n-ième occurrence, avec les mêmes modes.
- `JOINDRE.TEXTE` / `TEXTJOIN` : assemble plusieurs valeurs/plages avec un délimiteur et peut ignorer les éléments vides.
- `CONCAT` : concatène des textes, valeurs et plages rectangulaires dans l’ordre des lignes.

Les quatre fonctions acceptent les cellules calculées et les formules imbriquées. Les erreurs sont propagées et les références circulaires détectées. Les plages sont bornées à 250 000 cellules ; les textes produits sont limités à 32 767 caractères. `CONCAT` est limité à 255 arguments ; `JOINDRE.TEXTE` à 254 arguments au total.

La conversion XLSX traduit `TEXTEAVANT` en `TEXTBEFORE`, `TEXTEAPRES` en `TEXTAFTER`, `JOINDRE.TEXTE` en `TEXTJOIN` et conserve `CONCAT`. Les textes littéraux entre guillemets sont préservés.

Les vecteurs de recherche V28, les fonctions des versions antérieures et les conversions historiques restent disponibles.

## Tests automatisés

Commande exécutée après extraction de l’archive finale :

```sh
node --experimental-default-type=module --test tests/*.test.mjs
```

Résultat : **371 tests réussis, 0 échec, 0 ignoré**.

- Suites héritées V13 à V28 : 330 tests.
- Nouveaux tests V29 : 41 tests.

Les tests V29 couvrent les deux sens de découpe, délimiteurs multi-caractères, occurrences positives/négatives, casse, `match_end`, fallback, fallback paresseux, plages rectangulaires, cellules calculées, concaténation, éléments vides, booléens, limites de longueur, erreurs, cycles, références absolues, formules imbriquées, alias anglais et conversion XLSX.

## Vérifications statiques et structurelles

Contrôles exécutés sur le dossier, puis répétés sur l’extraction du ZIP :

| Contrôle | Résultat |
|---|---:|
| Fichiers JavaScript/MJS passés à `node --check` | 41/41 |
| Tests Node | 371/371 |
| Feuilles CSS analysées avec tinycss2 | 22, 0 erreur |
| Identifiants dans `index.html` | 58, 0 doublon |
| Références locales `href`/`src` de `index.html` | 33, aucune cible manquante |
| Imports ES relatifs analysés | 98, aucune cible manquante |
| Ressources listées dans le Service Worker | 87, 0 doublon |
| Ressources demandées sur serveur HTTP local | 87/87 HTTP 200 |
| Doublons de déclarations `function` nommées dans un fichier | 0 détecté |
| Nouveaux fichiers : séquence d’échappement backslash-n | 0 |
| Nouveau module : `eval()` / `new Function()` | 0 |

Le contrôle des déclarations de fonctions est un balayage statique par expression régulière et non une analyse AST complète. La syntaxe de tous les scripts est en revanche vérifiée par Node.

Chromium headless a été tenté sur le serveur local. Le premier lancement s’est arrêté sur une erreur GPU/DBus de l’environnement ; un second lancement est resté bloqué jusqu’au délai de contrôle. Aucun DOM n’a pu être récupéré ; aucune validation visuelle complète n’est revendiquée.

## Conservation des fichiers sensibles

Comparaison SHA-256 avec les fichiers de l’archive V28 source :

| Fichier | Résultat |
|---|---|
| `firebase-config.js` | Identique |
| `google-drive-config.js` | Identique |
| `firestore.rules` | Identique |
| `storage.rules` | Identique |

`privacy.html` est conservée ; les libellés de version et de cache sont actualisés. Les fonds et leurs crédits, le Shop, les applications, le Pack, les widgets, les préférences et la PWA sont maintenus.

Aucun paiement, plan Firebase Blaze, scope Drive ou permission OAuth supplémentaire n’est introduit. Le scope Google Drive reste `drive.file`. Aucune nouvelle bibliothèque ou police n’est ajoutée.

## Archive et empreintes

- ZIP final : 138 fichiers.
- Test CRC ZIP : aucune entrée corrompue.
- Manifeste : 138 chemins et tailles ; 137 empreintes SHA-256 (le manifeste ne contient pas sa propre empreinte).
- Empreintes du manifeste vérifiées après extraction : 137/137.

## Limites et essais restant à faire

Le moteur V29 est un sous-ensemble des fonctions modernes de texte Excel, pas une implémentation complète d’Excel. Les limites comprennent :
- pas de plages non contiguës, noms de plage, références inter-feuilles ou externes ;
- pas de matrices dynamiques ni de macros ;
- pas de tableau de retour 2D pour les fonctions V28 ;
- textes de sortie limités à 32 767 caractères, 250 000 cellules par plage et 64 niveaux de profondeur ;
- les modes de correspondance des fonctions texte sont limités à 0 ou 1 ; `match_end` est limité à 0 ou 1.

À effectuer sur la version publiée :

1. Parcours visuel et clavier dans Safari, Chrome et Firefox.
2. Ouverture et recalcul des exports XLSX dans Excel et LibreOffice.
3. Authentification Google, isolation Firestore entre deux comptes et sauvegarde Drive réelle avec `drive.file`.
4. Mise à jour du Service Worker sur GitHub Pages et démarrage hors ligne du shell statique.
5. Contrôle du contraste clair/sombre et des modes d’accessibilité sur appareils réels.

Les essais Firebase/OAuth/Drive et les parcours visuels de production n’ont pas été exécutés dans cet environnement.

## Installation

Décompresser l’archive à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, conserver les configurations et règles existantes, puis publier GitHub Pages en HTTPS.
