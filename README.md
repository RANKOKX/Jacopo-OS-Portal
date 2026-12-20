# Jacopo OS Portal — V29.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface suit la direction Golden Gate / Liquid Glass : la translucidité reste réservée aux contrôles et surfaces système ; les documents et contenus des applications demeurent opaques et lisibles.

## Livraison V29

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `29.0.0`
- Cache PWA : `jacopo-os-v29-shell`
- Paramètre des ressources actives : `v=29.0`

La V29 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, l’authentification Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. Les configurations Firebase/Drive et les règles héritées de la V28 sont inchangées.

## Nouveautés fonctionnelles — fonctions de texte modernes

Le Tableur ajoute quatre fonctions, intégrées à l’évaluation des formules, aux références de cellules, au Guide formules et à la conversion XLSX.

### `TEXTEAVANT` / `TEXTBEFORE`

Syntaxe :

`=TEXTEAVANT(texte;délimiteur;[instance_num];[mode_correspondance];[match_end];[si_non_trouvé])`

Renvoie le texte situé avant l’occurrence demandée du délimiteur. `instance_num` vaut 1 par défaut ; une valeur négative recherche à partir de la fin. `mode_correspondance` accepte 0 (sensible à la casse) ou 1 (insensible à la casse). `match_end` accepte 0 ou 1 ; à 1, la fin du texte peut servir de délimiteur. Si aucun délimiteur n’est trouvé, le sixième argument est évalué, sinon `#N/A` est renvoyé.

Exemples :

```excel
=TEXTEAVANT("prenom.nom@example.fr";"@")
=TEXTEAVANT("a-b-c-d";"-";-2)
=TEXTEAVANT("AlphaXbeta";"x";1;1)
=TEXTEAVANT("sans délimiteur";"/";1;0;0;"Introuvable")
```

### `TEXTEAPRES` / `TEXTAFTER`

Syntaxe :

`=TEXTEAPRES(texte;délimiteur;[instance_num];[mode_correspondance];[match_end];[si_non_trouvé])`

Renvoie le texte situé après l’occurrence demandée. Les mêmes modes d’occurrence, de casse, de fin de texte et de valeur de remplacement que `TEXTEAVANT` sont pris en charge.

Exemples :

```excel
=TEXTEAPRES("prenom.nom@example.fr";"@")
=TEXTEAPRES("a-b-c-d";"-";-2)
=TEXTEAPRES("AlphaXbeta";"x";1;1)
```

### `JOINDRE.TEXTE` / `TEXTJOIN`

Syntaxe :

`=JOINDRE.TEXTE(délimiteur;ignorer_vide;texte1;[texte2];…)`

Assemble plusieurs textes, valeurs ou plages en insérant un séparateur. `ignorer_vide` accepte les booléens VRAI/FAUX ou 1/0. Les plages rectangulaires sont parcourues dans l’ordre des lignes. Les erreurs rencontrées dans les éléments assemblés sont propagées.

Exemples :

```excel
=JOINDRE.TEXTE(" · ";VRAI;A2:A6)
=JOINDRE.TEXTE(" / ";FAUX;A2:A4;B2:B4)
```

### `CONCAT`

Syntaxe :

`=CONCAT(texte1;[texte2];…)`

Concatène les textes, valeurs et plages sans séparateur. Une plage rectangulaire est aplatie dans l’ordre des lignes. Les valeurs vides donnent une chaîne vide ; les booléens sont convertis en `TRUE` ou `FALSE`.

Exemples :

```excel
=CONCAT(A2;" ";B2)
=CONCAT("ID-";A2:A10)
```

Les nouvelles fonctions acceptent des références de cellules simples et absolues, des cellules contenant des formules, les formules imbriquées et les erreurs. Les fonctions V13 à V28 restent disponibles. Les formules historiques peuvent lire les valeurs calculées par V29 et inversement.

## Conversion XLSX

Le convertisseur traduit les noms français en équivalents Excel :

| Jacopo | Excel |
|---|---|
| `TEXTEAVANT` | `TEXTBEFORE` |
| `TEXTEAPRES` | `TEXTAFTER` |
| `JOINDRE.TEXTE` | `TEXTJOIN` |
| `CONCAT` | `CONCAT` |

Les conversions antérieures restent actives. Les textes littéraux entre guillemets ne sont pas modifiés. Le convertisseur écrit les formules dans le constructeur XLSX existant ; le recalcul réel doit être contrôlé dans Excel ou LibreOffice.

Le Guide formules ajoute la catégorie « Texte moderne », la description et la syntaxe de chacune de ces fonctions, leur équivalent Excel et un exemple insérable.

## Limites du sous-ensemble de formules

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites comprennent notamment :

- plages limitées à 250 000 cellules ;
- profondeur maximale de formule de 64 niveaux ;
- texte produit limité à 32 767 caractères ;
- jusqu’à 255 arguments pour `CONCAT` et 254 arguments au maximum pour `JOINDRE.TEXTE` (dont le séparateur et l’indicateur) ;
- `TEXTEAVANT` et `TEXTEAPRES` acceptent un délimiteur non vide ; les modes de correspondance et de fin sont limités à 0 ou 1 ;
- `JOINDRE.TEXTE` exige un indicateur `ignorer_vide` booléen ou numérique égal à 0/1 ;
- plages non contiguës, noms de plage, références inter-feuilles ou externes, macros, tableaux dynamiques et toute la grammaire Excel ne sont pas pris en charge ;
- les fonctions sont évaluées par le moteur Jacopo ; un recalcul dans Excel/LibreOffice doit être testé dans le logiciel correspondant.

Les erreurs des cellules parcourues sont propagées. Les cellules vides sont converties en chaîne vide par `CONCAT`; `JOINDRE.TEXTE` les ignore seulement lorsque `ignorer_vide` vaut VRAI.

## Structure et conservation

Les cinq fichiers ajoutés en V29 sont :

```text
V29_CHECKLIST.md
V29_FILE_MANIFEST.txt
assets/v29-golden-gate.css
assets/v29-workspace.js
tests/v29-workspace.test.mjs
```

Les fichiers modifiés sont listés dans `V29_CHECKLIST.md` et `V29_FILE_MANIFEST.txt`. Tous les fichiers V28 sont conservés ; aucun fichier n’est supprimé. Les quatre fichiers sensibles restent identiques octet par octet à la V28 :

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Aucun service payant, plan Firebase Blaze, scope Google Drive ou permission OAuth supplémentaire n’est ajouté. Le scope Drive demeure `drive.file`. Aucun nouveau paquet externe, CDN, police ou service distant n’est ajouté en V29.

## Installation GitHub Pages

1. Décompresser le contenu de l’archive à la racine du dépôt, sans créer un sous-dossier supplémentaire.
2. Conserver les fichiers Firebase/Google Drive et règles existants ; les fichiers sensibles de l’archive sont identiques à la V28 source.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V29 utilise `jacopo-os-v29-shell` et les ressources actives sont référencées en `v=29.0`.

Ne pas publier de secrets privés dans le dépôt. `firebase-config.js` contient la configuration cliente du projet Firebase ; les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La checklist `V29_CHECKLIST.md` donne les résultats exécutés après extraction du ZIP final. Les tests Node couvrent les nouvelles fonctions et les suites historiques. Les contrôles statiques incluent la syntaxe JavaScript, l’analyse CSS, les références locales, les imports, les ressources PWA, les fichiers sensibles, les empreintes SHA-256 et l’intégrité ZIP.

Les tests automatisés ne remplacent pas les essais visuels dans les navigateurs cibles, OAuth/Firebase/Drive en production, ni l’ouverture et le recalcul d’un véritable XLSX dans Excel ou LibreOffice. Les limites et tests restant à effectuer sont documentés dans la checklist.

## Licences et crédits

Aucune nouvelle bibliothèque externe, police, API distante ou dépendance de calcul n’est ajoutée en V29. `assets/v29-workspace.js`, `assets/v29-golden-gate.css` et `tests/v29-workspace.test.mjs` sont du code original Jacopo OS ; ils utilisent les API ES natives, les modules locaux du projet et les outils Node intégrés. Consulter `THIRD_PARTY_NOTICES.md` et `assets/wallpapers/CREDITS.md` pour les licences et crédits historiques.
