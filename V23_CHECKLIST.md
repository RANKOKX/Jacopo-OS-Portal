# Auto-contrôle — Jacopo OS Portal V23

**Version contrôlée :** 23.0.0  
**Base de comparaison :** `jacopo-os-portal-v22-current.zip` fournie pour cette livraison  
**Date :** 20 décembre 2026

## Résultat global

| Contrôle | Résultat observé | Statut |
|---|---:|---|
| Tests Node de toutes les suites V13 à V23 | 163 réussis, 0 échec | PASS |
| Syntaxe des fichiers JavaScript et MJS | 29 fichiers contrôlés par Node | PASS |
| Analyse syntaxique des feuilles CSS | 16 feuilles, 0 erreur remontée par `tinycss2` | PASS |
| Analyse HTML de `index.html` | 58 identifiants, aucun doublon | PASS |
| Références locales `href` / `src` de `index.html` | 26 vérifiées, aucune cible manquante | PASS |
| Imports de modules relatifs | 43 vérifiés, aucune cible manquante | PASS |
| `manifest.webmanifest` | JSON valide, 3 icônes référencées | PASS |
| Précache du Service Worker | 75 entrées, 75 ressources présentes | PASS |
| Version du Service Worker | `jacopo-os-v23-shell` | PASS |
| Paramètres de cache de l'entrée principale | références actives en `v=23.0`, aucune référence `v=22.0` dans les ressources `index.html` | PASS |
| Déclarations de fonctions V23 | 13 déclarations, aucun nom déclaré deux fois | PASS |
| Scopes OAuth Google Drive trouvés dans le JavaScript | uniquement `https://www.googleapis.com/auth/drive.file` | PASS |

## Tests automatisés

Commande réellement exécutée depuis la racine du portail :

```bash
node --test tests/*.test.mjs
```

Résultat : **163 tests réussis, 0 échec, 0 test ignoré**. Le total inclut les régressions couvertes par les suites V13 à V22 et les 12 tests V23 qui vérifient notamment :

- la version explicite de la couche V23 ;
- la validation des adresses A1 et des plages, avec limites ;
- les CSV/TSV, séparateurs, guillemets, guillemets doublés, BOM, CRLF et retours multilignes cités ;
- le rejet des guillemets malformés ;
- les statistiques sur constantes numériques et le traitement séparé des formules ;
- l'export CSV et la protection des cellules interprétables comme formules.

## Contrôle de syntaxe JavaScript

Les 29 fichiers `.js` et `.mjs` ont été contrôlés individuellement avec Node :

```bash
# Fichiers .js chargés comme modules ES
node --input-type=module --check < fichier.js

# Fichiers .mjs
node --check fichier.mjs
```

Aucune erreur de syntaxe remontée.

Aucun des 29 fichiers `.js` et `.mjs` ne contient de séquence de texte littérale `\n`. Les échappements newline historiques ont été remplacés par leurs équivalents Unicode `\u000A` ; les deux cas où la sortie doit contenir les caractères antislash + `n` ont été conservés par construction explicite, sans séquence `\n` dans le code source. Les tests de non-régression ont été relancés après cette normalisation.

## Contrôles de structure et de ressources

- `index.html` : 58 attributs `id`, aucun doublon ; 26 références locales `src`/`href`, toutes résolues dans l'arborescence.
- Modules : 43 imports relatifs relevés dans les JavaScript/MJS ; toutes les cibles existent.
- CSS : 16 feuilles analysées ; aucune erreur de syntaxe détectée par `tinycss2`.
- PWA : `manifest.webmanifest` analysé comme JSON valide ; les trois icônes déclarées sont présentes dans l'archive.
- Service Worker : 75 chemins déclarés dans la liste de précache, tous présents dans le projet ; nouvelle version de cache `jacopo-os-v23-shell`.
- Les références d'actifs d'`index.html` et les imports d'application contrôlés portent la version `v=23.0`.

## Préservation exacte de la V22

Comparaison octet pour octet avec les fichiers présents dans l'archive V22 d'origine :

| Fichier protégé | Résultat |
|---|---|
| `firebase-config.js` | Identique |
| `google-drive-config.js` | Identique |
| `firestore.rules` | Identique |
| `storage.rules` | Identique |
| `privacy.html` | Identique |
| `THIRD_PARTY_NOTICES.md` | Identique |
| `assets/wallpapers/CREDITS.md` | Identique |

Aucun fichier de la V22 n'a été supprimé. Après ajout du présent rapport et du manifeste de fichiers, l'archive contient **108 fichiers** : 94 inchangés, 9 fichiers hérités modifiés et 5 nouveaux fichiers.

Les deux fichiers de configuration sont inclus dans le ZIP afin de fournir une archive complète. Au déploiement, conserver les versions personnalisées déjà présentes dans le dépôt, sans les écraser.

## Liste des changements

### Fichiers hérités modifiés

```text
README.md
app.js
assets/v12-document-formats.js
assets/v14-workspace.js
assets/v22-workspace.js
index.html
manifest.webmanifest
service-worker.js
tests/v14-workspace.test.mjs
```

### Fichiers ajoutés

```text
V23_CHECKLIST.md
V23_FILE_MANIFEST.txt
assets/v23-golden-gate.css
assets/v23-workspace.js
tests/v23-workspace.test.mjs
```

Le fichier `V23_FILE_MANIFEST.txt` contient la taille en octets et le SHA-256 de chaque fichier de l'archive, sauf le manifeste lui-même.

## Vérifications manuelles encore nécessaires

Les contrôles ci-dessus sont des tests automatisés Node et des vérifications statiques de fichiers. Ils ne constituent pas une validation complète en navigateur connecté. À effectuer après publication sur GitHub Pages :

1. Connexion Google OAuth, déconnexion/reconnexion et test de deux utilisateurs distincts ; vérifier que les documents Firestore et les fichiers Drive restent séparés.
2. Vérifier les règles déployées dans Firebase Console, le domaine autorisé, le consentement OAuth et le fonctionnement Drive avec le scope `drive.file`.
3. Ouvrir un classeur réel : importer un CSV/TSV, analyser une plage, recopier des formules et vérifier les exports XLSX/CSV dans Excel ou LibreOffice.
4. Ouvrir et exporter une présentation PPTX, un DOCX, un PDF et plusieurs images ; comparer les rendus dans des logiciels tiers.
5. Tester l'export vidéo selon les codecs de l'appareil, la permission micro/caméra et le comportement de la timeline. Le CSV V23 n'est qu'un inventaire de clips.
6. Tester le Service Worker et la mise à jour PWA après fermeture des anciens onglets, en ligne puis hors ligne.
7. Vérifier l'affichage en clair/sombre, clavier seul, zoom, contraste, lecteurs d'écran et petit écran sur les navigateurs réellement ciblés.
8. Confirmer que le Dock reste bas après ouverture des Réglages, des fenêtres et des préférences héritées, et que le mot de passe local existant fonctionne toujours.

## Limites de certification

- Une tentative de lancement headless Chromium avec `--dump-dom` a été interrompue au bout du délai maximal de l’environnement ; aucun résultat de rendu ou de démarrage navigateur n’est donc revendiqué. Aucun test Playwright/WebDriver ni test visuel réel dans Safari, Firefox ou mobile n’a été exécuté dans cette livraison.
- Les connexions réelles Google/Firebase, les quotas, les règles distantes et les autorisations OAuth ne peuvent pas être certifiés par des tests locaux hors compte connecté.
- L'analyse statistique des plages V23 ne recalcule pas les formules ; elle distingue les cellules-formules des constantes numériques.
- Les exports PNG et rapports V23 portent sur la page, la toile, le document ou la vue actuellement rendus. Ils ne constituent pas des fonctions avancées d'édition de PDF/PSD/vidéo.
- Les fonctions historiques de chaque application restent limitées par leurs moteurs, les API navigateur, les formats pris en charge et les bibliothèques conservées dans la V22.

**Conclusion :** les tests automatisés, les contrôles syntaxiques et les vérifications statiques listés ici ont été exécutés et sont passés. La validation des parcours utilisateurs réels et des intégrations hébergées reste à effectuer après déploiement.
