# Jacopo OS Portal V21 — checklist d'auto-contrôle

Version contrôlée : **21.0.0**. Base : archive V20 fournie dans la conversation. Cette checklist distingue les tests automatisés locaux des validations de production qui nécessitent les comptes et navigateurs du propriétaire.

## Contrôles automatisés effectués

- [x] Tous les fichiers JavaScript et MJS passent `node --check`.
- [x] Suite complète `node --test tests/*.test.mjs` : **136 tests réussis, 0 échec** (dont 18 tests V21).
- [x] Parse CSS des feuilles du projet ; aucune erreur de syntaxe signalée par tinycss2.
- [x] Analyse HTML de la page principale et de la politique de confidentialité ; identifiants dupliqués recherchés.
- [x] Références locales `href` / `src` analysées ; imports JavaScript locaux vérifiés.
- [x] Serveur HTTP local : les 71 ressources déclarées dans le shell Service Worker répondent toutes en HTTP 200.
- [x] Manifestes JSON / PWA analysés.
- [x] Ressources du Service Worker comparées aux fichiers présents ; doublons recherchés.
- [x] Absence de références de cache actives `v=20.0` dans les points d'entrée et le graphe actif V21.
- [x] Absence de chaîne littérale `\\n` dans les nouveaux scripts, styles et tests V21.
- [x] Absence de `eval()` et de `new Function()` dans le nouveau moteur V21.
- [x] Comparaison octet par octet des fichiers sensibles avec la V20 d'origine : `firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules`.
- [x] Comparaison de l'arborescence V20/V21 : fichiers ajoutés, modifiés, inchangés et supprimés.
- [x] Archive ZIP finale ré-extraite, tests et syntaxe JavaScript rejoués depuis l'extraction, CRC et SHA-256 vérifiés.

## Cas couverts par les tests du moteur V21

- [x] VPM / PMT, VA / PV, VC / FV et NPM / NPER, y compris taux nul et type de paiement.
- [x] TAUX / RATE par résolution numérique et vérification de cas sans solution.
- [x] VAN / NPV avec flux scalaires, références de cellules et plages.
- [x] TRI / IRR avec plage contiguë, estimation, flux positifs et négatifs.
- [x] Plages rectangulaires, références absolues, cellules calculées et formules imbriquées.
- [x] Limites de plage et de nombre de flux, références invalides et cycles.
- [x] Transmission des formules historiques V13–V20 au moteur précédent.
- [x] Conversion des noms français V21 vers les équivalents Excel anglais, sans réécriture du texte littéral entre guillemets.
- [x] Guide de formules : catalogue historique conservé et sept fonctions Finance ajoutées.

## Limites et validation manuelle après publication

- [ ] Ouvrir puis recalculer des fichiers XLSX de test dans Microsoft Excel et LibreOffice Calc ; comparer les résultats financiers et les signes comptables.
- [ ] Vérifier les exports XLSX depuis chacun des chemins UI d'enregistrement/export du Tableur, ainsi que l'ouverture depuis Google Drive.
- [ ] Tester le guide de formules à la souris, au clavier et avec un lecteur d'écran dans Safari, Chrome et Firefox.
- [ ] Vérifier le contraste visuel réel en clair, sombre et `forced-colors` sur les appareils cibles.
- [ ] Le lancement graphique Chromium headless a été tenté dans l’environnement de build mais n’a pas rendu de DOM avant le délai imposé ; aucune validation visuelle de bout en bout n’est donc revendiquée.
- [ ] Tester l'authentification Google, l'isolation Firestore entre deux comptes de test et les règles réelles du projet Firebase.
- [ ] Tester OAuth Google Drive avec le scope `drive.file`, création, lecture, remplacement et suppression de fichiers autorisés.
- [ ] Confirmer l'installation/activation du nouveau Service Worker sur le domaine GitHub Pages et le démarrage hors ligne du seul shell statique.
- [ ] Vérifier sur appareils cibles le redimensionnement, l'accessibilité et les performances réelles. Aucun objectif 60 FPS n'est certifié par les tests Node.

## Portée de la version

La V21 ajoute sept fonctions financières au moteur du Tableur et les branche au guide et aux exports XLSX. Les 21 applications historiques sont conservées ; les autres moteurs applicatifs ne sont pas réécrits dans cette version. Les taux sont par période. VAN suit la convention Excel où le premier flux fourni est actualisé à la fin de la première période ; l'investissement à la date zéro est ajouté séparément. TAUX et TRI sont des résolutions numériques bornées ; plusieurs racines peuvent exister et l'estimation influence le résultat retenu.

Aucune clé, configuration Firebase/Drive, règle de sécurité, permission OAuth, dépendance, police, CDN, API externe ou service payant supplémentaire n'est ajouté par V21.
