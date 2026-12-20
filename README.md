# Jacopo OS Portal — V32.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface suit la direction Golden Gate / Liquid Glass : la translucidité est réservée aux contrôles et surfaces système ; les documents et contenus des applications demeurent opaques et lisibles.

## Livraison V32

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `32.0.0`
- Cache PWA : `jacopo-os-v32-shell`
- Paramètre actif des ressources : `v=32.0`
- Base de travail : archive V31 fournie (`jacopo-os-portal-v31-current.zip`)

La V32 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, l’authentification Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont préservés octet par octet ; `privacy.html` est conservé et actualisé pour décrire le shell V32.

## Nouveautés fonctionnelles V32 — logique avancée du Tableur

Le moteur du Tableur ajoute quatre fonctions de choix/logique et une fonction logique exclusive. Il améliore aussi `SI` et `SI.MULTIPLE` pour n’évaluer que les branches nécessaires.

| Fonction Jacopo | Équivalent Excel | Comportement |
|---|---|---|
| `SI.CONDITIONS` | `IFS` | Teste les conditions dans l’ordre et renvoie le premier résultat associé à un test vrai. |
| `SI.MULTIPLE` | `SWITCH` | Compare une expression à des valeurs et renvoie le premier résultat correspondant, avec défaut facultatif. |
| `CHOISIR` | `CHOOSE` | Sélectionne une valeur à partir d’un index commençant à 1. |
| `SI.NON.DISP` | `IFNA` | Remplace uniquement `#N/A`, sans masquer les autres erreurs. |
| `OU.EXCLUSIF` | `XOR` | Renvoie VRAI si un nombre impair de conditions est vrai. |

### Exemples

```excel
=SI.CONDITIONS(A2>=16;"Très bien";A2>=10;"Admis";A2<10;"À revoir")
=SI.MULTIPLE(A2;1;"Brouillon";2;"En cours";"Terminé")
=CHOISIR(2;"Petit";"Moyen";"Grand")
=SI.NON.DISP(RECHERCHEX(E2;A2:A20;B2:B20);"Introuvable")
=OU.EXCLUSIF(A2>0;B2>0;C2>0)
```

### Évaluation paresseuse

- `SI` évalue le test logique puis uniquement la branche sélectionnée. Si le test est FAUX et que la branche fausse est omise, le résultat est FAUX.
- `SI.CONDITIONS` évalue les tests séquentiellement et s’arrête à la première condition vraie ; si aucune condition ne correspond, elle renvoie `#N/A`.
- `SI.MULTIPLE` compare les cas dans l’ordre et n’évalue que le résultat choisi ou le défaut.
- `CHOISIR` évalue uniquement l’argument correspondant à l’index sélectionné. L’index est tronqué vers zéro.
- `SI.NON.DISP` n’évalue la valeur de secours qu’en présence de `#N/A` ; `#DIV/0!`, `#VALUE!` et les autres erreurs restent visibles.
- `OU.EXCLUSIF` évalue ses arguments et renvoie VRAI lorsque leur nombre de résultats vrais est impair.

Les fonctions utilisent les cellules simples, références absolues, formules imbriquées et valeurs calculées par les moteurs historiques. Les formules historiques peuvent également lire les cellules calculées par V32. Les cycles, erreurs, tailles de plages et profondeurs restent bornés.

### Export XLSX

Les noms français sont convertis sans toucher aux chaînes littérales entre guillemets : `SI.CONDITIONS` → `IFS`, `SI.MULTIPLE` → `SWITCH`, `CHOISIR` → `CHOOSE`, `SI.NON.DISP` → `IFNA` et `OU.EXCLUSIF` → `XOR`. `SI` est converti en `IF`. Les parcours XLSX existants (export, enregistrement et sauvegarde automatique) utilisent le convertisseur V32.

### Limites du sous-ensemble

- Les tests logiques acceptent les booléens, les nombres finis et les chaînes explicites `VRAI`/`FAUX`; les autres textes renvoient `#VALUE!`.
- `SI.CONDITIONS` exige des paires test/résultat et renvoie `#N/A` sans correspondance.
- `SI.MULTIPLE` effectue des correspondances exactes ; les textes sont comparés sans distinction de casse, mais un nombre et son équivalent textuel restent distincts.
- `CHOISIR` accepte un index numérique tronqué vers zéro ; index hors limites ou non numérique : `#VALUE!`.
- `OU.EXCLUSIF` accepte des arguments scalaires logiques ou numériques, pas des matrices.
- Plages bornées à 250 000 cellules, profondeur des formules à 64 niveaux, 255 arguments maximum.
- Les macros, matrices dynamiques, noms de plage, références inter-feuilles ou externes et toute la grammaire Excel ne sont pas pris en charge.

## Livraison V31 — historique

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `31.0.0`
- Cache PWA : `jacopo-os-v31-shell`
- Paramètre actif des ressources : `v=31.0`

La V31 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, l’authentification Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. Les configurations Firebase/Drive et les règles héritées de la V30 sont inchangées.

## Nouveautés fonctionnelles — logique et contrôle de type

Le Tableur ajoute huit fonctions intégrées au moteur de calcul, au calcul des cellules dépendantes, au Guide formules et à la conversion des formules pour les exports XLSX.

### `ESTNUM` / `ISNUMBER`

Syntaxe : `=ESTNUM(valeur)`

Renvoie VRAI si la valeur évaluée est un nombre fini. Les textes numériques, valeurs logiques, cellules vides et erreurs renvoient FAUX.

Exemples :

```excel
=ESTNUM(125)
=ESTNUM(A2)
=ESTNUM(SOMME(B2:B8))
```

### `ESTTEXTE` / `ISTEXT`

Syntaxe : `=ESTTEXTE(valeur)`

Renvoie VRAI si la valeur évaluée est un texte, y compris une chaîne vide produite par une formule. Les nombres, valeurs logiques, cellules vides et erreurs renvoient FAUX.

Exemples :

```excel
=ESTTEXTE("Jacopo")
=ESTTEXTE(A2)
=ESTTEXTE(CONCAT("Ref-";A2))
```

### `ESTVIDE` / `ISBLANK`

Syntaxe : `=ESTVIDE(référence)`

Renvoie VRAI uniquement pour une référence directe à une cellule réellement vide. Une cellule contenant une formule qui renvoie `""` n’est pas considérée vide. Une valeur littérale, même composée d’espaces, n’est pas vide. La fonction est limitée à une seule référence de cellule ; les plages ne sont pas prises en charge.

Exemples :

```excel
=ESTVIDE(A2)
=ESTVIDE($B$4)
```

### `ESTERREUR` / `ISERROR`

Syntaxe : `=ESTERREUR(valeur)`

Renvoie VRAI si l’évaluation de l’argument produit une erreur de formule, y compris une erreur de référence, de division par zéro, de valeur, de nom, numérique ou de cycle.

Exemples :

```excel
=ESTERREUR(A2)
=ESTERREUR(1/0)
=ESTERREUR(RECHERCHEX("X";A2:A8;B2:B8))
```

### `ESTNA` / `ISNA`

Syntaxe : `=ESTNA(valeur)`

Renvoie VRAI uniquement lorsque l’argument produit l’erreur `#N/A`. Les autres erreurs renvoient FAUX.

Exemples :

```excel
=ESTNA(A2)
=ESTNA(RECHERCHEX("X";A2:A8;B2:B8))
```

### `ESTLOGIQUE` / `ISLOGICAL`

Syntaxe : `=ESTLOGIQUE(valeur)`

Renvoie VRAI pour les valeurs booléennes VRAI/FAUX et FAUX pour le texte `"VRAI"` ou `"FAUX"`.

Exemples :

```excel
=ESTLOGIQUE(VRAI)
=ESTLOGIQUE(A2)
```

### `ESTPAIR` / `ISEVEN` et `ESTIMPAIR` / `ISODD`

Syntaxes :

- `=ESTPAIR(nombre)`
- `=ESTIMPAIR(nombre)`

Vérifient la parité de la partie entière de la valeur. Les décimales sont tronquées vers zéro ; le signe n’influence pas la parité. Les nombres négatifs et les chaînes numériques sont acceptés. Une valeur non numérique renvoie `#VALUE!` ; une erreur de calcul est propagée.

Exemples :

```excel
=ESTPAIR(24)
=ESTPAIR(-24.9)
=ESTIMPAIR(17)
=ESTIMPAIR(A2)
```

## Calculs, dépendances et erreurs

Les nouvelles fonctions acceptent les références simples et absolues, les cellules contenant des formules V31 ou historiques, les appels imbriqués et les noms anglais. Le résolveur de dépendances évalue les cellules V31 avant les formules qui les utilisent, tout en détectant les références circulaires.

Comportements importants :

- `ESTNUM`, `ESTTEXTE` et `ESTLOGIQUE` renvoient FAUX lorsque l’argument produit une erreur.
- `ESTERREUR` capture toute erreur de formule ; `ESTNA` ne capture que `#N/A`.
- `ESTVIDE` exige une référence de cellule directe et inspecte le contenu réel de la cellule source.
- `ESTPAIR` et `ESTIMPAIR` propagent les erreurs et renvoient `#VALUE!` pour les valeurs non numériques.
- Les erreurs générées par une fonction V31 imbriquée restent visibles pour une fonction extérieure telle que `ESTERREUR`.

## Conversion XLSX

Le convertisseur traduit les fonctions françaises en noms Excel anglais :

| Jacopo | Excel |
|---|---|
| `ESTNUM` | `ISNUMBER` |
| `ESTTEXTE` | `ISTEXT` |
| `ESTVIDE` | `ISBLANK` |
| `ESTERREUR` | `ISERROR` |
| `ESTNA` | `ISNA` |
| `ESTLOGIQUE` | `ISLOGICAL` |
| `ESTPAIR` | `ISEVEN` |
| `ESTIMPAIR` | `ISODD` |

Les traductions antérieures V13 à V30 restent actives. Les textes littéraux entre guillemets ne sont pas modifiés. Les formules sont écrites dans les parcours XLSX existants ; le recalcul réel doit être contrôlé dans Excel ou LibreOffice.

Le Guide formules ajoute la catégorie « Logique et contrôle », avec description, syntaxe, équivalent Excel et exemple insérable pour chacune des huit fonctions.

## Limites du sous-ensemble de formules

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites comprennent notamment :

- plages limitées à 250 000 cellules ;
- profondeur maximale de formule de 64 niveaux ;
- feuilles limitées à 10 000 lignes × 200 colonnes ;
- fonctions V31 à argument scalaire ; `ESTVIDE` accepte uniquement une référence de cellule directe ;
- les références non contiguës, noms de plage, références inter-feuilles ou externes, macros, tableaux dynamiques et toute la grammaire Excel ne sont pas pris en charge ;
- les modes de compatibilité sont le sous-ensemble décrit dans ce document ; le moteur n’est pas un interpréteur complet de toutes les subtilités de coercition Excel.

Les fonctions V13 à V30 restent disponibles. Les formules historiques peuvent lire les valeurs calculées par V31 et inversement.

## Structure et conservation

Les cinq fichiers ajoutés en V31 sont :

```text
V31_CHECKLIST.md
V31_FILE_MANIFEST.txt
assets/v31-golden-gate.css
assets/v31-workspace.js
tests/v31-workspace.test.mjs
```

Les 21 fichiers modifiés sont :

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
assets/v14-workspace.js
assets/v15-workspace.js
assets/v16-workspace.js
assets/v18-workspace.js
assets/v21-workspace.js
assets/v22-workspace.js
assets/v23-workspace.js
assets/v24-workspace.js
assets/v25-workspace.js
assets/v26-workspace.js
assets/v27-workspace.js
assets/v28-workspace.js
assets/v29-workspace.js
assets/v30-workspace.js
hig-review.md
index.html
manifest.webmanifest
service-worker.js
```

Les 14 modules de workspace listés ont uniquement leur paramètre d’import local actualisé vers `v=31.0`, afin d’aligner les URL de modules et de limiter les instances ES dupliquées. Les autres modifications raccordent le moteur V31, son guide, les styles, les métadonnées et le shell PWA. Tous les 143 fichiers de la V30 sont conservés ; aucun fichier n’est supprimé. Les quatre fichiers sensibles restent identiques octet par octet à la V30 :

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Aucun service payant, plan Firebase Blaze, scope Google Drive ou permission OAuth supplémentaire n’est ajouté. Le scope Drive demeure `drive.file`. Aucun nouveau paquet externe, CDN, police ou service distant n’est ajouté en V31.

## Installation GitHub Pages

1. Décompresser le contenu de l’archive à la racine du dépôt, sans créer un sous-dossier supplémentaire.
2. Conserver les fichiers Firebase/Google Drive et règles existants ; les fichiers sensibles de l’archive sont identiques à la V30 source.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V31 utilise `jacopo-os-v31-shell` et les ressources actives sont référencées en `v=31.0`.

Ne pas publier de secrets privés dans le dépôt. `firebase-config.js` contient la configuration cliente du projet Firebase ; les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La checklist `V31_CHECKLIST.md` donne les résultats exécutés après extraction du ZIP final. Les suites automatisées couvrent les nouvelles fonctions V31 et les fonctions héritées V13 à V30. Les contrôles statiques incluent la syntaxe JavaScript, l’analyse CSS, les références locales, les imports, les ressources PWA, les fichiers sensibles, les empreintes SHA-256 et l’intégrité ZIP.

Les tests automatisés ne remplacent pas les essais visuels dans les navigateurs cibles, OAuth/Firebase/Drive en production, ni l’ouverture et le recalcul d’un véritable XLSX dans Excel ou LibreOffice. Les limites et tests restant à effectuer sont documentés dans la checklist.

## Licences et crédits

Aucune nouvelle bibliothèque externe, police, API distante ou dépendance de calcul n’est ajoutée en V31. `assets/v31-workspace.js`, `assets/v31-golden-gate.css` et `tests/v31-workspace.test.mjs` sont du code original Jacopo OS ; ils utilisent les API ES natives et les modules locaux du projet. Consulter `THIRD_PARTY_NOTICES.md` et `assets/wallpapers/CREDITS.md` pour les licences et crédits historiques.


## Installation GitHub Pages — V32

1. Décompresser le contenu de l’archive V32 directement à la racine du dépôt, sans créer de sous-dossier supplémentaire.
2. Conserver les configurations Firebase/Google Drive et les règles existantes ; les fichiers sensibles de la V32 ont été comparés à la V31 source.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V32 utilise `jacopo-os-v32-shell` et les ressources actives sont référencées en `v=32.0`.

Ne pas publier de secrets privés dans le dépôt. Les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles V32

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La checklist `V32_CHECKLIST.md` documente les tests rejoués après extraction du ZIP final, les contrôles de ressources PWA, les fichiers préservés, les empreintes et les limites. La suite Node complète compte 469 tests réussis (434 hérités et 35 tests V32), sans échec ni test ignoré. Ces tests automatisés ne remplacent pas les essais visuels dans les navigateurs cibles, OAuth/Firebase/Drive en production, ni l’ouverture et le recalcul d’un véritable XLSX dans Excel ou LibreOffice.

L’archive finale contient 153 fichiers : 5 ajouts V32 (module, CSS, tests, checklist et manifeste), 23 fichiers modifiés par rapport à la V31 et 125 fichiers inchangés. Aucun fichier V31 n’est supprimé. La liste exacte, les tailles et empreintes SHA-256 sont dans `V32_FILE_MANIFEST.txt`.
