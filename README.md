# Jacopo OS Portal — V26.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface reprend les codes visuels Golden Gate / Liquid Glass : transparence réservée aux contrôles et surfaces système, contenu des applications opaque et lisible.

## Livraison V26

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `26.0.0`
- Cache PWA : `jacopo-os-v26-shell`
- Paramètre des ressources locales : `v=26.0`

La V26 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, le compte Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. Les fichiers de configuration et les règles hérités de la V25 sont conservés sans modification.

## Nouveautés fonctionnelles

Le Tableur ajoute quatre fonctions :

| Fonction Jacopo | Équivalent Excel | Description |
|---|---|---|
| `NB.SI(plage;critère)` | `COUNTIF` | Compte les cellules correspondant à un critère. |
| `SOMME.SI(plage_critères;critère;[plage_somme])` | `SUMIF` | Additionne la plage de somme ou, par défaut, la plage de critères. |
| `MOYENNE.SI(plage_critères;critère;[plage_moyenne])` | `AVERAGEIF` | Moyenne les valeurs associées aux cellules satisfaisant le critère. |
| `SOMMEPROD(matrice1;[matrice2];…)` | `SUMPRODUCT` | Multiplie les valeurs de mêmes positions dans les plages puis additionne les produits. |

Exemples :

```excel
=NB.SI(A2:A8;">=10")
=SOMME.SI(A2:A8;">=10";C2:C8)
=MOYENNE.SI(A2:A8;">=10";C2:C8)
=SOMMEPROD(B2:B8;C2:C8)
```

Les critères simples reprennent les opérateurs `=`, `<>`, `>`, `<`, `>=` et `<=`, les comparaisons de texte sans distinction de casse et les jokers `*` et `?`. Le tilde `~` permet d’échapper les jokers.

`SOMMEPROD` accepte une ou plusieurs plages rectangulaires de mêmes dimensions, ainsi que des scalaires numériques diffusés sur la plage. Les cellules textuelles, vides et booléennes incluses dans les plages sont traitées comme zéro. Les erreurs des cellules référencées sont propagées.

Le Guide formules ajoute les quatre fonctions, leur syntaxe, leur équivalent Excel et un exemple insérable. Les quatre fonctions sont converties vers leurs noms Excel lors des exports XLSX, en préservant les textes entre guillemets. Le convertisseur V26 utilise la chaîne des convertisseurs V15 à V25 pour conserver aussi les conversions antérieures.

## Limites du sous-ensemble de formules

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites incluent notamment :

- plages limitées à 250 000 cellules ;
- 255 arguments maximum ;
- `SOMMEPROD` limité à 2 000 000 d’opérations par formule ;
- `SOMMEPROD` accepte des références directes à des cellules/plages et des scalaires, mais pas les expressions matricielles comme `A1:A5*B1:B5` dans un argument ;
- pas de références externes, noms de plages, références inter-feuilles ou matrices dynamiques dans ce sous-ensemble ;
- les critères construits par concaténation à la volée (par exemple `">="&A1`) ne sont pas pris en charge ;
- les formules ne sont pas recalculées par un moteur Excel tiers dans le navigateur.

Les cellules vides et textuelles des plages de critères sont traitées selon les règles de comparaison documentées dans le Guide. Les fonctions de critères multiples héritées restent disponibles.

## Structure et conservation

Les cinq fichiers ajoutés en V26 sont :

```text
V26_CHECKLIST.md
V26_FILE_MANIFEST.txt
assets/v26-golden-gate.css
assets/v26-workspace.js
tests/v26-workspace.test.mjs
```

Les huit fichiers modifiés sont :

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

Sur les 118 fichiers V25 de départ, 101 sont inchangés et 17 ont été modifiés (notamment pour les références de cache V26) ; cinq fichiers V26 sont ajoutés. Aucun fichier n’est supprimé : l’archive contient 123 fichiers. Les quatre fichiers sensibles restent identiques octet par octet à la V25 :

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Aucun nouveau service payant, plan Firebase Blaze, scope Google Drive ou permission OAuth n’est ajouté. Le scope Drive demeure `drive.file`.

## Installation GitHub Pages

1. Décompresser le contenu de l’archive à la racine du dépôt, sans créer un sous-dossier supplémentaire.
2. Conserver les fichiers Firebase/Google Drive et règles existants ; ils sont inclus et inchangés par rapport à la V25.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V26 utilise un nouveau cache et les ressources locales sont référencées en `v=26.0`.

Ne pas publier de secrets privés dans le dépôt. `firebase-config.js` contient la configuration cliente du projet Firebase ; les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La livraison finale contient 259 tests Node réussis (224 tests hérités V13 à V25 + 35 tests V26), 35 fichiers JavaScript/MJS vérifiés avec `node --check` et 19 feuilles CSS analysées sans erreur. Les 81 ressources uniques du Service Worker répondent HTTP 200 sur un serveur statique local. Les tests unitaires couvrent les calculs historiques V13 à V25 et les fonctions V26. Les contrôles statiques et le résultat des tests finaux sont détaillés dans `V26_CHECKLIST.md`. `V26_FILE_MANIFEST.txt` contient les 123 chemins, les tailles et 122 empreintes SHA-256 des fichiers livrés (l’empreinte du manifeste lui-même est volontairement omise pour éviter une référence circulaire).

Ces contrôles locaux ne remplacent pas les essais visuels dans les navigateurs, les tests OAuth/Firebase/Drive sur le site publié, ni l’ouverture des fichiers XLSX dans Excel ou LibreOffice. Le lancement Chromium headless local a été bloqué par l’environnement (`ERR_BLOCKED_BY_ADMINISTRATOR`) ; aucune validation visuelle complète n’est revendiquée. Les validations de production non exécutées sont signalées explicitement dans la checklist.

## Licences et crédits

Aucune nouvelle bibliothèque externe ou police n’est ajoutée en V26. Les bibliothèques déjà présentes restent chargées paresseusement par les applications qui en ont besoin. Consulter `THIRD_PARTY_NOTICES.md` et `assets/wallpapers/CREDITS.md` pour les licences et crédits hérités.
