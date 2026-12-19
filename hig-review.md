# Audit Golden Gate — Jacopo OS Portal V15

**Base comparée :** archive V14 jointe (`jacopo-os-portal-v14-current.zip`).  
**Version livrée :** V15.0.  
**Référentiel de conception :** recommandations Apple actuelles pour macOS, matériaux et barres d'outils. Apple décrit Liquid Glass comme une couche fonctionnelle pour les commandes et la navigation, sans l'étendre aux surfaces de contenu ; les matériaux doivent rester lisibles et s'adapter à la réduction de transparence/au contraste. Les recommandations macOS mettent également l'accent sur les fenêtres manipulables, la barre de menus, les raccourcis et les outils accessibles. Voir les liens de référence en fin de document.

## Audit des surfaces V14 → V15

| Surface | Décision V15 / écart traité | Limite honnête |
|---|---|---|
| Connexion et verrouillage | Palettes V11/V12/V14 conservées ; V15 n'altère ni Firebase Auth ni le hash du mot de passe existant. Les styles généraux de contrôles et de focus sont harmonisés. | Le verrou Jacopo reste visuel/local ; OAuth doit être testé sur le domaine de production. |
| Bureau | Couche d'interface V15 et focus clavier harmonisés après initialisation/rendu. | Bureau web dans le viewport ; pas de contrôle du bureau système. |
| Barre de menus | Styles antérieurs conservés ; la palette de commandes fournit un accès aux commandes réelles de la fenêtre active. | Les menus système macOS ne sont pas exposés à un site web. |
| Dock | Position basse imposée à nouveau par le polish V15. | Pas de Dock natif ; interactions et limites restent celles du DOM. |
| Fenêtres | Commandes de fenêtre existantes conservées ; boutons et états de focus reçoivent la finition V15. | Pas d'API native AppKit ; les gestes peuvent différer selon le navigateur. |
| Finder | Fonctions V14 conservées ; finition des barres d'outils et palette contextuelle si la fenêtre possède une barre compatible. | L'inventaire/export ne constitue pas un accès libre au système de fichiers. |
| Spotlight / Launchpad / Mission Control | Systèmes existants conservés ; pas de remplacement de leur moteur. | Les résultats se limitent aux données et applications connues du portail. |
| Centre de contrôle / notifications / widgets | Panneaux V14 conservés ; styles d'interface V15 ajoutés sans modifier le schéma Firestore. | Météo, batterie, audio et notifications dépendent des API et permissions. |
| Réglages | Recherche, préférences et contrôles existants préservés ; focus/états V15 appliqués. | Chaque réglage reste limité aux possibilités du navigateur. |
| Shop | Versions de catalogue mises à 15.0.0 ; fiches et actions d'installation V14 préservées. | Mise à jour du catalogue ne signifie pas livraison d'un binaire natif. |
| Pack / Tableur | Règles conditionnelles multiples par feuille, jusqu'à 8, ajout/retrait, couleurs, calcul de comparaison et sauvegarde par projet/XLSX. Fonctions de calcul étendues dans le moteur partagé. | Métadonnées propres à Jacopo ; le moteur n'est pas Excel complet. |
| Pack / Présentation | Projets `.jdeck.json` V4 ; V1/V2/V3 migrés, notes et transitions conservées à l'enregistrement, à l'export et à la réouverture. | Les transitions restent web ; pas d'animation PPTX native ni import PPTX tiers totalement éditable. |
| Pack / Texte | Finition des contrôles et commandes ; fonctions V14 préservées. | Ce n'est pas un moteur Word complet ni un moteur de pagination natif. |
| Pack / PDF | Finition et intégration de commandes ; fonctions V14 de lecture/recherche/miniatures/fusion locale conservées. | Pas d'OCR ni d'édition professionnelle de contenu PDF. |
| Studio Photo | Outils et surface opaque harmonisés via le CSS commun ; fonctionnalités V14 conservées. | Export raster aplati, pas de pipeline RAW/PSD professionnel. |
| Jacopo Dessin | Finition de la toile et des outils ; fonctions V14 conservées. | Les calques raster n'équivalent pas à un éditeur vectoriel professionnel. |
| Jacopo Vidéo | Sous-titres normalisés par le module V15, limites contrôlées et compatibilité avec le champ Firestore historique maintenue. | Le SRT reste séparé ; pas d'incrustation automatique, export vidéo dépendant des codecs. |
| Traducteur | Contrôles communs préservés. | MyMemory demeure un service tiers auquel le texte soumis est transmis. |
| Navigateur | Barre, boutons et palette de commandes harmonisés ; navigation V14 conservée. | Les sites qui interdisent les iframes doivent s'ouvrir à l'extérieur ; ce n'est pas Chrome. |
| Notes | Outils et états unifiés ; fonctions TXT/Markdown/impression V14 préservées. | Pas de moteur collaboratif natif. |
| Photos / Musique | Surfaces de contrôle harmonisées ; fonctions catalogue/playlist V14 préservées. | Exports d'inventaire/playlists ne copient pas les médias eux-mêmes. |
| Calendrier / Rappels | Commandes communes préservées ; export ICS/CSV V14 maintenu. | Pas de synchronisation système/native ajoutée en V15. |
| Météo / Horloge / Calculatrice | Finition commune ; fonctions V14 conservées. | Météo dépend du réseau ; APIs matérielles et performances dépendent du navigateur. |
| Portefeuille | UI et exports existants préservés. | Aucun paiement ; ne pas saisir de CVV/PIN/numéro bancaire complet. |
| Corbeille | Actions V14 conservées et contrôles harmonisés. | Restauration dépend de l'origine et des permissions du fichier. |
| Shell / PWA | Cache `jacopo-os-v15-shell`, références statiques `v=15.0`, CSS/module/tests V15 intégrés au shell. | Le Service Worker ne met pas en cache les sessions, données cloud, APIs ni CDN externes. |

## Détails d'implémentation V15

### Tableur

- `sanitizeConditionalRulesV15` autorise cinq opérateurs (`gte`, `lte`, `contains`, `equals`, `notEmpty`), filtre les valeurs invalides et limite chaque feuille à huit règles ; le normaliseur traite jusqu'à 60 feuilles.
- Les règles sont évaluées en JavaScript sans exécuter de code contenu dans les cellules.
- Les projets `.jbook.json` V3 utilisent `metadataV15.conditionalRulesBySheet`.
- Les XLSX Jacopo conservent les métadonnées V14 et ajoutent `v15.version = 1` dans la feuille masquée `__JACOPO_META` ; le décodeur retombe proprement sur V14 si l'extension manque ou est invalide.
- L'enregistrement utilise le parcours Tableur existant ; l'export CSV reste mono-feuille et ne conserve pas ces règles.
- Les alias de formules françaises sont évalués par le parseur sécurisé partagé et convertis vers les noms XLSX pris en charge.

### Présentation

- Les nouveaux projets `.jdeck.json` sont normalisés en V4.
- Les projets V1/V2/V3 restent lisibles ; notes, contenus et transitions reconnues sont conservés.
- Le normaliseur V15 est raccordé aux parcours de sauvegarde Drive, d'import et d'export local.

### Sous-titres Vidéo

- La normalisation V15 nettoie les IDs/horodatages/textes et borne les entrées à 100.
- Les anciens tableaux V12/V13 continuent d'être lus.
- L'écriture conserve le champ Firestore historique `v12VideoCaptionProjects`, sans créer une seconde copie.

### Palette de commandes

- Raccourci `Ctrl/Cmd + Maj + P` et bouton de barre d'outils dans les applications dont la fenêtre possède un sélecteur d'outils pris en charge.
- La palette collecte les boutons et liens HTTP visibles, activés et dotés d'un libellé dans la fenêtre active ; elle exécute leur vraie action via `.click()`.
- Elle n'invente pas de fonction absente et n'envoie aucune donnée à un service distant.

## Validation réellement exécutée

Les résultats et limites exactes sont inscrits dans `assets/checklist.md`. Au moment de la livraison :

- `node --check` sur les 13 fichiers `.js` et `.mjs` présents : réussite.
- `node --test tests/*.test.mjs` : 42 tests réussis, aucun échec.
- Analyse CSS, parsing HTML/JSON, vérification des références locales, shell Service Worker et intégrité ZIP : exécutés et consignés dans la checklist.
- Les quatre fichiers Firebase/Drive/règles ont été comparés octet par octet à V14.
- Pas de parcours visuel interactif navigateur, OAuth, Firestore ou Drive certifié dans l'environnement de travail.

## Principes de design et limites

La V15 applique les principes plutôt que copier une interface macOS : verre limité aux contrôles et à la navigation ; zones de travail opaques ; focus visible ; états pressés/désactivés ; animations courtes ; réduction des animations et transparence. Elle n'émule pas les API natives, les fenêtres système, les processus, les codecs ni le comportement exact d'un Mac.

**60 FPS ne sont pas certifiés.** Une validation graphique et une mesure des temps de rendu doivent être effectuées sur l'appareil cible, avec classeurs, présentations, PDF, images et vidéos représentatifs.

## Références de conception et formats

- Apple Human Interface Guidelines — Materials : https://developer.apple.com/design/human-interface-guidelines/materials
- Apple Human Interface Guidelines — Designing for macOS : https://developer.apple.com/design/human-interface-guidelines/designing-for-macos/
- Apple Human Interface Guidelines — Toolbars : https://developer.apple.com/design/human-interface-guidelines/toolbars/
- Apple Developer — Adopting Liquid Glass : https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass
- SheetJS — Sheet visibility : https://docs.sheetjs.com/docs/csf/features/visibility/
- Library of Congress — SubRip : https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml
