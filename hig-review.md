# Audit Golden Gate — Jacopo OS Portal V16

**Base comparée :** archive V15 fournie (`jacopo-os-portal-v15-current.zip`).  
**Version livrée :** V16.0.0.  
**Direction visuelle demandée :** macOS 27 Golden Gate / Liquid Glass. Cet audit compare des principes d'interface et de lisibilité ; il ne prétend pas reproduire le code, les composants ou les API Apple.

## Synthèse de la V16

La V16 est une évolution incrémentale de la V15, pas une réécriture complète de toutes les applications. Elle approfondit le Tableur (fonctions et remplissage de formules), ajoute un historique de documents récents commun à Launchpad et Spotlight, actualise le cache PWA et harmonise certains états d'accessibilité. Les systèmes Firebase, Drive, fichiers, sécurité et applications historiques restent fondés sur la base V15.

| Surface | V16 / état livré | Limite honnête |
|---|---|---|
| Authentification et données | Firebase Auth Google et séparation Firestore `users/{uid}` conservées ; les récents sont stockés comme métadonnées de préférences du compte. | OAuth, règles distantes et isolation réelle entre deux comptes doivent être vérifiés sur le projet Firebase de production. |
| Google Drive | Scope `drive.file` et stockage Drive personnel conservés ; aucune nouvelle permission. | Le fonctionnement dépend de l'OAuth configuré et des consentements Drive du compte. |
| Bureau | Ajout de l'état `data-jacopo-version=16.0` et couche V16 chargée après les styles antérieurs. | Le bureau reste une page web ; les fenêtres ne sont pas des fenêtres natives du système. |
| Dock | Position basse historique préservée ; aucun contrôle de position ajouté. | Pas un Dock macOS natif et aucune garantie de comportement identique sur tous les viewports. |
| Launchpad | Panneau « Récemment ouverts », filtre par recherche, ouverture d'un élément et suppression de l'historique sans supprimer les fichiers. | 12 références maximum, 8 visibles dans le panneau ; une entrée n'est affichée que si l'élément existe encore dans l'espace courant. |
| Spotlight | Les résultats de recherche existants sont conservés et les noms de documents correspondants peuvent être ajoutés. | Recherche sur les noms des éléments connus, pas indexation du contenu complet ni du système de fichiers de l'ordinateur. |
| Tableur | Nouvelles fonctions de date/statistiques/types, traduction Excel de leurs noms, remplissage vers le bas/droite avec références relatives/absolues, collage tabulé multi-cellules. | Sous-ensemble de formules Jacopo ; le remplissage gère références A1, pas toute la grammaire des références Excel. |
| Présentation | Moteur existant et projets Jacopo/PPTX/PDF conservés ; version de catalogue 16.0.0. | Pas de nouvel éditeur PPTX natif ; transitions restent web et import PPTX tiers totalement éditable non pris en charge. |
| Texte / PDF | Pack et applications V15 conservés, bibliothèques externes chargées via leurs parcours existants. | Les capacités dépendent des bibliothèques et du navigateur ; pas de parité complète Word/Acrobat. |
| Studio Photo / Dessin / Vidéo | Fonctionnalités V15 conservées et descriptions de catalogue actualisées. | Photo raster ; dessin non équivalent à un logiciel vectoriel complet ; export vidéo dépend des codecs du navigateur ; SRT séparé. |
| Finder / Navigateur | Fonctions existantes préservées ; Launchpad/Spotlight offrent l'accès complémentaire aux documents récents. | Finder n'est pas un accès libre au système de fichiers ; les iframes peuvent être bloquées par les sites. |
| Notes / Photos / Musique / Calendrier / Rappels | Fonctions de V15 conservées ; documents et notes ouvrables via les parcours existants. | Les médias eux-mêmes ne sont pas incorporés à l'historique récent ; les exports ne garantissent pas la synchronisation avec les apps natives. |
| Météo / Horloge / Calculatrice / Portefeuille | Applications existantes et leurs intégrations conservées. | Météo dépend d'Open-Meteo/réseau ; aucune fonction de paiement ; API matérielles variables. |
| Shop / Réglages | Catalogue et état d'installation par utilisateur conservés ; métadonnées visibles passées en 16.0.0. | Le Shop ne distribue pas de binaires natifs ; les réglages restent ceux du portail web. |
| Styles et accessibilité | Focus visible, contours renforcés, forced-colors, prise en compte de `prefers-reduced-motion` et du réglage utilisateur ; modes clair/sombre du panneau récent. | Le contraste complet doit être validé visuellement sur les fenêtres et contenus de chaque application, pas seulement par parsing CSS. |
| PWA | Cache shell `jacopo-os-v16-shell`, ressources locales `v=16.0`, module V16 et CSS V16 dans le shell. | Le cache n'inclut ni les sessions, ni les fichiers cloud, ni les services/API externes, et aucune synchronisation cloud hors ligne n'est promise. |

## Détails d'implémentation

### Tableur

- Le parseur de formules partagé reçoit des alias français et des fonctions : `TODAY/AUJOURDHUI`, `NOW/MAINTENANT`, `DATE`, `YEAR/ANNEE`, `MONTH/MOIS`, `DAY/JOUR`, `WEEKDAY/JOURSEM`, `VALUE/VALEUR`, `ISTEXT/ESTTEXTE`, `ISLOGICAL/ESTLOGIQUE`, `ISERROR/ESTERREUR`, `LOG`, `LN`, `EXP`, `SUMSQ/SOMME.CARRES`, `RANK/RANG.EQ/RANG` et `SWITCH/SI.MULTIPLE`.
- Les dates utilisent un numéro de série compatible avec l'origine Excel 1899-12-30 ; `JOURSEM` prend en charge les types 1, 2 et 3.
- L'algorithme de remplissage respecte les ancres de ligne et de colonne (`$`) et les chaînes constantes entre guillemets. Les références hors des limites V16 deviennent `#REF!`.
- La grille expose `getActiveSelection`, `fillRange` et `pasteMatrix` au raccordement V16. Le collage est borné à 200 000 cellules et à la zone 10 000 lignes × 200 colonnes.
- Les nouveaux comportements sont testés dans `tests/v16-workspace.test.mjs`. Les tests portent sur les helpers et le parseur, mais ne simulent pas la totalité des interactions graphiques dans un navigateur.

### Documents récents

- La normalisation rejette les ID vides, noms invalides, dates non numériques, types inconnus et applications mal formées ; elle dédoublonne par ID et limite l'historique à 12.
- L'écriture ajoute uniquement l'ID, le nom, l'application, le type et l'horodatage. Le contenu d'un fichier n'est pas dupliqué dans `v16RecentDocuments`.
- Le panneau Launchpad montre au maximum huit éléments encore présents dans `state.items`. Le bouton d'effacement remet la liste à vide sans invoquer la suppression d'un fichier.

### Apparence Golden Gate

La V16 conserve la séparation demandée entre chrome d'interface et surface de travail : les contrôles peuvent utiliser un matériau translucide, mais les zones contenant documents, tableaux, diapositives, images ou édition demeurent opaques. Le nouveau CSS privilégie le focus visible et des états distincts en clair/sombre. Il ajoute des règles pour contraste forcé et mouvements réduits sans modifier les fonds/crédits historiques.

## Vérification du démarrage et de la maintenance

- L'initialisation V16 est ajoutée comme enveloppe de l'initialiseur historique ; elle appelle d'abord l'initialiseur V15, puis normalise les récents et réapplique la version visuelle.
- `applyPrefs` est également enveloppé pour que les modifications de thème/réglages ne rétablissent pas le marqueur V15.
- Le Service Worker conserve une stratégie résiliente : chaque ressource du shell est ajoutée individuellement avec gestion d'erreur, et `skipWaiting` est exécuté après le parcours.
- Les fonctions historiques V13/V14/V15 et leurs formats sont conservés. Les nouveaux calculs sont sans `eval`/`new Function`.

## Auto-contrôle de livraison

Les résultats effectivement obtenus sont consignés dans `assets/checklist.md`. Les contrôles à distinguer : syntaxe JavaScript, tests unitaires, parsing CSS/HTML/JSON, vérification des ressources et importations locales, serveur HTTP local, test d'intégrité ZIP et comparaison SHA-256 des fichiers de configuration/règles. Ces vérifications statiques ne certifient pas un parcours graphique réel.

## Limites de comparaison et tests restant sur l'appareil cible

- Pas d'accès aux API natives AppKit, au système de fenêtres, aux processus, aux périphériques ou aux fichiers système.
- Pas de test OAuth/Firestore/Drive en production ; aucun compte utilisateur n'est connecté pour cette livraison.
- Pas de test visuel graphique automatisé de bout en bout déclaré réussi ; contraste et mise en page doivent être inspectés sur un écran réel.
- Les performances 60 FPS ne sont pas garanties.
- Il faut encore tester deux comptes Google distincts, l'import/export d'un grand classeur, un gros PDF, une vidéo avec codecs, l'usage clavier, les thèmes clair/sombre, le contraste forcé et le Service Worker en HTTPS.

## Références de conception et formats

- Apple Human Interface Guidelines — Materials: https://developer.apple.com/design/human-interface-guidelines/materials
- Apple Human Interface Guidelines — Designing for macOS: https://developer.apple.com/design/human-interface-guidelines/designing-for-macos/
- Apple Human Interface Guidelines — Toolbars: https://developer.apple.com/design/human-interface-guidelines/toolbars/
- Apple Developer — Adopting Liquid Glass: https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass
- SheetJS — Sheet visibility: https://docs.sheetjs.com/docs/csf/features/visibility/
- Library of Congress — SubRip: https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml
