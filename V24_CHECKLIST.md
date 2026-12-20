# Jacopo OS Portal V24 — rapport d’auto-contrôle

**Version :** 24.0.0  
**Base :** `jacopo-os-portal-v23-current.zip` (V23 publiée)  
**Cible :** site statique GitHub Pages, sans service serveur obligatoire.

## Contrôles automatisés exécutés

| Contrôle | Résultat | Détail |
|---|---:|---|
| Tests Node historiques et V24 | RÉUSSI | `node --test tests/*.test.mjs` : 180 tests, 180 réussis, 0 échec. |
| Syntaxe JavaScript | RÉUSSI | `node --check` sur les 31 fichiers `.js` et `.mjs` du projet. |
| Graphe des imports ES modules | RÉUSSI | 16 fichiers de modules parcourus ; chaque import relatif résout vers un fichier existant. |
| Références locales de `index.html` | RÉUSSI | Les références locales `src`/`href` analysées pointent vers des fichiers présents. |
| Pré-cache PWA | RÉUSSI | 83 entrées déclarées dans `SHELL`, toutes associées à des fichiers présents. |
| Manifeste PWA | RÉUSSI | `manifest.webmanifest` se parse comme JSON valide. |
| Serveur HTTP statique local | RÉUSSI | Réponses HTTP 200 vérifiées pour `index.html`, `privacy.html`, `service-worker.js`, les deux nouveaux assets V24, `app.js` et les deux fichiers de configuration. |
| Fichiers protégés | RÉUSSI | SHA-256 inchangés pour `firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules` et `privacy.html`, comparés à l’archive source. |
| Ressources versionnées | RÉUSSI | Ressources actives et shell PWA alignés sur `v=24.0` et `jacopo-os-v24-shell`. |
| Chaîne d’amorçage | RÉUSSI AU NIVEAU STATIQUE | Le module V24 est séparé du module principal ; il est entouré d’un garde-fou et ne remplace pas le noyau de démarrage. Les imports et chemins statiques sont présents. |

## Vérifications de conservation

- Aucune modification du contenu des fichiers `firebase-config.js` ou `google-drive-config.js`.
- Règles Firestore/Storage et `privacy.html` conservées byte à byte.
- Aucune modification des fonds d’écran, crédits, icônes historiques, PWA existante, modules historiques, registre d’applications, Shop, Pack ou widgets.
- Aucun scope OAuth ajouté : Google Drive reste limité à `https://www.googleapis.com/auth/drive.file`.
- Les chemins Firestore existants restent limités à `users/{uid}` et aux sous-collections de l’utilisateur connecté.
- `privacy.html` est conservé octet pour octet ; ses références CSS héritées sont laissées telles quelles. Le Service Worker V24 utilise `ignoreSearch` pour retrouver les ressources de même chemin dans le cache versionné.
- Aucun service payant, compte Blaze, paiement, CDN ou paquet externe supplémentaire n’a été introduit.
- Le Dock est maintenu au bas de l’écran par le code de finition V24 ; aucune commande de déplacement n’est ajoutée.
- Les trois nouveaux fichiers V24 ne contiennent pas de séquence source littérale `\\n` susceptible d’être affichée comme texte.

## Fonctions V24 vérifiées dans le code et les tests

- Centre de commandes lié à la fenêtre active, recherche tolérante aux accents, navigation clavier et commandes exécutant les contrôles réellement présents.
- Raccourcis Mac/Windows ; les raccourcis ne déclenchent une action d’application que si le bouton correspondant existe. La propagation de `⌘/Ctrl K` est arrêtée pour éviter l’ouverture simultanée de l’ancienne recherche globale.
- Exports Markdown/TXT et copie locale des Notes.
- Diaporama Photos avec précédent/suivant, lecture/pause, compteur et fermeture par Échap.
- Guides de capacités et limites intégrés aux 21 applications ; synonymes (Excel, PowerPoint, etc.) exploités dans la recherche des commandes.
- Nouveaux contrôles et panneaux V24 à fond opaque en clair/sombre ; effet translucide limité au voile d’arrière-plan ; focus visible, réduction des animations et fallback `forced-colors`.

## Contrôle visuel non réalisé

**Le test interactif Chromium n’a pas pu être mené à bien dans l’environnement de construction.** Le binaire Chromium présent s’est bloqué au démarrage en mode headless, y compris avec une page HTML minimale, avant le rendu de l’application. Le contrôle visuel des fenêtres, l’enchaînement réel des clics, les dialogues OAuth et les interactions tactiles ne sont donc pas déclarés réussis. Les contrôles HTTP et syntaxiques ne remplacent pas un test de navigateur.

## Tests prioritaires après publication

1. Ouvrir le site dans une fenêtre privée, vérifier l’écran de démarrage, la connexion Google et l’absence d’erreur dans la console.
2. Tester deux comptes Google distincts : vérifier que les préférences, notes et documents Firestore restent séparés sous `users/{uid}`.
3. Connecter Drive pour chaque compte, confirmer le compte sélectionné et vérifier création, import, lecture et export de fichiers dans le Drive personnel avec `drive.file` uniquement.
4. Ouvrir les 21 applications, installer/désinstaller via le Shop, lancer le Pack et tester les widgets ; vérifier l’ouverture, la fermeture, le redimensionnement et le Dock toujours en bas.
5. Dans chaque application, vérifier les actions proposées par la palette. Tester `⌘/Ctrl K`, `⌘/Ctrl S`, `⇧⌘/Ctrl E`, annuler/rétablir et présentation seulement lorsque disponibles.
6. Dans Notes, exporter un `.md`, un `.txt` et copier le texte. Dans Photos, lancer un diaporama, naviguer au clavier et le fermer par Échap.
7. Ouvrir Tableur, Présentation, Texte et PDF ; créer un petit fichier, enregistrer, exporter et rouvrir le fichier exporté dans un logiciel compatible.
8. Vérifier thèmes clair/sombre, contraste, zoom, petite largeur mobile, clavier seul et préférence de réduction des animations.
9. Installer la PWA, recharger après publication V24, puis vérifier un démarrage hors ligne et une mise à jour de cache depuis V23.
10. Vérifier les règles et le comportement de la corbeille avant toute opération de suppression ; aucune fonction de nettoyage système réel n’est annoncée.

## Limites fonctionnelles conservées

Jacopo OS Portal reste une application web statique : ce n’est ni macOS, ni une suite Office complète. Les moteurs XLSX/PPTX/DOCX/PDF ne couvrent pas toutes les fonctionnalités des logiciels de référence. Les codecs vidéo, les bibliothèques chargées à la demande, le navigateur intégré et les services externes restent soumis au navigateur, à l’appareil, au réseau et à leurs propres conditions. La traduction et la météo peuvent transmettre des requêtes à des services externes. Le diaporama ne montre que les photos déjà présentes et chargées dans la session. Le portefeuille est informatif et n’effectue aucun paiement. Les parcours cloud multi-utilisateur doivent être validés en production avec les projets Firebase et Google réels.
