# Auto-contrôle — Jacopo OS Portal V39.0

Date de contrôle : 20 décembre 2026. Base : `jacopo-os-portal-v38-current.zip` fournie dans la conversation. Le contrôle porte sur l’archive locale préparée pour GitHub Pages ; il ne signifie pas que la publication ou les connexions aux services de production ont été exécutées.

## Résultat global

- **612 tests Node réussis sur 612**, zéro échec, zéro test ignoré : `node --test tests/*.test.mjs`.
- **68 fichiers JavaScript / modules vérifiés** sans erreur de syntaxe avec `node --check`.
- **32 feuilles CSS analysées** avec PostCSS sans erreur de parsing.
- **156 ressources** inscrites dans le shell du Service Worker ; aucune URL en double et aucun fichier local manquant après retrait des paramètres de requête.
- **42 références locales** relevées dans `index.html` ; aucune cible locale manquante.
- Le manifeste, le cache Service Worker et les références actives du shell pointent vers V39 (`v=39.0`, `jacopo-os-v39-shell`). Les modules métiers hérités conservent leurs versions propres (V35 à V38).
- Quatre configurations/règles et la page de confidentialité conservent leurs empreintes SHA-256 V38 exactes.
- V39 ajoute deux modules locaux (un JS et une feuille CSS), deux fichiers de tests et deux fichiers de contrôle/documentation : **6 fichiers ajoutés, 12 modifiés, 177 inchangés, 195 au total**.

## Vérifications précises

### Tests fonctionnels automatisés

La suite totale contient 612 tests. Les tests V39 ajoutent 12 tests unitaires pour les fiches d’aide des 21 applications, les raccourcis, la normalisation des noms de fichiers, les statistiques de texte, le CSV, la protection des cellules interprétables en formule, la génération ICS, les plages calendaires, l’échappement et le pliage des lignes. Les tests d’intégration V39 vérifient la version PWA, les hashes protégés, la page privacy, les 21 applications, le Pack, le Dock fixe, l’absence de dépendance ajoutée, les ressources et les styles clair/sombre.

### Syntaxe et ressources locales

Commande JavaScript exécutée :

```sh
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 sh -c 'node --check "$0"'
```

Les 68 fichiers passent `node --check`. Les 32 fichiers CSS sont analysés avec `postcss.parse`. Une vérification indépendante des chemins confirme que les 156 éléments de `SHELL` et les 42 ressources locales référencées dans l’index correspondent à des fichiers présents.

### Fichiers protégés — SHA-256

| Fichier | SHA-256 vérifié |
|---|---|
| `firebase-config.js` | `5d3cdfb88368d5f53a45849d8e9c2a8508ec5fbb7c868a5f558578b5df5dab86` |
| `google-drive-config.js` | `6014392470cc127538815338aa4fa06d0114193b81d528a96e580a51e049b53e` |
| `firestore.rules` | `7f54af5a9eae5299225cfda4cc164ed012bbf5441e811b5240e25478c55d6ff1` |
| `storage.rules` | `7b1631366b223793c28655dd7c30428af10c33dc92d77684fa902679f03937c8` |
| `privacy.html` | `ee6431f58f3adf24b77acf4230471e55a22f171faeca93014633293b13f71353` |

Ces hashes sont comparés à ceux relevés dans l’archive V38 jointe. Les deux fichiers de configuration n’ont pas été réécrits ; les règles et la page privacy sont également inchangées octet pour octet.

### Contraste et accessibilité des styles V39

- Pied de l’aide en thème clair : `#5b6880` sur `#eef1f6`, rapport de contraste calculé **4,96:1**.
- Pied de l’aide en thème sombre : `#afbdd2` sur `#1a2333`, rapport calculé **8,28:1**.
- Le corps de l’aide a un fond opaque ; les zones de travail conservent leurs surfaces opaques. Le flou Liquid Glass est limité aux commandes / barres de contrôles.
- Styles présents pour `:focus-visible`, `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast` et `forced-colors`.
- Aucun échappement de saut de ligne parasite n’a été introduit dans le module V39, les styles V39, les tests V39 ou le bloc V39 ajouté à `app.js`. Les anciens modules gardent leurs échappements de chaîne nécessaires aux formats qu’ils génèrent.

## Limites du contrôle

- Une tentative de rendu Chromium headless avec serveur HTTP local a expiré avant de produire un DOM exploitable. Le démarrage et le rendu visuel n’ont donc **pas** été certifiés par un navigateur graphique dans cette session. Les vérifications de syntaxe, de ressources et de suites automatisées ne remplacent pas un test manuel du bureau.
- La publication GitHub Pages n’a pas été effectuée dans cette tâche.
- Les flux OAuth Google/Firebase, les sessions de deux comptes distincts, l’isolation Firestore réelle, le transfert Drive et l’ouverture de documents avec Microsoft Office / LibreOffice n’ont pas été testés sur des comptes/services de production.
- Les tests unitaires de formats ne remplacent pas l’ouverture de chaque export dans tous les logiciels tiers.
- Les bibliothèques historiques restent chargées à la demande ; leur disponibilité dépend du réseau, du navigateur et des fournisseurs. V39 n’en ajoute aucune.

## Tests prioritaires après déploiement

1. Ouvrir le site HTTPS dans une fenêtre privée, vérifier l’arrivée sur l’écran de connexion et se connecter avec un premier compte Google.
2. Ouvrir les 21 applications et vérifier Aide (bouton et F1), fermeture (Échap), raccourcis, affichage clair/sombre et position fixe du Dock.
3. Créer un classeur avec plusieurs feuilles, filtrer/trier, exporter XLSX/CSV/TSV, puis ouvrir le fichier dans un tableur externe.
4. Exporter un DOCX, un PPTX, une copie PDF annotée, une image PNG/JPG, un montage vidéo/SRT, un CSV Rappels/Portefeuille et un ICS Calendrier ; ouvrir les fichiers résultants.
5. Tester deux comptes Google distincts : chaque compte ne doit voir que ses propres documents et fichiers Drive.
6. Couper internet après le premier chargement et vérifier l’écran servi par le cache ; les opérations cloud doivent signaler leur indisponibilité sans bloquer l’interface.

