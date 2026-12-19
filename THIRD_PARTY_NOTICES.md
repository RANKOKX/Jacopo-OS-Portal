# Notices des bibliothèques et services tiers — Jacopo OS Portal V9

Les bibliothèques de documents et de capture sont chargées à la demande depuis jsDelivr. Le SDK Firebase JavaScript est importé depuis gstatic.com pour l'authentification et Firestore. Ces dépendances ne sont pas intégrées dans l'archive et ne sont pas nécessaires au rendu initial du shell. Studio Photo, Jacopo Dessin et Jacopo Vidéo utilisent les API natives du navigateur (Canvas, MediaRecorder, URL, Web Crypto) et n’ajoutent pas de bibliothèque tierce. La V9 ajoute une vue navigateur intégrée, une sélection de moteurs de recherche et des widgets sans embarquer de moteur de rendu Web supplémentaire.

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
| Google Fonts (DM Sans, Manrope) | Chargement CSS distant | Polices sous SIL Open Font License | https://fonts.google.com/ |

## Résumé des obligations

- **Apache-2.0** : conserver les notices de copyright/licence applicables et joindre le texte de licence lors d'une redistribution des copies du logiciel.
- **BSD-2-Clause** : conserver l'avis de copyright, les conditions et l'avertissement dans les redistributions source ou binaire.
- **MIT** : conserver l'avis de copyright et le texte de licence dans les copies ou parties substantielles.
- **SIL Open Font License** : respecter la licence de la police si les fichiers de polices sont redistribués. Ici, les polices sont demandées au service Google Fonts ; elles ne sont pas incluses dans l'archive.
- **MyMemory** : le texte soumis est envoyé au service distant. Ses limites de requêtes, sa disponibilité et ses conditions peuvent évoluer ; voir la politique du fournisseur avant un usage sensible ou intensif.

Ces bibliothèques ne sont pas copiées dans cette archive ; elles sont importées dynamiquement à l'exécution. Les notices sont fournies pour transparence et attribution. Vérifier les conditions exactes de chaque version au moment d'une redistribution ou d'une modification du mode d'intégration.

## Services utilisés par les nouvelles fonctions V9

- **Open-Meteo** : API météo publique interrogée après l'action explicite de l'utilisateur et autorisation de géolocalisation. Les coordonnées sont transmises au service pour récupérer les conditions actuelles. Voir https://open-meteo.com/en/terms.
- **Google, DuckDuckGo, Bing et Ecosia** : le moteur choisi reçoit les recherches saisies dans le Navigateur. Les pages Web sont affichées dans une iframe si elles le permettent ; sinon l'ouverture se fait dans le navigateur système.
- **Firebase Authentication** : la récupération du verrou peut invoquer une réauthentification Google via le SDK Firebase existant ; aucune nouvelle bibliothèque n'est ajoutée.

Les icônes SVG Jacopo OS dans `assets/icons/apps/` sont des créations originales dérivées des dessins vectoriels déjà intégrés au projet V8. Elles ne contiennent pas de marque tierce.
