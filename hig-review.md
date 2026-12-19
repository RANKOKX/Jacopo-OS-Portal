# Audit Golden Gate — Jacopo OS Portal V12

**Version auditée :** V12.0, construite à partir de l'archive V11 fournie.  
**Référentiel :** macOS 27 Golden Gate et les principes Apple documentés : contraste et réfraction Liquid Glass améliorés, curseur d'intensité du verre, barres d'outils uniformes, sidebars affleurantes, formes de fenêtre cohérentes et performances d'interface plus réactives. V12 reste une page web et ne peut pas reproduire les couches natives de macOS.

## Écarts V11 résolus par V12

| Surface / logiciel | Écart V11 | Correction V12 | Limite restante |
|---|---|---|---|
| Tableur — mise en forme conditionnelle | Les conditions `>=`, `<=`, `contient` ne vivaient que dans la fenêtre ouverte. | État par feuille écrit dans la feuille technique masquée `__JACOPO_META` à chaque export XLSX/enregistrement Drive, puis relu à l'ouverture. | Excel ne transforme pas ces métadonnées en règles natives ; elles ne sont interprétées que par Jacopo. CSV ne peut pas transporter les règles. |
| Tableur — validation | Les règles nombre/date/liste étaient sessionnelles. | Validation indexée par feuille et adresse de cellule, intégrée au même XLSX et restaurée à l'import. | Pas de Data Validation Excel native ; contrôle par l'éditeur Jacopo. |
| Présentation — transitions | Les transitions étaient déjà stockées dans `slides` des projets V1, mais le format ne déclarait pas cette capacité. | Format de projet Jacopo V2 avec `features.slideTransitions`, transitions normalisées par diapositive ; lecture des projets V1 conservée. | Transitions web non exportées comme animations PPTX. |
| Vidéo — sous-titres | Un seul champ texte et un SRT de cinq secondes, non éditable par séquence. | Éditeur multi-entrées : début/fin, texte, sélection, modification, suppression, import SRT, aperçu temporel et export SRT. | SRT séparé, non incrusté dans le fichier vidéo exporté. |
| Vidéo — synchronisation | Pas de projet de sous-titres persistant. | Sous-titres sauvegardés dans `users/{uid}` via `v12VideoCaptionProjects`, par identifiant Drive ou empreinte des fichiers locaux. | Les fichiers média ne sont pas sauvegardés par cette fonction ; un maximum de 12 projets de sous-titres est conservé. |
| Notes | Export limité par les actions existantes. | Ajout d'un export TXT de la note active. | Le TXT ne transporte pas la mise en forme riche. |
| Photos | Pas d'export catalogue. | Export CSV de la liste d'images (nom, taille, MIME). | Le CSV ne contient pas les images. |
| Musique | Pas d'export de liste de lecture. | Export M3U. | Les fichiers audio doivent accompagner le fichier M3U ; les URLs privées Drive ne sont pas exportées comme liens permanents. |
| Navigateur | Les favoris restaient enfermés dans l'application. | Export HTML de favoris limités aux URL HTTP/HTTPS. | Ne transporte ni mots de passe, ni cookies, ni sessions. |
| Shell / PWA | Cache V11 et absence de feuille V12. | Cache `jacopo-os-v12-shell`, références statiques `v=12.0`, nouvelle feuille CSS et manifeste V12. | Les services cloud/CDN exigent le réseau. |

## Audit des surfaces système

| Surface | Harmonisation V12 | Limite restante |
|---|---|---|
| Connexion et verrouillage | Palette dédiée, lisibilité indépendante du thème du bureau, styles V11 conservés. | L'écran de verrouillage reste une protection visuelle locale. |
| Bureau et Dock | Contraste, logos, position basse fixe, interactions V11 conservées. | Le navigateur ne contrôle pas les fenêtres du système hôte. |
| Barre de menus | Contraste clair/sombre et navigation V11 conservés. | La barre est rendue dans la page, pas par le système d'exploitation. |
| Fenêtres | Rayon commun, contrôles et états accessibles hérités des versions précédentes. | Position et redimensionnement soumis à la zone web. |
| Finder | Sidebar et commandes cohérentes, onglets/favoris/récents/Quick Look conservés. | Accès seulement aux fichiers sélectionnés/importés ou synchronisés via Drive. |
| Spotlight et Launchpad | Recherche applicative et navigation clavier V11 conservées. | Pas d'indexation des fichiers privés hors de l'espace Jacopo. |
| Mission Control | Présentation des fenêtres conservée. | Pas de gestion native des Spaces macOS. |
| Centre de contrôle | Commandes de thème, verre, Dock, Drive conservées. | Contrôle du navigateur Jacopo uniquement. |
| Widgets et notifications | Préférences Firestore, tailles/positions et panneaux V11 conservés. | Météo, batterie, audio et notifications dépendent des API/permissions/navigateur. |
| Réglages | Intensité du verre, contraste, mouvement réduit et options V11 conservés. | Certaines options décrivent les limites du navigateur et non des fonctions matérielles. |
| Shop | Versions des applications créatives portées à 12.0.0. | Shop synchronise l'état d'installation et les versions, pas des exécutables séparés. |
| Pack | Tableur/Présentation/Texte/PDF renforcés sans remplacer les formats source. | Compatibilité Office partielle, sans VBA ni import PPTX éditable. |
| Photo/Dessin | Calques raster, historique et exports conservés. | Exports aplatis, pas de PSD/format vectoriel multicouche. |
| Traducteur | MyMemory, historique et synthèse vocale conservés. | Service tiers et envoi de texte sur réseau. |
| Horloge/Calculatrice/Météo | Fonctions scientifiques simples, minuteur et météo V11 conservés. | Alarme en onglet, calculatrice sous-ensemble, météo réseau. |
| Calendrier/Rappels/Portefeuille | Exports ICS/CSV et contrôles précédents conservés. | Pas de synchronisation native Apple ; pas de paiement dans le Portefeuille. |
| Corbeille | Restauration et suppression Drive conservées. | Suppression permanente distante soumise aux permissions Drive. |

## Vérifications d'implémentation

- `node --check` doit être exécuté sur chaque fichier `.js` de l'archive finale, notamment `app.js`.
- Le service Worker doit référencer chaque ressource du shell et utiliser `jacopo-os-v12-shell`.
- Les fichiers `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` doivent rester byte-for-byte identiques à V11.
- Les règles Tableur doivent être stockées dans une feuille masquée avec `Workbook.Sheets[index].Hidden = 1`, selon la documentation SheetJS Community Edition.
- Les projets `.jdeck.json` V1 doivent rester lisibles et leurs transitions V2 conservées lors de sauvegarde/réouverture.
- Les SRT exportés doivent utiliser la structure séquentielle SubRip, horodatage `HH:MM:SS,mmm`, séparateur `-->` et lignes vides entre entrées.

## Performance et accessibilité

Les effets privilégient les surfaces de contrôle plutôt que le contenu de travail. Les contenus Tableur/Présentation/PDF/Photo/Dessin restent opaques. Les rendus des miniatures PDF restent différés et l'éditeur SRT actualise l'overlay en fonction du `timeupdate` de l'élément vidéo. La réduction des animations et de la transparence est respectée par les styles existants et la feuille V12.

**Les 60 FPS ne sont pas certifiés.** Il faut mesurer les images par seconde sur le matériel et le navigateur de publication avec des fichiers représentatifs. Les gros classeurs, PDF de nombreuses pages et créations Canvas peuvent augmenter le temps de rendu.

## Sources de conception et de format

- Apple — macOS 27 Golden Gate : https://www.apple.com/os/macos/
- Apple Developer — WWDC 2026 Keynote : https://developer.apple.com/videos/wwdc2026/101/
- SheetJS — visibilité des feuilles : https://docs.sheetjs.com/docs/csf/features/visibility/
- Library of Congress — format SubRip : https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml
