# Jacopo OS Portal V32 — checklist d’auto-contrôle

## Périmètre de livraison

- Base examinée : `jacopo-os-portal-v31-current.zip` fourni pour cette demande.
- Version livrée : `32.0.0`.
- Cache PWA : `jacopo-os-v32-shell`.
- Paramètre de version des ressources actives : `v=32.0`.
- Total final : **153 fichiers**.
- Comparaison directe avec la V31 : **5 fichiers ajoutés, 23 fichiers modifiés, 125 fichiers inchangés, 0 fichier supprimé**.

## Nouveautés vérifiées

Le moteur du Tableur ajoute les fonctions logiques `SI.CONDITIONS` / `IFS`, `SI.MULTIPLE` / `SWITCH`, `CHOISIR` / `CHOOSE`, `SI.NON.DISP` / `IFNA` et `OU.EXCLUSIF` / `XOR`, et améliore `SI` / `IF` avec une évaluation paresseuse des branches. Le Guide formules reprend les fonctions historiques et ajoute les cinq fonctions nouvelles ainsi que la description actualisée de `SI`.

Les branches non sélectionnées de `SI`, `SI.CONDITIONS`, `SI.MULTIPLE`, `CHOISIR` et le secours de `SI.NON.DISP` ne sont pas évaluées. Les erreurs et références circulaires des branches effectivement choisies restent propagées. Le convertisseur XLSX traduit les noms français en noms Excel correspondants tout en préservant les chaînes littérales entre guillemets. L’intégration est raccordée au calcul des cellules, au guide, à l’enregistrement/export XLSX et à la sauvegarde automatique existants.

## Inventaire des changements

**Fichiers ajoutés (5)** :

```text
V32_CHECKLIST.md
V32_FILE_MANIFEST.txt
assets/v32-golden-gate.css
assets/v32-workspace.js
tests/v32-workspace.test.mjs
```

**Fichiers modifiés (23)** :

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
hig-review.md
index.html
manifest.webmanifest
privacy.html
service-worker.js
```

Les 125 autres fichiers d’origine sont inchangés. Aucun chemin V31 n’a été supprimé. Les modules workspace indiqués ont leurs imports locaux versionnés alignés sur `v=32.0`.

## Résultats effectivement obtenus après extraction

| Contrôle | Résultat |
|---|---:|
| Tests historiques V13–V31 | 434 réussis |
| Tests spécifiques V32 | 35 réussis |
| **Total tests Node** | **469 réussis, 0 échec, 0 ignoré** |
| Fichiers JS/MJS soumis à `node --check` | 47 / 47 |
| Feuilles CSS analysées avec tinycss2 | 25 / 25 sans erreur de parsing |
| Ressources déclarées dans le shell Service Worker | 93 / 93 uniques et présentes |
| Requêtes HTTP locales pour les ressources du shell | 93 réponses HTTP 200 / 93 |
| Identifiants dans `index.html` | 58, aucun doublon |
| Références locales `href`/`src` dans `index.html` | 35 contrôlées, aucune cible manquante |
| Références locales `href`/`src` dans `privacy.html` | 6 contrôlées, aucune cible manquante |
| Imports ES relatifs analysés dans le projet (production et tests) | 118 vérifiés, aucune cible manquante ; les imports du graphe actif utilisent `v=32.0` |
| Déclarations de fonctions nommées (analyse statique) | 680 inspectées, aucun doublon détecté dans un même fichier |
| Empreintes du manifeste final | 152 SHA-256 vérifiées (manifeste exclu) |
| Archive ZIP | 153 entrées, aucune erreur CRC |

Contrôles supplémentaires des nouveaux fichiers V32 : aucune séquence littérale backslash-`n` dans le module JS, la feuille CSS ou le fichier de tests ; aucune utilisation de `eval()` ou `new Function()` dans le nouveau moteur. Le manifeste PWA est un JSON valide.

## Fichiers sensibles et continuité

Comparaison octet par octet avec la V31 source :

- `firebase-config.js` : identique.
- `google-drive-config.js` : identique.
- `firestore.rules` : identique.
- `storage.rules` : identique.
- `privacy.html` : conservé, mais mis à jour pour décrire le Service Worker et les fonctions V32.

Les 148 chemins de fichiers V31 sont tous conservés ; `privacy.html` est l’un des fichiers modifiés. Aucun fichier n’a été supprimé. Les fonds d’écran et crédits, le Shop, les applications installées, le Pack, les widgets, le mot de passe local et la PWA restent inclus. Le Dock demeure fixé en bas. Aucun paiement, plan Blaze, nouvelle permission OAuth ou scope Drive élargi n’est ajouté ; le scope reste `drive.file`.

## Limites fonctionnelles V32

- Sous-ensemble de fonctions logiques, pas un moteur Excel complet.
- `SI.CONDITIONS` exige des paires test/résultat et renvoie `#N/A` si aucun test ne correspond.
- `SI.MULTIPLE` effectue des correspondances exactes ; les textes sont comparés sans distinction de casse, mais les types nombre et texte restent distincts.
- `CHOISIR` attend un index numérique tronqué vers zéro et accepte les positions de 1 à n.
- Les tests logiques acceptent les booléens, les nombres finis et les chaînes explicites `VRAI`/`FAUX` ; les autres textes renvoient `#VALUE!`.
- `OU.EXCLUSIF` accepte des arguments scalaires, pas des matrices.
- `SI.NON.DISP` remplace `#N/A`, mais laisse les autres erreurs visibles.
- Plages bornées à 250 000 cellules, profondeur des formules à 64 niveaux, 255 arguments maximum.
- Macros, matrices dynamiques, noms de plage, références inter-feuilles ou externes et grammaire Excel complète non prises en charge.

## Tests prioritaires après publication

1. Ouvrir puis recalculer un classeur XLSX contenant les nouvelles fonctions dans Excel et LibreOffice ; vérifier aussi les fichiers XLSX exportés par enregistrement, export manuel et autosauvegarde.
2. Tester les fonctions dans un vrai navigateur, y compris les branches non sélectionnées avec erreurs/références cycliques.
3. Vérifier la connexion Google OAuth, l’isolation Firestore entre deux comptes distincts et les sauvegardes Drive avec le scope `drive.file`.
4. Publier sur GitHub Pages et vérifier le renouvellement du Service Worker `jacopo-os-v32-shell`, le chargement hors ligne du shell statique et les ressources versionnées `v=32.0`.
5. Inspecter le rendu en Safari, Chrome et Firefox, en clair/sombre, clavier seul, contraste forcé et réduction des animations.

## Ce qui n’a pas été certifié

Les 93 réponses HTTP 200 ont été vérifiées sur un serveur statique local, pas sur le GitHub Pages publié. Aucun parcours OAuth/Firebase/Firestore/Drive avec comptes de production n’a été exécuté. Aucune certification visuelle complète ou mesure de 60 FPS n’est revendiquée. Les tests Node et contrôles statiques ne remplacent pas ces essais réels.
