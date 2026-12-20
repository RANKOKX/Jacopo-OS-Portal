# Jacopo OS Portal V31 — checklist de validation

## État de la livraison

- Version : `31.0.0`
- Cache Service Worker : `jacopo-os-v31-shell`
- Paramètre actif des ressources : `v=31.0`
- Base : archive V30 fournie (`jacopo-os-portal-v30-current.zip`)
- Fichiers finaux : **148**
- Fichiers ajoutés : **5**
- Fichiers modifiés : **21**
- Fichiers supprimés : **0**
- Fichiers V30 conservés : **143/143**
- Fichiers V30 inchangés octet par octet : **122**

## Nouveautés testées

- `ESTNUM` / `ISNUMBER`
- `ESTTEXTE` / `ISTEXT`
- `ESTVIDE` / `ISBLANK`
- `ESTERREUR` / `ISERROR`
- `ESTNA` / `ISNA`
- `ESTLOGIQUE` / `ISLOGICAL`
- `ESTPAIR` / `ISEVEN`
- `ESTIMPAIR` / `ISODD`

Intégration vérifiée dans le moteur V31, le résolveur de cellules, les formules imbriquées, les formules V31 utilisées par des formules historiques, le Guide formules et le convertisseur XLSX.

## Tests automatisés

Commande exécutée depuis le dossier extrait :

```sh
node --experimental-default-type=module --test tests/*.test.mjs
```

Résultat : **434 tests réussis, 0 échec, 0 test ignoré ou annulé**.

- Tests historiques V13 à V30 : 401
- Tests V31 : 33
- Total : 434

Contrôles syntaxiques :

- `node --check` exécuté pour chaque fichier `.js` et `.mjs`.
- 45 fichiers JavaScript/MJS vérifiés.
- 0 erreur de syntaxe.

Tests V31 détaillés :
- version, cache, limites et catalogue ;
- nombres finis et refus des textes numériques ;
- valeurs booléennes, vides et erreurs ;
- reconnaissance des textes ;
- cellule réellement vide versus formule renvoyant `""` ;
- référence absolue ;
- détection générique des erreurs et de `#N/A` uniquement ;
- parité de nombres négatifs et décimaux tronqués vers zéro ;
- propagation des erreurs numériques ;
- noms anglais ;
- imbrication des fonctions V31 et des fonctions héritées ;
- chaînes de dépendances entre cellules V31 ;
- lecture des valeurs V31 par les fonctions historiques ;
- erreurs et cycles ;
- nombre d’arguments, plages et limites ;
- conversion XLSX et préservation des chaînes littérales ;
- présence de la catégorie dans le Guide formules ;
- non-reconnaissance d’un alias à l’intérieur d’un identifiant plus long.

## Contrôles de l’archive après extraction

Les contrôles suivants ont été exécutés sur le contenu extrait du ZIP final :

- 148 entrées de fichier et intégrité CRC vérifiée.
- 45 scripts `.js` / `.mjs` syntaxiquement valides.
- 24 feuilles CSS analysées, sans erreur de parsing.
- Manifeste PWA JSON valide.
- 58 identifiants HTML de la page principale contrôlés : aucun doublon.
- 35 références locales `href` / `src` contrôlées : aucune cible manquante.
- 111 imports ES relatifs contrôlés : aucune cible manquante.
- 91 ressources déclarées dans le Service Worker vérifiées individuellement sur le serveur HTTP local : 91 réponses `200`.
- 660 déclarations de fonctions nommées analysées : aucun doublon dans un même fichier.
- Aucun `eval()` ou `new Function()` dans le nouveau moteur V31.
- Aucun `\n` littéral dans les trois nouveaux fichiers de code, style et tests.
- 147 empreintes SHA-256 du manifeste vérifiées après extraction ; le manifeste lui-même est exclu pour éviter une référence circulaire.

Les réponses HTTP sont celles d’un serveur statique local ; elles ne certifient pas le site GitHub Pages publié.

## Fichiers ajoutés

```text
V31_CHECKLIST.md
V31_FILE_MANIFEST.txt
assets/v31-golden-gate.css
assets/v31-workspace.js
tests/v31-workspace.test.mjs
```

## Fichiers modifiés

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

Les 14 modules `assets/v*-workspace.js` listés ont uniquement leur paramètre d’import local aligné sur `v=31.0`. Les sept autres modifications raccordent le moteur V31, actualisent la présentation du Guide, les métadonnées et le shell PWA.

## Préservation

Comparaison binaire avec la V30 source :

- `firebase-config.js` : identique.
- `google-drive-config.js` : identique.
- `firestore.rules` : identique.
- `storage.rules` : identique.
- `privacy.html` : conservé sans modification.

Aucun paiement, service Blaze, scope Drive supplémentaire ou permission OAuth n’a été ajouté. Le scope Drive demeure `drive.file`. Les fonds, crédits, PWA, Shop, applications installées, Pack, widgets et mot de passe local sont conservés.

## Limites connues

- Les nouvelles fonctions sont à argument scalaire ; les plages sont refusées, sauf `ESTVIDE` qui exige une référence directe.
- `ESTNUM`, `ESTTEXTE` et `ESTLOGIQUE` renvoient FAUX sur une erreur ; `ESTERREUR` et `ESTNA` examinent respectivement toutes les erreurs ou `#N/A` uniquement.
- `ESTPAIR` et `ESTIMPAIR` tronquent les décimales vers zéro ; un texte non numérique renvoie `#VALUE!`.
- `ESTVIDE` considère une formule produisant `""` comme non vide.
- Le moteur reste un sous-ensemble de formules, pas Excel complet : pas de macros, matrices dynamiques, noms de plage, références inter-feuilles ou externes, ni références non contiguës.

## Tests de production prioritaires

1. Ouvrir un classeur XLSX dans Excel et LibreOffice avec les huit nouvelles fonctions.
2. Vérifier la connexion Google et l’isolation Firestore entre deux comptes de test.
3. Vérifier l’accès Google Drive avec le scope `drive.file`.
4. Tester Safari, Chrome et Firefox sur les modes clair/sombre et la navigation clavier.
5. Vérifier la mise à jour du Service Worker V31 sur GitHub Pages.
6. Mesurer la fluidité sur des appareils réels.

Les tests OAuth, Firebase/Firestore/Drive, les essais visuels multi-navigateurs et le recalcul XLSX dans les logiciels Office ne sont pas certifiés par les seuls tests locaux.
