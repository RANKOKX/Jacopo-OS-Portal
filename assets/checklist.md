# Jacopo OS Portal V16 — auto-contrôle réel et validation de livraison

**Version contrôlée :** 16.0.0  
**Base :** `jacopo-os-portal-v15-current.zip` fournie avec le prompt V16.  
**Contrôles exécutés depuis :** dossier racine `jacopo-v16-work`, avant création de l'archive de livraison.

## Résultats effectivement exécutés

- [x] Archive V15 source ouverte et fichiers source extraits sans erreur ; tous les composants applicatifs, icônes, fonds/crédits, PWA, notices, politique de confidentialité et règles conservés.
- [x] 72 fichiers présents dans l'arborescence avant ajout de ce manifeste de fichiers V16 ; 73 fichiers prévus dans l'archive finale avec `V16_FILE_MANIFEST.txt`.
- [x] `node --check` exécuté sur chacun des **15 fichiers `.js` et `.mjs`** : **15/15 réussis**.
- [x] `node --test tests/*.test.mjs` : **50 tests réussis, 0 échec, 0 annulé, 0 ignoré**.
- [x] Répartition des tests : V13 = 16 ; V14 = 14 ; V15 = 12 ; V16 = 8 ; total = 50.
- [x] Contrôle statique simple des déclarations `function` : aucun doublon de nom dans un même fichier. Le nom `makeDraggable` existe aussi dans deux fichiers historiques, mais l'un est privé dans une IIFE et l'autre est propre à `app.js` ; ils ne sont pas dans le même scope.
- [x] Recherche de `eval(` et `new Function(` dans `app.js` et les modules JavaScript `assets/` : aucun résultat.
- [x] Parsing CSS avec `tinycss2 1.5.1` : **9 feuilles CSS analysées, 0 erreur de règle ou déclaration**.
- [x] Parsing HTML des pages `index.html` et `privacy.html` : **2 pages analysées, aucun ID dupliqué et aucune référence locale `href`/`src` manquante**.
- [x] Imports JavaScript relatifs : toutes les cibles locales examinées existent.
- [x] URLs locales `url(...)` des feuilles CSS : toutes les cibles examinées existent.
- [x] `manifest.webmanifest` : JSON valide ; les 3 icônes référencées sont présentes.
- [x] Service Worker : **61 chemins uniques dans le shell**, tous présents dans le dossier préparé.
- [x] Version/cache : `jacopo-os-v16-shell`, importations/ressources actives avec `v=16.0`, aucun `v=15.0` restant dans les fichiers JS/MJS/CSS/HTML/webmanifest contrôlés.
- [x] Serveur HTTP local lancé ; **10 URL ont répondu HTTP 200** : `/`, `/index.html`, `app.js?v=16.0`, module V16, CSS V16, Service Worker, manifeste, confidentialité, configuration Firebase et configuration Drive.
- [x] SHA-256 comparé aux valeurs de la V15 source : `firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules` sont **4/4 identiques octet par octet**.
- [x] La V16 ne modifie pas les fonds et crédits historiques, les icônes originales, les modules V13/V14/V15, le Dock fixe ou les formats existants hors ajouts V16 documentés.

## Tests fonctionnels unitaires V16

Les huit tests V16 valident :

1. Nettoyage, tri, dédoublonnage et limite de l'historique récent.
2. Enregistrement de métadonnées récentes sans recopier le contenu d'un fichier.
3. Recherche par nom et exclusion des éléments supprimés.
4. Analyse A1 et bornes de feuille (200 colonnes, 10 000 lignes).
5. Translation de références relatives/absolues, chaînes constantes et `#REF!` hors plage.
6. Fonctions de date et types de jour de semaine.
7. Fonctions statistiques, conversion numérique, fonctions de type et `SI.MULTIPLE`.
8. Traduction des nouveaux noms de fonctions vers les noms Excel et séparateurs attendus.

Le jeu complet conserve aussi les tests de rétrocompatibilité V13, V14 et V15 : validations et métadonnées héritées, projets `.jbook.json`, présentations, sous-titres SRT, CSV, formules, règles conditionnelles et expressions hostiles.

## Contrôle d'intégration réalisé

- Les fonctions V16 sont raccordées au Tableur existant ; les tests vérifient les helpers de translation et le parseur, mais pas la manipulation visuelle d'une vraie grille dans tous les navigateurs.
- L'historique récent n'enregistre qu'une référence de document (ID, nom, app, type, horodatage) dans les préférences Firestore personnelles ; il est limité à 12 éléments et ne déclenche pas la suppression de fichiers lors de son effacement.
- L'initialiseur V16 enveloppe l'initialiseur historique et capture ses erreurs non fatales pour éviter qu'une simple fonction de récents masque le démarrage existant. Le Service Worker ajoute les ressources une à une avec gestion d'erreur.
- `applyPrefs` réapplique le marqueur V16 après les changements de thème ou d'autres réglages ; le Launchpad V16 réutilise le moteur d'applications existant.
- Les scripts d'application et styles sont chargés avec le cache V16 ; le nouveau module et la feuille V16 sont inclus dans le shell.

## Commandes de reproduction

À lancer depuis la racine du dossier après extraction :

```bash
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' file; do node --check "$file" || exit 1; done
node --test tests/*.test.mjs
unzip -t ../Jacopo-OS-Portal-V16.zip
```

Pour le smoke test HTTP local :

```bash
python3 -m http.server 8765
```

Puis ouvrir `http://127.0.0.1:8765/` et vérifier que les ressources locales se chargent.

## Tests qui restent à faire sur le site publié

- [ ] Connexion Google via Firebase Authentication sur le domaine HTTPS final.
- [ ] Essai de deux comptes distincts : vérifier que les préférences, l'historique récent, les fichiers et les applications installées restent séparés par UID.
- [ ] Consentement Google Drive `drive.file`, création du dossier personnel, import, sauvegarde, renommage et suppression d'un fichier réel.
- [ ] Tester l'historique récent dans Launchpad/Spotlight après rechargement, effacement de l'historique et vérification que le fichier lui-même est toujours là.
- [ ] Sur le Tableur, saisir une formule avec références mixtes/absolues, remplir dans les deux directions, annuler/rétablir et coller un TSV de plusieurs lignes/colonnes ; tester un gros classeur et ses exports `.jbook.json`, XLSX et CSV.
- [ ] Vérifier les résultats des fonctions de date/statistiques sur un jeu de données métier représentatif et ouvrir les exports dans Excel/LibreOffice.
- [ ] Parcourir Présentation, Texte, PDF, Photo, Dessin et Vidéo sur l'appareil cible ; essayer les formats/export correspondants et les codecs réellement disponibles.
- [ ] Contrôler les thèmes clair/sombre, `prefers-contrast: more`, forced-colors, réduction des mouvements, navigation clavier et lisibilité des contenus dans chaque application.
- [ ] Tester la PWA HTTPS et confirmer le remplacement du cache précédent par `jacopo-os-v16-shell` après fermeture/réouverture des onglets.
- [ ] Mesurer les temps de rendu sur le matériel cible ; **aucune certification 60 FPS n'est déclarée**.

## Limites de l'auto-contrôle

- Les 50 tests sont des tests Node unitaires ; ils ne simulent ni un vrai compte Firebase, ni un serveur Firestore, ni le parcours OAuth Google Drive.
- Le serveur local confirme le service HTTP des ressources ; ce n'est pas une validation interactive du DOM dans Safari, Chrome ou Firefox.
- Aucun test visuel graphique de bout en bout n'est déclaré réussi dans cet environnement.
- Les services MyMemory, Open-Meteo, Google Fonts et les bibliothèques CDN dépendent d'Internet et de fournisseurs externes.
- Les codecs et API matérielles, le presse-papiers, les iframes et les permissions dépendent du navigateur et du système.
- Un test manuel sur l'URL GitHub Pages et un véritable compte Google reste obligatoire avant de considérer la publication en production comme entièrement validée.
