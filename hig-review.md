# Revue d'interface — Jacopo OS Portal V9

## Principes visuels

- Hiérarchie stable : barre supérieure, bureau, fenêtres, Dock et panneaux système.
- Icônes d'applications SVG originales, cohérentes entre Dock, Launchpad, Spotlight, Shop et fenêtres.
- Contraste explicite de la barre des menus en thèmes clair et sombre.
- Menus contextuels et déroulants avec origine visuelle associée au déclencheur.
- États hover, focus, pressed et disabled clairement séparés ; symboles des contrôles de fenêtre centrés.
- Material Liquid Glass concentré sur les surfaces d'interaction plutôt que sur chaque zone de contenu.

## Interactions V9

- Une seule soumission de formulaire pour le mot de passe ; contrôle anti-concurrence pendant PBKDF2.
- Récupération Google sur vérificateur corrompu, avec contrôle du même UID.
- Galerie de widgets avec ajout, retrait, tailles et positions persistées.
- Dock fixe en bas, magnification rafraîchie par `requestAnimationFrame`, menus contextuels et routage des éléments déposés.
- Navigateur avec moteur de recherche réglable, onglets, historique, favoris et ouverture externe lorsqu'un site bloque l'intégration.

## Accessibilité et mouvement

- Libellés accessibles sur les contrôles de fenêtre et les actions icon-only.
- Les champs de mot de passe disposent de messages `aria-live`.
- États de focus préservés pour les actions principales.
- Les préférences de réduction du mouvement et de transparence réduisent les effets décoratifs.

## Réserves techniques

- L'interface ne possède pas les privilèges d'un système d'exploitation natif : accès matériel, intégration avec le gestionnaire de fenêtres, profil Chrome, extensions et sessions externes restent limités par le navigateur.
- La vue de navigation ne peut pas forcer les sites à autoriser l'iframe.
- Les widgets batterie, export vidéo, effet de réfraction et géolocalisation dépendent des API/permissions exposées.
- L'objectif 60 FPS doit être mesuré sur l'appareil cible ; aucun chiffre universel n'est garanti.
- Les interactions Firestore/Drive et les parcours OAuth nécessitent un test réel sur le domaine déployé.
