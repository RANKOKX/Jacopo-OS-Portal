# Jacopo OS Portal — V27.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface reprend les codes visuels Golden Gate / Liquid Glass : transparence réservée aux contrôles et surfaces système, contenu des applications opaque et lisible.

## Livraison V27

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `27.0.0`
- Cache PWA : `jacopo-os-v27-shell`
- Paramètre des ressources locales : `v=27.0`

La V27 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, le compte Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. Les configurations Firebase/Drive et les règles héritées de la V26 restent inchangées.

## Nouveautés fonctionnelles

Le Tableur ajoute quatre fonctions :

| Fonction Jacopo | Équivalent Excel | Description |
|---|---|---|
| `MAX.SI.ENS(plage_max;plage_critères1;critère1;…)` | `MAXIFS` | Renvoie la plus grande valeur numérique qui satisfait tous les critères. |
| `MIN.SI.ENS(plage_min;plage_critères1;critère1;…)` | `MINIFS` | Renvoie la plus petite valeur numérique qui satisfait tous les critères. |
| `NBVAL(valeur1;[valeur2]…)` | `COUNTA` | Compte les valeurs fournies et les cellules non vides. |
| `NB.VIDE(plage)` | `COUNTBLANK` | Compte les cellules vides et les formules qui renvoient un texte vide. |

Exemples :

```excel
=MAX.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")
=MIN.SI.ENS(C2:C8;A2:A8;">=10";B2:B8;"Validé")
=NBVAL(A2:C8)
=NB.VIDE(A2:A20)
```

Les critères de `MAX.SI.ENS` et `MIN.SI.ENS` reprennent les opérateurs `=`, `<>`, `>`, `<`, `>=` et `<=`, les comparaisons de texte sans distinction de casse et les jokers `*` et `?`. Le tilde `~` permet d’échapper les jokers. Les plages de critères doivent être rectangulaires et de mêmes dimensions que la plage de maximum/minimum.

Les valeurs textuelles, booléennes et vides de la plage de maximum/minimum sont ignorées. Les erreurs des plages de critères sont propagées ; une erreur de la plage cible est propagée seulement si sa ligne satisfait les critères. Si aucune valeur numérique ne correspond, `MAX.SI.ENS` et `MIN.SI.ENS` renvoient `0`.

`NBVAL` compte une cellule contenant une formule même si cette formule affiche un texte vide ; les cellules d’erreur sont comptées comme valeurs. Dans les arguments scalaires fournis directement, chaque argument compte comme une valeur, y compris un texte vide littéral. `NB.VIDE` accepte une seule référence de cellule ou plage ; il compte les cellules réellement vides et les formules dont le résultat est un texte vide, mais pas les cellules d’erreur.

Le Guide formules ajoute les quatre fonctions, leur syntaxe, leur équivalent Excel et un exemple insérable. Les quatre fonctions sont converties respectivement en `MAXIFS`, `MINIFS`, `COUNTA` et `COUNTBLANK` lors des exports XLSX. Le convertisseur préserve les textes entre guillemets et toute la chaîne des convertisseurs antérieurs.

## Limites du sous-ensemble de formules

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites incluent notamment :

- plages limitées à 250 000 cellules ;
- 255 arguments maximum ;
- agrégats conditionnels limités à 2 000 000 de comparaisons par formule ;
- `MAX.SI.ENS` et `MIN.SI.ENS` prennent en charge des plages rectangulaires de mêmes dimensions, mais pas les plages non contiguës ;
- `NB.VIDE` accepte une seule plage/référence ;
- pas de références externes, noms de plages, références inter-feuilles ou matrices dynamiques dans ce sous-ensemble ;
- les critères construits par concaténation à la volée (par exemple `">="&A1`) ne sont pas pris en charge ;
- les formules ne sont pas recalculées par un moteur Excel tiers dans le navigateur.

Les critères sont comparés selon les règles documentées dans le Guide. Les fonctions des versions antérieures V13 à V26 restent disponibles.

## Structure et conservation

Les cinq fichiers ajoutés en V27 sont :

```text
V27_CHECKLIST.md
V27_FILE_MANIFEST.txt
assets/v27-golden-gate.css
assets/v27-workspace.js
tests/v27-workspace.test.mjs
```

Les fichiers modifiés sont listés dans `V27_CHECKLIST.md` et `V27_FILE_MANIFEST.txt`. La livraison conserve tous les fichiers de la V26 ; aucun fichier n’est supprimé. Les quatre fichiers sensibles restent identiques octet par octet à la V26 :

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Aucun nouveau service payant, plan Firebase Blaze, scope Google Drive ou permission OAuth n’est ajouté. Le scope Drive demeure `drive.file`. Aucune nouvelle bibliothèque externe ou police n’est ajoutée en V27.

## Installation GitHub Pages

1. Décompresser le contenu de l’archive à la racine du dépôt, sans créer un sous-dossier supplémentaire.
2. Conserver les fichiers Firebase/Google Drive et règles existants ; ils sont inclus et inchangés par rapport à la V26.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V27 utilise un nouveau cache et les ressources locales sont référencées en `v=27.0`.

Ne pas publier de secrets privés dans le dépôt. `firebase-config.js` contient la configuration cliente du projet Firebase ; les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

La checklist V27 contient les résultats réellement obtenus sur l’archive finale : **294 tests Node réussis**, **37 fichiers JS/MJS** validés par `node --check`, **20 feuilles CSS** analysées et **83 ressources du Service Worker** qui répondent HTTP 200 sur un serveur statique local. Les tests hérités V13 à V26 sont conservés et la suite V27 ajoute 35 cas pour les quatre nouvelles fonctions, les dépendances de cellules, la profondeur des imbrications, les références circulaires, les limites, les erreurs, les critères et les conversions XLSX.

Ces contrôles locaux ne remplacent pas les essais visuels dans les navigateurs, les tests OAuth/Firebase/Drive sur le site publié, ni l’ouverture des fichiers XLSX dans Excel ou LibreOffice. Les essais de production non exécutés sont signalés explicitement dans `V27_CHECKLIST.md`.

## Licences et crédits

Aucune nouvelle bibliothèque externe ou police n’est ajoutée en V27. Les bibliothèques déjà présentes restent chargées paresseusement par les applications qui en ont besoin. Consulter `THIRD_PARTY_NOTICES.md` et `assets/wallpapers/CREDITS.md` pour les licences et crédits hérités.
