# Audit Golden Gate — Jacopo OS Portal V10

**Base comparée :** archive V9 fournie, code du portail V10, recommandations Apple Human Interface Guidelines macOS et documentation Apple Liquid Glass / WWDC26. Cet audit distingue les améliorations concrètes de la simple ressemblance graphique. Jacopo reste un site web statique et ne prétend pas disposer des API d'une application AppKit native.

## Principes de référence appliqués

- **Hiérarchie des matériaux :** Liquid Glass pour les contrôles et la navigation qui flottent au-dessus du contenu ; arrière-plans de travail opaques et lisibles.
- **Fenêtres cohérentes :** même rayon de fenêtre dans le portail, barre de titre claire, feux 12 px, boutons inactifs gris et symboles centrés au survol/focus.
- **Barres d'outils unifiées :** groupes logiques, séparateurs, commandes rapprochées du contenu qu'elles affectent ; les commandes principales doivent être aussi accessibles par menu/clavier.
- **Sidebars à fleur :** bord à bord, couleurs sémantiques et sélection explicite.
- **Typographie et densité :** base système 13 px environ, contrôles et zones de travail denses sans faire disparaître les informations.
- **États et accessibilité :** hover, pressed, selected, disabled, focus-visible, labels sur commandes icon-only et réduction du mouvement/transparence.
- **Fluidité :** animations principalement par transform/opacity, boucles Dock pilotées par `requestAnimationFrame`, flous limités aux surfaces de contrôle.

## Audit surface par surface

| Surface | Écart V9 observé | Correction V10 | Limite restante |
|---|---|---|---|
| Écran de connexion | La carte d'accès héritait du traitement `.glass` général. | Carte de connexion désormais opaque et à contraste stable ; focus et identité préservés. | OAuth Google est un parcours web, non un écran de connexion macOS. |
| Verrouillage | Parcours et contrôles issus de V9 ; pas de refonte d'authentification serveur. | Conserve le correctif V9 : vérificateur PBKDF2 salé, soumission unique, compatibilité V8 et récupération Google même UID. | Verrouillage visuel client ; il ne remplace pas l'écran de verrouillage de l'ordinateur. |
| Bureau | Pictogrammes de secours encore visibles si certaines vues étaient reconstruites après le premier passage d'icônes. | Rafraîchissement des SVG après rendu d'application ; hiérarchie générale et fonds locaux conservés. | Pas de bureau système, d'exposé Finder ni d'API native. |
| Barre de menus | Contraste plus fiable depuis V8/V9, mais commandes peu contextuelles. | Texte/icônes adaptatifs clair/sombre, état du menu actif, commandes liées à l'application au premier plan, raccourcis et ouverture depuis le bouton d'origine. | Menus applicatifs fournis par le portail, non menus système. |
| Dock | Magnification/dépôts déjà présents, mais intégration visuelle pas uniformément actualisée. | Position basse imposée, actualisation des logos SVG, magnification rAF et actions contextuelles conservées. | Aucun lancement d'applications installées sur l'ordinateur ; FPS dépend du matériel. |
| Fenêtres | Système de fenêtre déjà évolué mais différence entre applications. | Rayon unique V10, feux 12 px gris inactifs, ×/−/+ centrés, focus, déplacement, 8 poignées, géométrie mémorisée et tuilage préservés. | Fenêtres confinées à la page web. |
| Finder | Fonctions présentes mais présentation et hiérarchie hétérogènes. | Sidebar affleurante, barre d'outils unifiée, contenu opaque, logo cohérent ; onglets, chemin, recherche, favoris, récents, étiquettes, tri, Quick Look, renommage, corbeille et dépôts conservés. | Accès limité aux fichiers du portail/Drive autorisés et aux fichiers choisis. |
| Spotlight | Certains résultats utilisaient les pictogrammes génériques. | Icônes de résultats remplacées par les SVG Jacopo ; commandes globales et navigation clavier conservées. | Pas d'index de l'ensemble du système de fichiers de l'ordinateur. |
| Launchpad | Les applications ajoutées dynamiquement pouvaient garder des icônes différentes. | Rafraîchissement des SVG après rendu, labels homogènes et ouverture directe des applications installées. | Catalogue Jacopo uniquement. |
| Mission Control | Vues miniatures web, pas de bureaux système. | Couche d'overlay cohérente, états de fenêtre/focus réutilisés. | Espaces virtuels internes uniquement, aucune intégration au Mission Control macOS. |
| Centre de contrôle | Surfaces de réglage issues de versions antérieures. | Verre réservé au panneau de commande, lisibilité renforcée et fond/son/synchronisation disponibles. | Ne modifie pas les réglages matériels ou système du Mac. |
| Notifications et widgets | Panneau et widgets fonctionnels, style moins uniforme. | Panneaux vitrées, contenu des widgets lisible, contrôles harmonisés ; tailles/positions synchronisées via les préférences existantes. | Météo, batterie, photos, stockage et services distants dépendent des API/permissions disponibles. |
| Réglages | Déjà bien structurés en V8/V9, mais surface héritée. | Sidebar et contrôles intégrés à la même grille, accent/focus/contraste, menus d'application et réglages navigateur/accessibilité. | Les capacités que le navigateur n'expose pas sont indiquées comme limitations. |
| Shop | Cartes d'apps avec mélange de logos générés et d'icônes de remplacement. | Icônes SVG de catalogue rafraîchies après rendu, Pack version 10.0 et style de cartes cohérent. | Les apps sont servies par le déploiement statique ; l'installation synchronise l'état utilisateur, pas un binaire distinct. |
| Pack — Jacopo Tableur | V9 héritait de la grille simple mono-feuille avec fonctions réduites. | Classeur multi-feuilles, import XLSX/XLS/XLSM/CSV/TSV, formule, références A1, ajout ligne/colonne, collage TSV, tri/filtre, undo/redo, formats numériques, graphiques et exports XLSX/CSV/impression. | Sous-ensemble de formules ; macro/VBA, pivot et compatibilité Excel intégrale absents. Grille visuelle limitée à 100×26. Remplissages/couleurs et gras ne sont pas exportés. |
| Pack — Jacopo Présentation | V9 exportait surtout un PPTX, sans projet Jacopo réouvrable. | Rail/canevas/inspecteur, thèmes, layouts, notes, images, réordonnancement, duplication/suppression, `.jdeck.json` réouvrable, PPTX et PDF/impression, diaporama clavier/plein écran. | Import/édition de PPTX tiers et animations d'objets avancées non disponibles. |
| Pack — Jacopo Texte | Bonne base DOCX, commandes d'édition limitées. | Barre d'outils unifiée, recherche/remplacement, sommaire, mesure mots/temps de lecture, HTML/Markdown/TXT ; flux DOCX préexistant conservé. | Pas de révision collaborative ni de suivi de modifications façon suite bureautique complète. |
| Pack — Jacopo PDF | Lecture/navigation et annotations présentes, outils de vue réduits. | Barre d'outils cohérente, impression de la page rendue, plein écran et information sur annotations/export. | L'impression ajoutée ne couvre que la page active ; pas d'OCR/édition structurelle. |
| Studio Photo | Outils déjà présents, aspect de surface non aligné avec le Pack. | Import, recadrage, rotation, filtres, formes/texte, annuler/refaire et export hérités, contrôles/outils unifiés. | Pas de RAW, masques avancés, calques non destructifs ou gestion colorimétrique professionnelle. |
| Jacopo Dessin | Toile Canvas simple. | Pinceau/gomme, formes, texte, couleur, épaisseur, historique et export PNG ; surface harmonisée. | Une seule toile ; calques vectoriels et gestion de pages absents. |
| Jacopo Vidéo | Timeline navigateur, pas un éditeur vidéo natif avancé. | Import multi-média, pistes visuelle/audio/texte, division, déplacement, aperçu, vitesse, volume, filtres et export selon MediaRecorder ; présentation harmonisée. | Pas de mixage de la piste audio indépendante, encodeur natif, export MP4 garanti ni timeline professionnelle multipiste avancée. |
| Traducteur | Service distant avec limite de taille. | Panneaux et contrôles harmonisés ; MyMemory, copie, voix disponible et historique conservés. | Pas de détection automatique garantie ; texte envoyé au fournisseur. |
| Navigateur | Une iframe n'ouvrait pas tous les sites et les liens pouvaient être limités. | Barre unifiée, moteur de recherche configuré, onglets/historique/favoris/navigation et ouverture externe sur refus iframe. | Ce n'est pas Chromium/Chrome complet ; impossible de contourner CSP/X-Frame-Options ou les restrictions de cookies. |
| Notes | Éditeur fonctionnel mais fonctions d'export limitées. | Barre harmonisée, export TXT, impression, sauvegarde existante. | Pas de collaboration ni de base de données hors ligne complète. |
| Photos | Galerie et import déjà présents ; navigation moins cohérente. | Sidebar de photothèque, toolbar/commandes harmonisées, pictogramme local. | Pas de retouche avancée dans Photos ; Studio Photo est l'éditeur dédié. |
| Musique | Lecteur présent mais toolbar et styles disparates. | Toolbar harmonisée, commandes de lecture et playlist existantes conservées. | Pas de streaming, de DRM ou de catalogue musical externe. |
| Calendrier | Gestion événementielle existante sans export calendrier universel. | Contrôles harmonisés et export ICS réel ajouté à la toolbar. | Pas de synchronisation native Apple/Google Calendar ni d'alarmes système onglet fermé. |
| Rappels | CRUD de rappels existant, export absent. | Toolbar harmonisée et export CSV réel ajouté. | Pas de service de notifications arrière-plan garanti. |
| Horloge | Outils locaux dispersés. | Styles système et commandes existantes homogénéisés (horloge mondiale, minuteur, chronomètre). | Minuteur/alarmes ne fonctionnent que tant que le contexte du navigateur reste actif. |
| Météo | Données dépendantes du réseau et de localisation. | Présentation et contrôles harmonisés ; service et garde-fous de permission conservés. | Disponibilité Open-Meteo et localisation dépendantes du navigateur. |
| Calculatrice | Fonctions simples dans une vue isolée. | Alignement visuel, focus et contrôles communs ; calcul local conservé. | Pas de CAS ni de moteur graphique scientifique avancé. |
| Portefeuille | Gestion locale de cartes/passes ; export non disponible. | Vue et contrôles harmonisés ; export CSV limité aux champs non sensibles (pas de numéro complet/CVV/PIN). | Aucun paiement ou stockage de données de carte bancaire. |
| Corbeille | Actions de suppression/restauration existantes. | Style et contrôles communs, intégration Finder/Dock conservée. | Les opérations définitives dépendent des autorisations Drive et de l'état réel du fichier. |

## Images et logos — provenance

- Les 24 fichiers SVG d'applications présents dans l'archive V9 sont conservés ; l'icône manquante du Pack est recréée en SVG original pour V10. Le rafraîchissement d'icônes est exécuté après le démarrage et le rendu des applications pour cibler aussi Shop/Launchpad/Spotlight/fenêtres.
- Les fichiers images issus d'anciennes générations d'images dans la conversation ne sont pas présents comme pièces jointes binaires identifiables dans les fichiers source disponibles. Ils n'ont donc pas été « importés » à l'identique.
- Cinq fonds d'écran JPEG et leurs miniatures existaient déjà comme vrais fichiers locaux dans V9 ; ils sont conservés dans V10, ainsi que `assets/wallpapers/CREDITS.md`.
- Aucun logo Apple, Microsoft, Excel, PowerPoint ou CapCut n'est utilisé comme icône d'application.

## Contrôles techniques

- Les tests statiques et la comparaison octet par octet des configurations/règles sont consignés dans `assets/checklist.md`.
- Les tests visuels, OAuth, Firestore et Drive doivent encore être exécutés sur le domaine GitHub Pages et les navigateurs cibles.
- L'objectif 60 FPS n'est pas revendiqué comme mesure ; il doit être mesuré dans le panneau Performance avec le matériel de Gabriel.

## Références Apple consultées

- [macOS 27 Golden Gate — présentation officielle](https://www.apple.com/os/macos/)
- [Apple Human Interface Guidelines — Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Apple Human Interface Guidelines — Designing for macOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos/)
- [Apple Human Interface Guidelines — Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- [WWDC26 — Platforms State of the Union](https://developer.apple.com/videos/play/wwdc2026/102/)

Ces références servent à comparer les principes d'interface et les comportements, et non à prétendre que le portail dispose des frameworks ou API natifs d'Apple.
