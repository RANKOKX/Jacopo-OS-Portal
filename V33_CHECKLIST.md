# Jacopo OS Portal V33 — checklist de livraison et d’auto-contrôle

Date de préparation : 20 décembre 2026  
Base inspectée : `jacopo-os-portal-v32-current.zip` (V32)  
Version livrée : `33.0.0` — cache `jacopo-os-v33-shell` — ressources `v=33.0`

## Résultat global

- [x] Archive V32 extraite et comparée à l’arborescence finale.
- [x] Aucun fichier de la base V32 supprimé.
- [x] 6 nouveaux fichiers, 23 fichiers modifiés et 130 fichiers inchangés ; **159 fichiers** au total dans l’arborescence finale (contre 153 en V32).
- [x] `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` comparés octet par octet à la V32 : **identiques**.
- [x] `privacy.html`, le Service Worker, le manifeste PWA, le catalogue, les applications, les fonds/crédits et les composants historiques restent présents.
- [x] Dock toujours verrouillé en bas ; aucun contrôle de repositionnement ajouté.
- [x] Aucun paquet de production, CDN, police, API distante, scope OAuth, permission Drive ou service payant supplémentaire introduit par V33.

## Nouveautés fonctionnelles réellement intégrées

### Tableur

Le moteur de calcul utilisé par l’application principale et les parcours XLSX est maintenant V33. Huit fonctions de date/heure sont ajoutées au moteur et au guide :

| Fonction | Équivalent Excel | Comportement couvert |
|---|---|---|
| `TEMPS` | `TIME` | Construit une fraction de journée depuis les heures, minutes et secondes ; normalise les dépassements positifs sur 24 h. |
| `HEURE` | `HOUR` | Extrait l’heure d’un numéro de série date/heure. |
| `MINUTE` | `MINUTE` | Extrait les minutes. |
| `SECONDE` | `SECOND` | Extrait les secondes. |
| `JOURS` | `DAYS` | Calcule un écart de jours calendaires. |
| `NO.SEMAINE.ISO` | `ISOWEEKNUM` | Calcule la semaine ISO 8601. |
| `DATEVAL` | `DATEVALUE` | Lit les formats ISO `AAAA-MM-JJ` et français `JJ/MM/AAAA` avec validation du calendrier. |
| `TEMPSVAL` | `TIMEVALUE` | Lit `HH:MM`, `HH:MM:SS`, fractions de seconde et suffixes AM/PM. |

Le moteur conserve les fonctions historiques, les références de cellules et l’évaluation imbriquée. La conversion XLSX traduit les alias français sans remplacer les noms de fonctions dans les chaînes littérales. Les limites de plages, profondeur et nombre d’arguments sont bornées et testées.

### Texte et Présentation

- **Texte** : compteur en direct de mots, caractères et estimation indicative du temps de lecture (200 mots/minute), avec `Intl.Segmenter` et solution de repli.
- **Présentation** : `Ctrl/⌘ + Maj + D` duplique la diapositive active ; `Ctrl/⌘ + Entrée` ajoute une diapositive. Les champs d’édition ne capturent pas ces raccourcis.
- **Catalogue / interface** : version V33 indiquée dans les applications et le Pack ; finitions de contraste et surfaces de contenu opaques, effets Liquid Glass limités aux contrôles. Le Dock reste en bas.

Les autres applications conservent leurs fonctions et modules hérités de la V32. Cette livraison n’affirme pas que chaque application a été réécrite en une suite bureautique équivalente à Microsoft Office.

## Liste exacte des fichiers ajoutés

```text
assets/v33-workspace.js
assets/v33-golden-gate.css
tests/v33-workspace.test.mjs
tests/v33-integration.test.mjs
V33_CHECKLIST.md
V33_FILE_MANIFEST.txt
```

## Liste exacte des fichiers modifiés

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
assets/v31-workspace.js
assets/v32-workspace.js
index.html
manifest.webmanifest
privacy.html
service-worker.js
```

## Fichiers préservés sans modification

- `firebase-config.js`
- `google-drive-config.js`
- `firestore.rules`
- `storage.rules`

Ils sont inclus dans l’archive pour fournir un arbre complet, mais leur contenu est identique à la base V32 fournie. Lors de l’intégration à un dépôt déjà configuré, les versions de configuration propres à ce dépôt doivent rester en place.

## Contrôles effectués

| Contrôle | Résultat observé |
|---|---:|
| Suite complète `node --test tests/*.test.mjs` | **486 réussis, 0 échec, 0 ignoré** |
| Tests historiques V32 et antérieurs | 469 réussis |
| Nouveaux tests du moteur V33 | 9 réussis |
| Nouveaux tests d’intégration V33 | 8 réussis |
| Syntaxe `node --check` sur les `.js` et `.mjs` | **50/50 OK** |
| Parsing `tinycss2` | **26 CSS, 0 erreur** |
| `manifest.webmanifest` | JSON valide |
| Références locales `href`/`src` dans `index.html` | 36 examinées, 0 manquante |
| Références locales `href`/`src` dans `privacy.html` | 6 examinées, 0 manquante |
| Identifiants HTML dans `index.html` | 58, aucun doublon |
| Imports ESM relatifs statiquement détectés | 52, 0 chemin manquant |
| Ressources distinctes du shell Service Worker | 95, 0 chemin manquant |
| Requête HTTP locale sur le shell Service Worker | **95/95 HTTP 200** |
| Déclarations de fonctions nommées comptabilisées | 711, aucun doublon au sein d’un fichier |
| Nouveaux fichiers source V33 | aucune séquence littérale `\n` détectée |
| Fichiers sensibles Firebase/Drive/règles | 4/4 identiques à la V32 par SHA-256 |
| Fichiers supprimés de la base | 0 |

Le manifeste `V33_FILE_MANIFEST.txt` contient les empreintes SHA-256 et tailles en octets de tous les autres fichiers présents dans la livraison. Il permet de contrôler l’intégrité après extraction.

## Limites de validation — à ne pas confondre avec des tests réussis

- Le lancement Chromium headless n’a pas terminé dans l’environnement de préparation, y compris sur une page HTML minimale. **Aucun test visuel navigateur, de rendu, d’accessibilité automatisée, de GPU ou de fluidité à 60 FPS n’est revendiqué.**
- Le serveur HTTP local a validé la disponibilité des fichiers du shell, pas le fonctionnement du site public sur GitHub Pages.
- Aucun compte Google réel n’a été utilisé pour certifier OAuth, Firebase Auth multi-utilisateur, les règles Firestore en production ou les écritures dans le Drive personnel.
- Les tests ne certifient pas un recalcul ou une fidélité parfaite dans Microsoft Excel ou LibreOffice. Le moteur Jacopo n’implémente qu’un sous-ensemble des formules Excel ; les macros, toutes les matrices dynamiques, certaines références externes/inter-feuilles et la totalité des formats Office ne sont pas garantis.
- Le PDF repose sur l’impression du navigateur ; l’ouverture DOCX peut perdre les mises en page complexes ; l’import/édition de présentations PPTX tierces n’est pas pris en charge.
- Les services distants déjà présents (authentification, Drive, météo, traduction ou autres ressources réseau) nécessitent une connexion. La PWA ne met pas en cache les jetons ni les fichiers cloud privés.
- La publication GitHub Pages n’a pas été déclenchée depuis cette préparation : le ZIP est prêt à être intégré, mais le site en ligne n’est pas déclaré mis à jour.

## Tests prioritaires après publication

1. Ouvrir le site dans Safari et Chromium/Firefox, vérifier l’écran de démarrage, les thèmes clair/sombre et la console ; s’assurer que le cache `jacopo-os-v33-shell` est activé.
2. Effectuer un vrai parcours avec deux comptes Google distincts : connexion, isolation des données, création puis réouverture d’un fichier dans le Drive personnel de chaque compte.
3. Vérifier les exports XLSX dans Excel et LibreOffice avec des classeurs de test comprenant les huit fonctions date/heure, puis vérifier les résultats recalculés.
4. Tester les raccourcis Présentation, le compteur Texte, le Dock fixe, l’installation PWA et les applications sur ordinateur et mobile.

## Instructions d’intégration

Décompresser les fichiers à la racine du dépôt `RANKOKX/Jacopo-OS-Portal`. Pour un dépôt déjà configuré, conserver les fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` déjà présents dans ce dépôt. Aucun `npm install`, build ou changement Firebase/Google Cloud n’est requis pour les nouveautés V33. Après publication, recharger complètement la page et tester les parcours réels listés ci-dessus.
