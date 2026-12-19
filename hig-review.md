# Audit Golden Gate — Jacopo OS Portal V11

**Version auditée :** V11.0, construite à partir de la V10 fournie.  
**Référence :** principes de conception macOS 27 Golden Gate : matières translucides réservées aux couches de navigation/commande, surfaces de travail lisibles, rayons cohérents, sidebars affleurantes, barres d'outils unifiées, contrôles accessibles, états de focus, contraste et préférences de réduction des effets.

Cet audit évalue les comportements réellement implémentables dans une page web. Il ne prétend pas disposer des frameworks, droits système, processus ou API natifs de macOS.

## Écarts et corrections par surface

| Surface | Écart ou risque relevé dans V10 | Correction / état en V11 | Limite restante |
|---|---|---|---|
| Connexion | La carte bleu nuit héritait par endroits de couleurs de texte du thème clair ; l'heure/titre devenaient trop sombres. | Palette de connexion dédiée, texte clair forcé, contraste de date/heure/titre/message/liens, carte opaque et focus distinct. | La fenêtre de connexion reste un écran HTML et ne remplace pas l'écran de connexion de macOS. |
| Verrouillage | Le bureau et l'écran de verrouillage ne partageaient pas toujours les mêmes règles de contraste explicites. | Palette claire indépendante du thème du bureau, champ blanc, libellés lisibles et focus marqué ; parcours de mot de passe V8/V9 préservé. | Verrouillage visuel local ; pas une authentification serveur ou un chiffrement des données déjà chargées. |
| Bureau | Certains composants pouvaient hériter d'encre globale peu contrastée. | Tokens de lisibilité, focus visible, couleurs de panneau adaptées aux deux apparences, règles de mouvement réduit. | Le bureau demeure une surface web, non un espace de travail WindowServer. |
| Barre de menus | Le contraste pouvait dépendre du fond d'écran ou d'une variable de thème. | Couleur du texte et des SVG pilotée par une palette de barre dédiée ; fond plus opaque, états hover/expanded/focus renforcés. | Menus du portail uniquement, sans accès à la barre de menus système. |
| Dock | Les styles communs pouvaient donner des états trop dépendants de la palette de contenu. | Dock maintenu en bas, couleurs de commandes adaptées, focus clavier visible ; magnification et dépôt V9 conservés. | Pas de lancement de binaires locaux ni de miniatures système natives. |
| Fenêtres | Quelques contenus et contrôles avaient des styles locaux hétérogènes. | Rayon commun hérité V10, contenu opaque, titre de fenêtre adapté à la palette, focus et états de commande homogènes. | Dimensions et gestion de fenêtres soumises à la page web. |
| Finder | La hiérarchie latérale et les contrôles pouvaient manquer de cohérence entre thèmes. | Contenu opaque, outils/sidebars adaptés, contraste global et focus ; onglets, favoris, récents, tags, recherche, Quick Look, renommage, corbeille et dépôt conservés. | Accès aux fichiers du portail/Drive autorisés, pas au disque complet comme Finder natif. |
| Spotlight | Le panneau utilisait une partie de la palette commune. | Palette de contenu et champs de recherche plus contrastés ; navigation et calcul/conversions/actions existants conservés. | Index limité aux applications, fichiers et données accessibles à Jacopo OS. |
| Launchpad | Les icônes et les commandes dépendaient des anciennes classes. | Fond de commandes et états focus/hover homogènes ; icônes SVG locales conservées. | Catalogue des applications connues par le portail. |
| Mission Control | L'overlay pouvait perdre en contraste sur certains fonds. | Styles système et états d'interaction homogénéisés ; réduction des animations appliquée. | Ne contrôle pas les Spaces macOS. |
| Centre de contrôle | Surfaces de commande parfois trop translucides en mode réduction de transparence. | Couleurs de panneau et focus renforcés ; règle de transparence réduite rend le panneau opaque. | Réglages du portail seulement, sans contrôler le matériel. |
| Notifications | Les cartes pouvaient rester très sombres alors que le bureau était en thème clair. | Couleur de texte et fond adaptés à l'apparence claire/sombre ; réduction de transparence. | Notifications générées dans la page, pas de notifications système garanties page fermée. |
| Widgets | Contenu de widgets héritant de palettes variables. | Panneaux et texte clarifiés dans les deux thèmes ; tailles, positions et synchronisation V10 conservées. | Données météo/batterie/photos limitées aux API et sources disponibles. |
| Réglages | Certains panneaux restaient plus proches des anciens styles du bureau. | Couleurs, contrôles, tailles de texte, contraste renforcé et réduction des effets harmonisés. | Les paramètres matériels non exposés par le navigateur ne peuvent pas être pilotés. |
| Shop | Les cartes et états pouvaient être visuellement différents des autres panneaux. | Palette de surfaces et contrôles unifiée ; version du Pack et des applications créatives portée à 11.0.0. | Shop synchronise l'état d'installation/version, pas des exécutables séparés. |
| Pack — Tableur | Fonctionnalités Excel-like encore limitées ; pas de recherche feuille, validation ni format conditionnel. | Recherche, navigation des résultats, gel première colonne, condition simple (`>=`, `<=`, contient), validation nombre/date/liste. Fonctions V10 conservées. | Recherche sur la grille actuellement rendue ; règles V11 de condition/validation temporaires ; formules limitées, sans VBA/pivot/Power Query. |
| Pack — Présentation | Pas de transitions distinctes en lecture et les notes restaient attachées à l'éditeur. | Transition par diapositive (aucune/fondu/glissement/zoom) dans le diaporama web ; panneau Notes activable ; projet Jacopo conserve la transition. | Le volet Notes reste sur le même écran ; animations non exportées en transitions PPTX ; import PPTX tiers non disponible. |
| Pack — Texte | L'édition manquait de quelques éléments usuels de mise en page. | Styles H1/H2/corps, liste, tableau simple, image locale limitée à 8 Mo, marqueur de saut de page. Fonctions V10 et DOCX conservées. | Pagination Word exacte, suivi des modifications et compatibilité intégrale DOCX absents. |
| Pack — PDF | Navigation, recherche et annotations présentes mais pas de miniatures ni de fusion rapide. | Miniatures cliquables en chargement différé, recherche et fusion locale multi-PDF via pdf-lib. | Miniatures limitées aux 250 premières pages ; pas d'OCR, édition structurelle ou formulaires avancés. |
| Studio Photo | Pas de séparation d'éléments en calques. | Calques raster, visibilité/opacité, réglages d'image, rotation, miroir, outils de dessin/texte, historique et exports. | Sauvegarde/exports aplatis ; pas de PSD/RAW/masques avancés. |
| Jacopo Dessin | Toile unique. | Plusieurs calques raster indépendants, visibilité/opacité, historique par calque, pinceau/gomme/formes/texte et export. | PNG aplati ; pas de calques vectoriels ni de format de projet multi-calque réouvrable. |
| Jacopo Vidéo | Sous-titres limités au champ texte et aux titres superposés. | Export SRT additionnel, raccourcis lecture/suppression, timeline visuelle/audio/texte et fonctions V10 préservées. | SRT généré à partir d'un seul texte sur cinq secondes ; pas de piste sous-titres synchronisée multipoint, pas de mixage audio séparé. |
| Traducteur | La source distante et la limite de confidentialité nécessitaient un rappel clair. | Contraste et états des commandes harmonisés ; fonctionnement MyMemory et historique conservés. | Le texte est envoyé à MyMemory ; pas de traduction locale hors réseau ni de détection automatique garantie. |
| Navigateur | Les restrictions iframe demeuraient inévitables et les états de page étaient à expliciter. | Palette de navigation, champs et boutons harmonisés ; moteur de recherche, URL, onglets, historique, favoris et ouverture externe conservés. | Les politiques CSP/X-Frame-Options ne sont pas contournées ; ce n'est pas Chrome. |
| Notes | Contrôles et états pas parfaitement homogènes. | Contenu opaque, focus et boutons communs ; export TXT et impression V10 préservés. | Pas de collaboration temps réel ou base de données native Apple Notes. |
| Photos | Galerie et commandes moins uniformes que les éditeurs. | Styles de galerie, contenu et vignettes harmonisés. | La photothèque reste celle des données importées/Drive connues du portail. |
| Musique | Contrôles de lecture isolés des autres apps. | Barre de lecture, contrôles et états cohérents. | Pas de service de streaming ou catalogue intégré. |
| Calendrier | Besoin de cohérence avec les formats d'export. | Contenu et boutons harmonisés ; export ICS V10 préservé. | Pas de synchronisation native avec Calendrier Apple ni notifications si l'onglet est fermé. |
| Rappels | État visuel des tâches inconstant en clair/sombre. | Contraste, focus et export CSV V10 préservés. | Pas de notifications système garanties en arrière-plan. |
| Horloge | Présentation et touches de commande héritées. | États de contrôle et contrastes homogénéisés. | Minuteurs/alarmes web actifs selon la durée de vie de l'onglet. |
| Météo | L'état d'API et de localisation reste externe. | Panneaux, texte et commandes contrastés. | Réseau, géolocalisation et fournisseur externe nécessaires. |
| Calculatrice | Les fonctions scientifiques manquaient. | `tan`, `ln`, `log`, carré, inverse, exponentielle, `10ˣ`, factorielle, `abs` et constante `e`. | `tan` prend les degrés ; pas de calcul symbolique ni d'historique formel avancé. |
| Portefeuille | Interface et export hérités des versions précédentes. | Contraste et contrôles harmonisés ; export CSV non sensible conservé. | Ne gère pas les paiements, CVV, PIN ou numéros bancaires complets. |
| Corbeille | Présentation parfois différente de Finder/Dock. | Contrastes, focus et surfaces communs ; suppression/restauration V10 conservées. | Suppression permanente distante soumise aux permissions Drive et aux actions existantes. |

## Contraste par apparence

- **Connexion :** palette dédiée bleu nuit, texte explicitement clair ; ne dépend plus des tokens d'encre du thème clair.
- **Verrouillage :** champs de saisie blancs, texte clair, focus blanc.
- **Bureau et barre de menus :** texte système clair ou foncé explicite selon `data-appearance`/`dark-ui`.
- **Dock :** couleur de contrôle séparée du contenu applicatif.
- **Widgets et notifications :** surface opaque claire ou sombre avec texte associé ; transparence réduite possible.
- **Applications :** contenu opaque par défaut ; outils et navigation héritent de la palette de panneau.

## Fluidité et accessibilité

La V11 ajoute des transitions de diapositives en `transform`/`opacity`, garde les moteurs d'animation V10 et évite de réinitialiser la toile Photo à chaque mouvement de pointeur. Le PDF utilise un rendu différé des miniatures visibles. Les classes V11 réagissent aux préférences réduction de mouvement, réduction de transparence, contraste renforcé et taille du texte.

Les 60 FPS ne sont pas certifiés : ils doivent être mesurés sur appareil et navigateur cible. Les animations héritées de V10, certaines opérations Canvas et les rendus PDF peuvent dépasser le budget d'une image selon le matériel et la taille des documents.

## Données, compatibilité et sécurité

- Les schémas de persistance V10 sont conservés ; les nouvelles règles de tableur et objets de calque sont locaux à l'éditeur jusqu'à export aplati.
- Les quatre fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules`, `storage.rules` sont préservés octet par octet.
- Le verrouillage Jacopo reste un verrou d'interface local, pas une authentification serveur.
- Les appels MyMemory, Open-Meteo, Firebase, Google Drive et les CDN restent soumis à réseau, permissions, quotas et disponibilité.
- Service Worker : `jacopo-os-v11-shell`, ressources statiques versionnées `v=11.0`.

## Limites de certification

Les contrôles statiques et les tests isolés ne vérifient pas un compte Firebase/Google réel, les règles déployées, la synchronisation Drive, les politiques OAuth, les codecs multimédia ou l'expérience graphique sur l'appareil de Gabriel. Une validation visuelle et cloud sur le domaine HTTPS publié reste obligatoire.
