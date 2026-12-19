# Notices des bibliothèques et services tiers — Jacopo OS Portal V14

Aucune nouvelle bibliothèque externe n'a été ajoutée en V14. Les fonctions V13/V14 sont implémentées avec du JavaScript original, les API natives du navigateur et les dépendances déjà déclarées dans la V12. Le nouvel évaluateur de formules est un module original de Jacopo OS ; il n'utilise ni `eval`, ni `Function`, ni moteur de calcul tiers.

| Projet / service | Version utilisée | Licence / conditions | Source |
|---|---:|---|---|
| SheetJS Community Edition | 0.18.5 | Apache License 2.0 | https://docs.sheetjs.com/docs/miscellany/license/ |
| Mammoth.js | 1.8.0 | BSD-2-Clause | https://github.com/mwilliamson/mammoth.js |
| docx | 8.5.0 | MIT | https://github.com/dolanmiu/docx |
| PptxGenJS | 3.12.0 | MIT | https://github.com/gitbrent/PptxGenJS |
| PDF.js | 4.10.38 | Apache License 2.0 | https://github.com/mozilla/pdf.js |
| pdf-lib | 1.17.1 | MIT | https://github.com/Hopding/pdf-lib |
| html2canvas | 1.4.1 | MIT | https://github.com/niklasvh/html2canvas |
| Firebase JavaScript SDK | 10.14.1 | Apache License 2.0 | https://github.com/firebase/firebase-js-sdk |
| MyMemory Translation API | Service HTTP distant, non embarqué | Conditions et quotas du fournisseur | https://mymemory.translated.net/doc/spec.php |
| Open-Meteo | API HTTP distante | Conditions du fournisseur | https://open-meteo.com/en/terms |
| Google Fonts (DM Sans, Manrope) | Chargement CSS distant | Polices sous SIL Open Font License | https://fonts.google.com/ |

## Changements V14
- `assets/v13-workspace.js` et `assets/v14-workspace.js` sont du code original Jacopo OS, sans dépendance.
- Les tests `tests/v13-workspace.test.mjs` utilisent le module de test natif Node.js.
- La persistance XLSX et les conversions continuent d'utiliser SheetJS CE 0.18.5.
- Les transitions et la normalisation des présentations utilisent les API natives et le JSON Jacopo.
- Les métadonnées par feuille et le parseur CSV V14 n’ajoutent aucune dépendance tierce ; les tests utilisent `node:test`.
- Le gestionnaire SRT utilise les helpers V12 existants et la normalisation V13.
- Les exports Markdown sont générés avec DOMParser et les API de téléchargement natives.

## Résumé des obligations
- **Apache-2.0** : conserver les notices de copyright/licence applicables et joindre le texte de licence lors d'une redistribution des copies du logiciel.
- **BSD-2-Clause** : conserver l'avis de copyright, les conditions et l'avertissement dans les redistributions source ou binaire.
- **MIT** : conserver l'avis de copyright et le texte de licence dans les copies ou parties substantielles.
- **SIL Open Font License** : respecter la licence de la police si les fichiers de polices sont redistribués. Les polices sont chargées depuis Google Fonts ; elles ne sont pas incluses dans cette archive.
- **MyMemory** : le texte soumis est envoyé au service distant. Ses limites, disponibilités et conditions peuvent évoluer ; voir la politique du fournisseur avant un usage sensible ou intensif.
- **Open-Meteo** : les requêtes météo sont transmises au service distant ; les conditions d'utilisation du fournisseur s'appliquent.

Les bibliothèques tierces ne sont pas copiées dans cette archive ; elles sont importées dynamiquement à l'exécution. Vérifier les conditions exactes de chaque version au moment d'une redistribution ou d'une modification du mode d'intégration.

## Services externes
- **Firebase Authentication / Firestore** : connexion Google et stockage isolé par compte sous `users/{uid}`.
- **Google Drive API** : scope `drive.file`, accès aux fichiers créés ou ouverts avec l'application et au dossier « Jacopo OS Portal ».
- **Google, DuckDuckGo, Bing et Ecosia** : moteurs de recherche du Navigateur ; les pages sont intégrées seulement si elles l'autorisent.
- **MyMemory** : reçoit le texte de traduction explicitement soumis par l'utilisateur.
- **Open-Meteo** : reçoit les paramètres météo ; après consentement, le portail peut transmettre les coordonnées géographiques au service.

Les SVG d'applications, logos Jacopo et fonds d'écran sont les ressources originales ou les ressources déjà créditées de V12 ; aucune marque Apple, Microsoft, Excel, PowerPoint ou CapCut n'est embarquée.
