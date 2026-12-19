# Revue HIG — Jacopo OS Portal V8

Cette revue décrit l'interface web de Jacopo OS V8. Elle distingue les fonctions présentes dans le code des validations qui nécessitent un navigateur réel. Les dimensions et les comportements sont des choix de conception inspirés des conventions macOS, pas des spécifications Apple.

## Bureau et barre de menus

- La barre supérieure conserve menus, Spotlight, Centre de contrôle, Notifications, date, heure, synchronisation et compte ; les couleurs sont explicitement définies pour les thèmes clair et sombre.
- Les SVG sont utilisés pour les icônes de statut, avec dimensions et états hover/focus.
- Le contraste renforcé ajoute des contours plus visibles. La mise en page compacte masque les éléments secondaires à petit écran, mais conserve les principaux contrôles et l'heure.
- La batterie n'est pas représentée comme un état matériel du navigateur.

## Dock

- Position normalisée au bas de l'écran pour tous les comptes ; les anciennes valeurs de position persistées sont ignorées et toute écriture de préférence de position est supprimée.
- Taille, magnification, masquer automatiquement et applications épinglées restent indépendants de la position.
- Magnification pilotée avec `requestAnimationFrame` et une fonction cosinus selon la distance du pointeur ; reset à la sortie du Dock.
- Les applications installées par compte apparaissent dans le Dock/Launchpad et disparaissent lors de la désinstallation.

## Fenêtres et commandes

- Feux tricolores avec symboles `×`, `−` et `+` au survol ou à la navigation clavier ; libellés accessibles.
- Fenêtres inactives désaturées/grisées ; titres, boutons et zone de recherche gardent leur hiérarchie.
- Les animations héritées de Genie et de session sont gardées ; elles sont désactivées sous `prefers-reduced-motion` ou préférence utilisateur.
- Les bureaux virtuels et le tuilage restent des fonctions internes à l'interface web, pas des espaces de travail du système hôte.

## Matériau Liquid Glass

- Surface de base : backdrop blur, saturation, luminosité, bord, reflets spéculaires, ombre interne/externe et opacité modulée.
- Sous un Chromium compatible, une SDF de rectangle arrondi est calculée dans un canvas : zone centrale neutre et déplacement principalement près des bords, avec chute en puissance. La carte alimente `feDisplacementMap`, appelée par `backdrop-filter: url(#lens)`.
- La réfraction est limitée au Dock, à la barre de menus, aux menus, popovers, panneau de contrôle et Spotlight.
- Les navigateurs ne prenant pas en charge les filtres backdrop SVG utilisent un repli CSS en verre dépoli ; la réduction de transparence retire les filtres de fond.
- La dispersion chromatique est décorative et discrète ; elle n'est pas un compositing optique physique du système.

**Validation navigateur obligatoire :** la prise en charge des filtres SVG sur `backdrop-filter` n'est pas interopérable entre moteurs. Vérifier sur la version précise de Chromium et contrôler le rendu de repli sur Safari/Firefox. L'analyse de code ne permet pas de mesurer les artefacts ou le coût GPU.

## Réglages système

Catégories, dans leur ordre d'affichage :
1. Compte
2. Apparence
3. Bureau et Dock
4. Fond d'écran
5. Économiseur d'écran
6. Notifications
7. Sons
8. Concentration
9. Accessibilité
10. Clavier et raccourcis
11. Langue et région
12. Date et heure
13. Confidentialité et sécurité
14. Stockage
15. Sauvegarde et export
16. Mises à jour
17. À propos
18. **Jacopo OS**

Il n'y a pas de catégorie Batterie. La position du Dock n'est pas configurable. Les commandes de réglage matériel absentes des API web ne sont pas présentées comme si elles agissaient sur l'ordinateur. La sélection « English (partiel) » ne traduit pas l'interface française.

## Finder

- Sidebar structurée et translucide, barre de chemin et commandes principales plus repérables.
- Onglets, favoris, récents, recherche, tags, renommage par lot, glisser-déposer, corbeille, associations Pack et Quick Look conservés.
- Le Finder reste un gestionnaire de l'espace de fichiers du portail/Drive autorisé, pas un accès libre au système de fichiers de l'ordinateur.

## Applications créatives

- Studio Photo et Jacopo Dessin reposent sur Canvas 2D et n'envoient rien au cloud avant une sauvegarde explicite.
- Jacopo Vidéo utilise les codecs locaux exposés par le navigateur ; l'export ne mélange pas la piste audio dans cette V8. Le contrôle visuel doit couvrir les formats supportés par le navigateur ciblé.
- Traducteur transmet le texte au service MyMemory après validation de l'utilisateur et présente les indisponibilités sans produire de résultat fictif.
- Le Pack existant reste séparé et sa composition n'est pas étendue par les nouveautés du Shop.

## Contrôles de fabrication

Les résultats des contrôles syntaxiques, HTML, CSS, imports, manifeste, Service Worker, invariants Dock/Shop/Pack et intégrité ZIP sont consignés dans `assets/checklist.md` après fabrication. Les tests OAuth, Firestore multi-comptes, Google Drive, MyMemory, médias, animations GPU, accessibilité et PWA doivent être exécutés sur un navigateur réel et le site déployé avant certification de production.
