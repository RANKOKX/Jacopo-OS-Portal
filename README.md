# Jacopo OS Portal — V28.0

Jacopo OS Portal est un bureau web personnel en français, publié comme site statique GitHub Pages. L’interface reprend les codes Golden Gate / Liquid Glass : la translucidité reste réservée aux contrôles et surfaces système ; le contenu des applications demeure opaque et lisible.

## Livraison V28

- Site : https://rankokx.github.io/Jacopo-OS-Portal/
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Publication : GitHub Pages, HTTPS
- Version : `28.0.0`
- Cache PWA : `jacopo-os-v28-shell`
- Paramètre des ressources actives : `v=28.0`

La V28 conserve les 21 applications, le Dock fixe en bas, le Pack, les widgets, le Shop, les fonds d’écran et leurs crédits, le compte Firebase multi-utilisateur, les préférences et la synchronisation Google Drive personnelle. Les configurations Firebase/Drive et les règles héritées de la V27 sont inchangées.

## Nouveauté fonctionnelle — RECHERCHEX

Le Tableur ajoute `RECHERCHEX`, équivalent de `XLOOKUP`, avec la syntaxe :

`=RECHERCHEX(valeur_cherchée;tableau_recherche;tableau_retour;[si_non_trouvé];[mode_correspondance];[mode_recherche])`

Exemples :

```excel
=RECHERCHEX(E2;A2:A20;C2:C20)
=RECHERCHEX("A-02";A2:A20;C2:C20;"Introuvable")
=RECHERCHEX(25;A2:A20;C2:C20;"Absent";-1;1)
=RECHERCHEX("Sty*";B2:B20;C2:C20;"Absent";2;-1)
```

Les modes de correspondance pris en charge sont :
- `0` : correspondance exacte (mode par défaut) ;
- `-1` : correspondance exacte ou valeur immédiatement inférieure ;
- `1` : correspondance exacte ou valeur immédiatement supérieure ;
- `2` : correspondance avec jokers `*` et `?`, avec échappement `~`.

Le mode de recherche prend en charge `1` (du premier au dernier élément, par défaut) et `-1` (du dernier au premier). Les modes binaires `2` et `-2` ne sont pas pris en charge.

Le tableau de recherche et le tableau de retour doivent chacun être une seule ligne ou une seule colonne, contenir le même nombre de cellules et être contigus. Les deux vecteurs peuvent être orientés différemment. La recherche approximative effectue un parcours linéaire et choisit la valeur admissible la plus proche ; elle ne nécessite donc pas de tri préalable. Les comparaisons textuelles sont insensibles à la casse. Les nombres stockés comme texte sont comparés numériquement lorsqu’ils sont convertibles.

Si la valeur est introuvable, le quatrième argument est évalué uniquement à ce moment-là ; s’il est absent, `#N/A` est renvoyé. Les erreurs rencontrées dans le tableau de recherche sont propagées jusqu’à une correspondance ; l’erreur éventuelle de la cellule de retour sélectionnée est également propagée. Le résultat peut être un nombre, un texte, une valeur booléenne ou une cellule vide.

Le Guide formules ajoute la catégorie « Recherche moderne », la syntaxe, les modes, l’équivalent Excel et un exemple insérable. Le convertisseur XLSX remplace `RECHERCHEX` par `XLOOKUP`, sans modifier les textes entre guillemets, et conserve les conversions des versions antérieures.

## Limites du sous-ensemble de formules

Le moteur Jacopo n’est pas un remplacement complet d’Excel. Les limites comprennent notamment :

- plages limitées à 250 000 cellules ;
- 250 000 cellules maximum résolues dans le graphe de dépendances d’une évaluation ;
- profondeur maximale de formule de 64 niveaux ;
- `RECHERCHEX` accepte des vecteurs contigus d’une seule ligne ou colonne ; les tableaux bidimensionnels, références non contiguës, noms de plage, références inter-feuilles ou externes ne sont pas pris en charge ;
- les modes de recherche binaires `2` et `-2` ne sont pas pris en charge ;
- pas de macros ni de matrices dynamiques dans ce sous-ensemble ;
- les fonctions sont évaluées par le moteur Jacopo ; un recalcul dans Excel/LibreOffice doit être testé dans le logiciel correspondant.

Les fonctions des versions V13 à V27 restent disponibles. Les formules historiques et les expressions imbriquées peuvent utiliser une cellule calculée par `RECHERCHEX`, y compris au sein d’une plage.

## Structure et conservation

Les cinq fichiers ajoutés en V28 sont :

```text
V28_CHECKLIST.md
V28_FILE_MANIFEST.txt
assets/v28-golden-gate.css
assets/v28-workspace.js
tests/v28-workspace.test.mjs
```

Les fichiers modifiés sont listés dans `V28_CHECKLIST.md` et `V28_FILE_MANIFEST.txt`. La livraison conserve tous les fichiers de la V27 ; aucun fichier n’est supprimé. Les quatre fichiers sensibles restent identiques octet par octet à la V27 :

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Aucun service payant, plan Firebase Blaze, scope Google Drive ou permission OAuth supplémentaire n’est ajouté. Le scope Drive demeure `drive.file`. Aucun nouveau paquet externe ou police n’est ajouté en V28.

## Installation GitHub Pages

1. Décompresser le contenu de l’archive à la racine du dépôt, sans créer un sous-dossier supplémentaire.
2. Conserver les fichiers Firebase/Google Drive et règles existants ; les fichiers sensibles de l’archive sont identiques à la V27 source.
3. Vérifier les domaines autorisés dans Firebase Authentication et la configuration OAuth Google du projet.
4. Publier sur GitHub Pages en HTTPS.
5. Recharger le site. Le Service Worker V28 utilise `jacopo-os-v28-shell` et les ressources de la version courante sont référencées en `v=28.0`.

Ne pas publier de secrets privés dans le dépôt. `firebase-config.js` contient la configuration cliente du projet Firebase ; les règles Firestore/Storage doivent rester restrictives et être vérifiées séparément.

## Tests et contrôles

Depuis la racine du projet, avec Node.js prenant en charge les modules ES et `node:test` :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --experimental-default-type=module --test tests/*.test.mjs
```

Après extraction du ZIP final, **330 tests Node réussissent** (0 échec/ignoré), `node --check` valide les **39 fichiers JS/MJS**, **21 feuilles CSS** passent l’analyse tinycss2 sans erreur, les **28 références HTML locales** et **92 imports ES** sont résolus, et les **85 ressources** du Service Worker répondent HTTP 200 sur un serveur statique local. Les empreintes SHA-256, l’intégrité ZIP et les fichiers sensibles sont contrôlés après extraction. Le test Chromium headless a été tenté, mais le processus n’a pas terminé dans le délai de 25 secondes ; aucune validation visuelle complète n’est revendiquée. Les contrôles statiques et unitaires ne remplacent pas les essais visuels, OAuth/Firebase/Drive en production, ni l’ouverture et le recalcul d’un véritable XLSX dans Excel ou LibreOffice.

## Licences et crédits

Aucune nouvelle bibliothèque externe, police, API distante ou dépendance de calcul n’est ajoutée en V28. `assets/v28-workspace.js`, `assets/v28-golden-gate.css` et `tests/v28-workspace.test.mjs` sont du code original Jacopo OS et utilisent uniquement les API ES natives ainsi que les outils Node intégrés. Consulter `THIRD_PARTY_NOTICES.md` et `assets/wallpapers/CREDITS.md` pour les licences et crédits historiques.
