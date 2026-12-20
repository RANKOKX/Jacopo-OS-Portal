# Jacopo OS Portal V36 — checklist de livraison et d'auto-contrôle

Date de préparation : 20 décembre 2026  
Base de travail : `jacopo-os-portal-v35-current.zip` fourni dans la conversation.  
Version : `36.0.0` · Service Worker : `jacopo-os-v36-shell` · cache de ressources : `v=36.0`.

## Objectif fonctionnel réalisé

La V36 fait évoluer le Tableur avec un dialogue de tri avancé relié au moteur de classeur existant. L'utilisateur choisit la colonne, le sens croissant/décroissant, le type automatique/texte/nombre/date et la conservation de la première ligne d'en-tête. Le tri est stable, les lignes complètes se déplacent ensemble et les cellules vides restent à la fin. Les comparaisons numériques comprennent les formats usuels français (espaces de groupement, virgule décimale, devise, pourcentage et parenthèses négatives). Les dates reconnues comprennent le format ISO, le format français `JJ/MM/AAAA` avec heure et les numéros de série date du classeur.

Les formules déplacées sont recalculées en ajustant leurs références relatives avec le translateur V16 déjà présent ; les références absolues restent fixes. Les styles par cellule et les validations sont déplacés avec les lignes. Le mécanisme Annuler/Rétablir capture et restaure les données, styles et métadonnées ; les objets de validation/conditions conservent leur identité pour ne pas casser les gestionnaires hérités du Tableur.

## Inventaire exact

- Fichiers finaux attendus : **177**.
- Ajouts : **6**.
- Modifications : **10**.
- Inchangés par rapport à la V35 : **161**.
- Suppressions : **0**.

### Ajouts

```text
assets/v36-golden-gate.css
assets/v36-workspace.js
tests/v36-integration.test.mjs
tests/v36-workspace.test.mjs
V36_CHECKLIST.md
V36_FILE_MANIFEST.txt
```

### Modifications

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
index.html
manifest.webmanifest
privacy.html
service-worker.js
tests/v33-integration.test.mjs
tests/v34-integration.test.mjs
tests/v35-integration.test.mjs
```

### Protections

Les fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont identiques octet par octet à ceux de l'archive V35 de référence. `privacy.html`, les fonds et crédits, les icônes, les données de PWA, le Shop, le Pack, les widgets, les applications installées et le mot de passe local existant sont conservés. Le Dock reste verrouillé en bas. Aucun scope OAuth/Drive, service Firebase Blaze, paiement, CDN ou dépendance d'exécution n'est ajouté.

## Contrôles automatisés à la livraison

Les vérifications exécutées avant livraison sont consignées ci-dessous après la passe finale :

- [x] Tests Node historiques V13–V35 et nouveaux tests V36.
- [x] `node --check` sur chaque fichier `.js` et `.mjs`.
- [x] Parsing de toutes les feuilles CSS.
- [x] Inventaire des ressources locales HTML et résolution des imports ES modules.
- [x] Références locales du Service Worker servies en HTTP 200 sur serveur local.
- [x] Absence de doublons dans la liste de précache PWA.
- [x] Vérification SHA-256 des fichiers et comparaison à la base V35.
- [x] Comparaison octet par octet des quatre fichiers de configuration/règles protégés.
- [x] ZIP testé avec `unzip -t`, extrait dans un dossier vide et contrôlé à nouveau.

Résultat de la passe locale : **536/536 tests Node**, **59/59 fichiers JavaScript/MJS** vérifiés par `node --check`, **29/29 feuilles CSS** sans erreur de parsing, **150/150 ressources PWA** servies en HTTP 200, zéro référence HTML locale manquante, zéro import ES module relatif manquant et zéro doublon dans le précache. La même suite a été rejouée après extraction de l'archive finale. Le manifeste `V36_FILE_MANIFEST.txt` contient le statut et l'empreinte SHA-256 de chaque fichier de l'archive, sauf le manifeste lui-même (auto-référence non calculable).

## Tests fonctionnels V36

Les tests unitaires couvrent :

- nombres entiers/décimaux français, espaces insécables, devises, pourcentages et négatifs entre parenthèses ;
- dates françaises, ISO, valeurs Date et numéros de série Excel ;
- détection de la zone utilisée et limites de matrice ;
- tri texte avec ordre naturel, stabilité, sens ascendant/descendant et en-tête facultatif ;
- tri numérique/date, mode automatique et valeurs vides/non reconnues ;
- calcul d'affichage des formules pendant la comparaison ;
- réécriture des références relatives et maintien des références absolues ;
- intégration au classeur, déplacement des styles/validations et historique Annuler/Rétablir ;
- intégration HTML/PWA, cache V36, Dock bas et préservation des quatre fichiers protégés.

## Limites non revendiquées

- Le tri multi-clés, les listes de tri personnalisées, les plages de tri arbitraires partielles, et la collation spécialisée par langue ne sont pas inclus.
- Les dates textuelles non reconnues comme ISO ou françaises peuvent être triées comme texte en mode automatique ; en mode date explicite, elles restent après les valeurs reconnues.
- Le tri se limite à 10 000 lignes et 200 colonnes, avec les limites structurelles du classeur existant.
- Les formats conditionnels restent attachés aux règles de feuille déjà présentes ; ils ne sont pas réinterprétés comme des métadonnées individuelles de ligne. Les formules extérieures à la zone triée qui référencent directement les lignes déplacées ne sont pas automatiquement réécrites.
- Les tests automatisés locaux ne certifient pas un rendu visuel interactif dans Chrome/Safari/Firefox, les performances GPU/60 FPS, ni les paramètres OAuth/Firebase/Drive de production. Les scénarios réels multi-comptes et l'ouverture dans Excel/LibreOffice doivent être testés après publication.
- Aucune publication GitHub Pages n'a été effectuée pendant cette livraison.

## Test manuel prioritaire après publication

1. Dans le Tableur, saisir une première ligne d'en-tête, puis des lignes avec nombres français, dates, texte, formules et cellules vides ; lancer le tri avancé dans les deux sens.
2. Vérifier que les styles et validations suivent les lignes, puis essayer Annuler et Rétablir.
3. Exporter le classeur en XLSX et l'ouvrir dans Excel ou LibreOffice ; comparer formules et mise en forme.
4. Tester les fonctions Google/Firebase/Drive avec deux comptes réels distincts et vérifier l'isolation des données.
5. Tester l'affichage clair/sombre et la PWA sur navigateurs et appareils réellement utilisés.
