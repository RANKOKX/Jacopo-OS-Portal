# Checklist de livraison — Jacopo OS Portal V19

## Contrôles exécutés sur l'archive de livraison

- [x] `node --check` sur chacun des 21 fichiers `.js` et `.mjs`.
- [x] `node --test tests/*.test.mjs` : **98 tests réussis, 0 échec** (suites historiques V13–V18 et V19).
- [x] Analyse de chacune des 12 feuilles CSS avec tinycss2 : aucune erreur de syntaxe détectée.
- [x] Parsing du manifeste PWA JSON.
- [x] Vérification des identifiants HTML : aucun doublon dans `index.html`.
- [x] Vérification des imports relatifs JavaScript et des ressources locales du HTML.
- [x] Vérification du Service Worker : 66 ressources uniques référencées et présentes, aucune entrée dupliquée.
- [x] Vérification des références de cache actives : `v=19.0`, cache `jacopo-os-v19-shell`.
- [x] Comparaison des noms de fichiers : 83 fichiers V18 conservés, aucun fichier supprimé, 5 nouveaux fichiers.
- [x] Comparaison SHA-256 des fichiers sensibles : `firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules` identiques à la V18 source.
- [x] Serveur HTTP local : ressources d'entrée et documents statiques renvoient le statut 200.
- [x] Vérification de l'intégrité ZIP (`unzip -t`) et des empreintes SHA-256 inscrites au manifeste.

## Tests fonctionnels ajoutés

- `RECHERCHEV` exact, approximatif, absence de résultat et valeurs calculées référencées.
- `RECHERCHEH` exact.
- `INDEX` scalaire, références hors plage et imbrication `INDEX(EQUIV(...))`.
- `EQUIV` exact et approximatif.
- Références circulaires et délégation des formules historiques.
- Conversion des nouvelles formules avec le formateur XLSX historique.
- Raccourcis Ctrl/Commande, disponibilité de commande, variantes Annuler/Rétablir, touches Alt et filtrage du catalogue contextuel.
- Indices de ligne/colonne invalides et plages surdimensionnées.

## Tests manuels prioritaires après publication HTTPS (non exécutés ici)

1. Ouvrir Tableur, entrer un tableau d’articles, puis vérifier `=RECHERCHEV("A02";A1:C4;3;FAUX)` et `=INDEX(C2:C4;EQUIV("A02";A2:A4;0))`.
2. Enregistrer et exporter le classeur en XLSX ; rouvrir dans Excel/LibreOffice et vérifier les formules ainsi que les valeurs recalculées.
3. Vérifier les raccourcis sur Tableur, Texte, Présentation, PDF, Studio Photo et Dessin ; contrôler que seuls ceux associés à un bouton apparaissent.
4. Vérifier que Ctrl/Commande+Z dans un champ texte conserve le comportement natif du navigateur.
5. Tester l’aide clavier en clair/sombre, au clavier uniquement, avec réduction des animations et contraste forcé.
6. Tester Firebase Auth, l’isolation de deux comptes Firestore, Google Drive `drive.file`, le Service Worker HTTPS et le démarrage hors ligne du shell.

## Limites / non certifié

Les suites `node:test` et validations statiques ne remplacent pas un test graphique réel. Aucun test OAuth, Firestore, Drive, de compatibilité inter-navigateurs, de lecteur d’écran ou de performance 60 FPS n'est déclaré réussi par cette checklist. Les formules de recherche V19 restent un sous-ensemble Excel : pas de RECHERCHEX, matrices dynamiques, noms de plages, références inter-feuilles, INDEX matriciel ou garanties d'approximation sur des plages non triées.

Les raccourcis déclenchent les boutons historiques dans la fenêtre active ; ils ne créent pas de commande absente. La reconnaissance des boutons dépend de leurs attributs `data-*` déjà présents. Le comportement complet doit être confirmé dans le navigateur après publication.
