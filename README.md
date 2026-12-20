# Jacopo OS Portal — V30.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface suit la direction Golden Gate / Liquid Glass : la translucidité reste réservée aux contrôles et surfaces système ; les documents et contenus des applications demeurent opaques et lisibles.

## Livraison V30

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `30.0.0`
- Cache PWA : `jacopo-os-v30-shell`
- Paramètre des ressources actives : `v=30.0`

La V30 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, l’authentification Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. Les fichiers de configuration Firebase/Drive et les règles héritées de la V29 sont inchangés.

## Nouveautés fonctionnelles — dates et jours ouvrés

Le Tableur ajoute quatre fonctions, intégrées à l’évaluation des formules, aux références de cellules, au Guide formules et à la conversion XLSX.

### `FIN.MOIS` / `EOMONTH`

Syntaxe :

`=FIN.MOIS(date_début;mois)`

Renvoie le dernier jour du mois obtenu après décalage. Le nombre de mois est tronqué vers zéro. Les décalages positifs et négatifs sont pris en charge.

Exemples :

```excel
=FIN.MOIS(DATE(2025;1;15);1)
=FIN.MOIS(DATE(2024;1;15);1)
=FIN.MOIS(DATE(2025;3;31);-1)
```

### `MOIS.DECALER` / `EDATE`

Syntaxe :

`=MOIS.DECALER(date_début;mois)`

Décale une date d’un nombre de mois. Le jour est conservé lorsque possible ; sinon il est ramené au dernier jour du mois cible.

Exemples :

```excel
=MOIS.DECALER(DATE(2025;1;15);2)
=MOIS.DECALER(DATE(2025;1;31);1)
=MOIS.DECALER(DATE(2024;1;31);1)
```

### `NB.JOURS.OUVRES` / `NETWORKDAYS`

Syntaxe :

`=NB.JOURS.OUVRES(date_début;date_fin;[jours_fériés])`

Compte les jours ouvrés entre les dates, bornes incluses. Les samedis et dimanches sont exclus. Un troisième argument facultatif peut contenir une cellule ou une plage de dates de jours fériés.

Exemples :

```excel
=NB.JOURS.OUVRES(DATE(2025;1;1);DATE(2025;1;31))
=NB.JOURS.OUVRES(DATE(2025;1;1);DATE(2025;1;31);F2:F4)
```

Lorsque la date de début est postérieure à la date de fin, le résultat est négatif.

### `JOUR.OUVRE` / `WORKDAY`

Syntaxe :

`=JOUR.OUVRE(date_début;jours;[jours_fériés])`

Renvoie la date obtenue après ou avant un nombre entier de jours ouvrés. Les samedis, dimanches et jours fériés fournis sont sautés.

Exemples :

```excel
=JOUR.OUVRE(DATE(2025;1;3);5)
=JOUR.OUVRE(DATE(2025;1;3);5;F2:F4)
=JOUR.OUVRE(DATE(2025;1;10);-5)
```

Le nombre de jours est tronqué vers zéro. Avec zéro jour, la date de départ est retournée telle quelle, même si elle tombe un week-end.

## Dates sérielles et règles de calcul

Les dates sont représentées par des numéros de série compatibles avec le moteur historique Jacopo, basé sur l’époque du 30 décembre 1899 et des calculs UTC. Les fonctions de dates renvoient des numéros de série entiers ; la partie horaire éventuelle de la date d’entrée est ignorée.

- Les arguments de date doivent être des numéros de série valides entre 0 et 2 958 465.
- Les dates texte ISO ne sont pas analysées par ces fonctions ; utiliser `DATE(année;mois;jour)` ou une cellule date numérique.
- `FIN.MOIS` et `MOIS.DECALER` tronquent les fractions du nombre de mois vers zéro.
- `NB.JOURS.OUVRES` compte du lundi au vendredi, de façon inclusive. Les jours fériés sont fournis sous forme de dates sérielles dans une cellule ou une plage.
- `JOUR.OUVRE` tronque le nombre de jours vers zéro. Le cas zéro ne déplace pas la date de départ.
- Les week-ends sont fixes (samedi et dimanche). Les calendriers de week-end personnalisés, par exemple vendredi/samedi, ne sont pas pris en charge.
- Les erreurs dans les arguments ou les cellules de jours fériés sont propagées ; les cellules textuelles non numériques dans la plage de jours fériés sont ignorées.
- Les intervalles `NB.JOURS.OUVRES` et les parcours `JOUR.OUVRE` sont limités à 1 000 000 de jours afin de borner le temps de calcul.

Les nouvelles fonctions acceptent les références simples et absolues, les cellules contenant des formules, les formules imbriquées et les noms anglais équivalents. Les fonctions V13 à V29 restent disponibles. Les formules historiques peuvent lire les valeurs calculées par V30 et inversement.

## Conversion XLSX

Le convertisseur traduit les noms français en équivalents Excel :

| Jacopo | Excel |
|---|---|
| `FIN.MOIS` | `EOMONTH` |
| `MOIS.DECALER` | `EDATE` |
| `NB.JOURS.OUVRES` | `NETWORKDAYS` |
| `JOUR.OUVRE` | `WORKDAY` |

Les conversions antérieures restent actives. Les textes littéraux entre guillemets ne sont pas modifiés. Le convertisseur écrit les formules dans les parcours XLSX existants ; le recalcul réel doit être contrôlé dans Excel ou LibreOffice.

Le Guide formules ajoute la catégorie « Dates et jours ouvrés », avec description, syntaxe, équivalent Excel et exemple insérable pour chacune des fonctions.

## Limites du sous-ensemble de formules

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites comprennent notamment :

- plages limitées à 250 000 cellules ;
- profondeur maximale de formule de 64 niveaux ;
- dates sérielles limitées à 0–2 958 465 ;
- `NB.JOURS.OUVRES` et `JOUR.OUVRE` limités à 1 000 000 de jours parcourus ;
- week-end fixe samedi/dimanche ; pas de paramètre de week-end personnalisé ;
- dates texte ISO non prises en charge par les quatre nouvelles fonctions ;
- références non contiguës, noms de plage, références inter-feuilles ou externes, macros, tableaux dynamiques et toute la grammaire Excel ne sont pas pris en charge ;
- le calendrier sériel suit l’époque historique Jacopo/Excel 1899-12-30 et ne reproduit pas le jour bissextile fictif du système Excel 1900 ;
- un recalcul dans Excel/LibreOffice doit être testé dans le logiciel correspondant.

## Structure et conservation

Les cinq fichiers ajoutés en V30 sont :

```text
V30_CHECKLIST.md
V30_FILE_MANIFEST.txt
assets/v30-golden-gate.css
assets/v30-workspace.js
tests/v30-workspace.test.mjs
```

Les fichiers modifiés sont listés dans `V30_CHECKLIST.md` et `V30_FILE_MANIFEST.txt`. Tous les fichiers V29 sont conservés ; aucun fichier n’est supprimé. Les quatre fichiers sensibles restent identiques octet par octet à la V29 :

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Aucun service payant, plan Firebase Blaze, scope Google Drive ou permission OAuth supplémentaire n’est ajouté. Le scope Drive demeure `drive.file`. Aucun nouveau paquet externe, CDN, police ou service distant n’est ajouté en V30.

## Installation GitHub Pages

1. Décompresser le contenu de l’archive à la racine du dépôt, sans créer un sous-dossier supplémentaire.
2. Conserver les fichiers Firebase/Google Drive et règles existants ; les fichiers sensibles de l’archive sont identiques à la V29 source.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V30 utilise `jacopo-os-v30-shell` et les ressources actives sont référencées en `v=30.0`.

Ne pas publier de secrets privés dans le dépôt. `firebase-config.js` contient la configuration cliente du projet Firebase ; les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La checklist `V30_CHECKLIST.md` donne les résultats exécutés après extraction du ZIP final. Les tests Node couvrent les nouvelles fonctions et les suites historiques. Les contrôles statiques incluent la syntaxe JavaScript, l’analyse CSS, les références locales, les imports, les ressources PWA, les fichiers sensibles, les empreintes SHA-256 et l’intégrité ZIP.

Les tests automatisés ne remplacent pas les essais visuels dans les navigateurs cibles, OAuth/Firebase/Drive en production, ni l’ouverture et le recalcul d’un véritable XLSX dans Excel ou LibreOffice. Les limites et tests restant à effectuer sont documentés dans la checklist.

## Licences et crédits

Aucune nouvelle bibliothèque externe, police, API distante ou dépendance de calcul n’est ajoutée en V30. `assets/v30-workspace.js`, `assets/v30-golden-gate.css` et `tests/v30-workspace.test.mjs` sont du code original Jacopo OS ; ils utilisent les API ES natives, `Date` UTC, les modules locaux du projet et les outils Node intégrés. Consulter `THIRD_PARTY_NOTICES.md` et `assets/wallpapers/CREDITS.md` pour les licences et crédits historiques.
