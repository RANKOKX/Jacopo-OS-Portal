# Checklist d’auto-contrôle — Jacopo OS Portal V28

Date de contrôle : 20 décembre 2026  
Base : archive fournie `jacopo-os-portal-v27-current.zip`  
Livraison : `Jacopo-OS-Portal-V28.zip`

## Résumé des changements

### Fichiers ajoutés (5)

```text
V28_CHECKLIST.md
V28_FILE_MANIFEST.txt
assets/v28-golden-gate.css
assets/v28-workspace.js
tests/v28-workspace.test.mjs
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

Aucun fichier V27 n’a été supprimé. Les 128 fichiers source sont tous conservés : 120 sont inchangés et 8 sont modifiés. Le résultat contient 133 fichiers.

## Fonctionnalité V28

`RECHERCHEX` / `XLOOKUP` prend en charge :

- recherche exacte (`match_mode=0`, par défaut) ;
- valeur exacte ou immédiatement inférieure (`-1`) ;
- valeur exacte ou immédiatement supérieure (`1`) ;
- correspondance par jokers (`2`), avec `*`, `?` et `~` ;
- recherche du premier au dernier élément (`search_mode=1`) ou du dernier au premier (`-1`) ;
- valeur de repli paresseuse si la valeur n’est pas trouvée ;
- vecteurs verticaux ou horizontaux d’une ligne ou d’une colonne, y compris si les deux vecteurs ont des orientations différentes ;
- cellules contenant des formules, dépendances calculées, formules imbriquées et références absolues ;
- conversion XLSX `RECHERCHEX` → `XLOOKUP`, en préservant les textes entre guillemets.

Les modes de recherche binaires `2` et `-2` sont refusés explicitement. Les tableaux 2D et plages non contiguës ne sont pas pris en charge.

## Tests automatisés

Commande exécutée :

```sh
node --experimental-default-type=module --test tests/*.test.mjs
```

Résultat après extraction de l’archive finale : **330 tests réussis, 0 échec, 0 ignoré**.

Le total comprend les suites héritées V13 à V27 et 36 tests V28.

Les tests V28 couvrent les correspondances exactes, approximatives et par joker, les recherches inversées, les cellules et formules calculées, les résultats vides, les erreurs, les cycles, les modes non valides, les dimensions, les limites, l’imbrication et les conversions XLSX.

## Vérifications statiques et structurelles

| Contrôle | Résultat |
|---|---:|
| Fichiers JavaScript/MJS passés à `node --check` | 39/39 |
| Feuilles CSS analysées avec tinycss2 | 21, 0 erreur |
| Identifiants dans `index.html` | 58, 0 doublon |
| Références locales `href`/`src` de `index.html` | 28, aucune cible manquante |
| Imports ES relatifs analysés | 92, aucune cible manquante |
| Ressources listées dans le Service Worker | 85, 0 doublon |
| Ressources testées sur serveur HTTP local | 85/85 en HTTP 200 |
| Doublons de déclarations `function` nommées dans un fichier | 0 détecté |
| Nouveaux fichiers : occurrence littérale `\n` | 0 |
| Nouveau moteur : `eval()` / `new Function()` | 0 |

Le contrôle des déclarations de fonctions est un balayage statique par expression régulière, pas une analyse AST complète. La syntaxe de tous les scripts est en revanche vérifiée par Node.

## Conservation des fichiers sensibles

Comparaison SHA-256 avec les fichiers de l’archive V27 source :

| Fichier | Résultat |
|---|---|
| `firebase-config.js` | Identique |
| `google-drive-config.js` | Identique |
| `firestore.rules` | Identique |
| `storage.rules` | Identique |

`privacy.html` est conservée ; seuls les libellés de version, la date de version et les références de cache ont été actualisés. Les fonds et leurs crédits, le Shop, les applications, le Pack, les widgets, les préférences, la PWA et le mot de passe local sont maintenus.

Aucun paiement, plan Blaze, permission OAuth ou scope Google Drive supplémentaire n’est introduit. Le scope reste `drive.file`.

## Archive et empreintes

- ZIP final : 133 fichiers.
- Test CRC ZIP : aucune entrée corrompue.
- Manifeste : 133 chemins et tailles ; 132 empreintes SHA-256 (le manifeste ne contient pas sa propre empreinte).
- Empreintes du manifeste vérifiées après extraction : 132/132.

## Limites et essais restant à faire

Le test Chromium headless local a été tenté, mais le processus n’a pas terminé dans le délai de 25 secondes. Aucune validation visuelle complète n’est revendiquée.

À effectuer sur la version publiée :

1. Parcours visuel et clavier dans Safari, Chrome et Firefox.
2. Ouverture et recalcul des classeurs XLSX exportés dans Excel et LibreOffice.
3. Authentification Google, isolation Firestore entre deux comptes et sauvegarde Drive réelle avec `drive.file`.
4. Mise à jour du Service Worker sur GitHub Pages et démarrage hors ligne du shell statique.

Les essais Firebase/OAuth/Drive et les tests visuels de production n’ont pas été exécutés dans cet environnement.

## Installation

Décompresser l’archive à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`, conserver les configurations et règles existantes, puis publier GitHub Pages en HTTPS.
