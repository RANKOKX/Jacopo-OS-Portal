# Audit Golden Gate — Jacopo OS Portal V25

**Base comparée :** archive V22 fournie (`jacopo-os-portal-v22-current(1).zip`).  
**Version livrée :** V25.0.0.  
**Direction visuelle demandée :** macOS 27 Golden Gate / Liquid Glass. Cet audit compare des principes d'interface et de lisibilité ; il ne prétend pas reproduire le code, les composants ou les API Apple.

## Revue V23 (version précédente)

La V23 ajoute une catégorie « Régression » au guide de formules. Le style distingue cette catégorie sans rendre translucides les cellules ou les surfaces du document. Le focus est indiqué par un contour visible et le badge possède une variante sombre ainsi qu'un traitement `forced-colors`. La feuille V23 est chargée après les feuilles historiques ; elle ne remplace ni les règles de disposition du bureau ni le Dock inférieur.

| Surface | Observation dans le code V23 | Limite honnête |
|---|---|---|
| Guide de formules | Les huit entrées de corrélation/régression sont étiquetées « Régression » ; exemples insérables et équivalents Excel affichés. | Le contenu du guide n'est pas une validation des résultats par Microsoft Excel. |
| Contrôles | Le badge de catégorie et le focus de ligne utilisent des repères CSS dédiés. | Pas de test perceptuel automatisé des contrastes sur tous les écrans. |
| Clair/sombre | Couleurs de badge explicites pour `body.dark-ui` et `data-appearance="dark"`. | Les thèmes réellement actifs dépendent aussi des feuilles et préférences héritées. |
| Contraste forcé | `@media (forced-colors: active)` rend la bordure et le texte compatibles avec les couleurs système. | Le comportement doit être parcouru dans un navigateur avec le mode de contraste forcé activé. |
| Contenu / Liquid Glass | Le style V23 cible des repères du guide et ne donne pas de fond translucide aux cellules. | Audit de CSS source uniquement ; aucune capture visuelle complète n'a été validée. |
| Dock | Les wrappers V23 conservent sa position inférieure historique. | La position doit être inspectée après publication et redimensionnement de fenêtre. |
| PWA | Cache shell `jacopo-os-v23-shell`, feuilles et module V23 référencés avec `v=23.0` ; les URL anciennes requises par les imports transitifs sont aussi mises en cache. | Le test local vérifie les ressources et les réponses HTTP, pas une installation réelle sur chaque navigateur mobile. |

## Revue historique V19

La V19 prolonge le Tableur avec `RECHERCHEV`, `RECHERCHEH`, `INDEX` et `EQUIV`, vérifie leur conversion dans le vrai chemin XLSX multi-feuilles et ajoute des raccourcis uniquement aux commandes qui existent dans la fenêtre active. Les 21 applications et la pagination V18 sont conservées. Les contrôles de l’aide clavier peuvent employer un matériau translucide, tandis que les documents et tableaux demeurent opaques. Cette revue décrit le code livré et ses règles ; elle n'est pas une validation visuelle en navigateur.

| Surface | État V18 hérité / ajout V19 | Limite honnête |
|---|---|---|
| Tableur — volume | Vue de 100 lignes × 26 colonnes par page, jusqu'à 10 000 lignes × 200 colonnes (A–GR) par feuille. Pagination séparée, changement de page au déplacement clavier et accès par adresse de cellule. | Pas de virtualisation de lignes à granularité variable ni d'édition simultanée de plusieurs millions de cellules. La limite CPU/mémoire dépend du navigateur et du fichier. |
| Tableur — données | Les pages affectent uniquement le rendu. Filtre, tri, sauvegarde, XLSX, CSV et impression travaillent sur le classeur complet. CSV/TSV bornés à 10 000 lignes, 200 colonnes et 500 000 cellules par le parseur existant ; XLSX supérieur aux limites feuille rejeté. | XLSX volumineux doit être vérifié sur l'appareil cible ; les fichiers dépassant les limites sont refusés explicitement. Les macros restent non exécutées. |
| Tableur — formules de recherche | `RECHERCHEV`, `RECHERCHEH`, `INDEX` et `EQUIV` sont évaluées localement ; les références de plage sont bornées et les erreurs de référence sont explicites. Le chemin de construction XLSX traduit les alias en noms de fonctions Excel. | Sous-ensemble Excel : pas de RECHERCHEX, matrices dynamiques, noms de plage, références inter-feuilles ou moteur de recalcul XLSX complet. Les plages approximatives doivent être triées. |
| Raccourcis contextuels | Aide clavier contextuelle et raccourcis Save/Open/New/Print/Undo/Redo uniquement si un vrai bouton disponible existe dans la fenêtre active. Le raccourci de palette globale reste Ctrl/Cmd+Maj+K. | Dépend des attributs `data-*` historiques ; les parcours complets clavier et lecteurs d’écran restent à valider dans les navigateurs cibles. |
| Palette globale | Recherche sans accents, multi-termes et tolérante à une faute d'une édition ; les verbes génériques facilitent l'ouverture des applications. `aria-activedescendant`, état combobox, flèches/Entrée/Échap et piège de focus entre recherche et fermeture. | Le score heuristique ne remplace pas un moteur de recherche linguistique ; les commandes proposées sont celles connues/présentes dans le portail. |
| Palette d'application | Le raccourci `Ctrl/Cmd + Maj + P` reste présent ; le piège de focus utilise maintenant sa propre référence au bouton Fermer et son propre état ARIA. | Les parcours clavier complets et lecteurs d'écran doivent être validés sur Safari, Chrome et Firefox. |
| Version / diagnostic | Le diagnostic indique `19.0.0`, y compris après ouverture d'une application ; Dock forcé en bas. | La valeur affichée est un état local du code ; elle ne prouve pas qu'un déploiement GitHub Pages ou qu'un cache distant est à jour. |
| Golden Gate | Barre de pagination et aide clavier avec surface de contenu opaque, contrôles discrets, focus visible, clair/sombre, `forced-colors` et réduction de mouvement. | Analyse du CSS seulement ; aucune capture ou inspection visuelle réelle n'a été effectuée dans cette session. |
| PWA | Cache shell `jacopo-os-v19-shell`, ressources locales `v=19.0`, module et feuille V19 référencés. | Le cache contient le shell statique, pas les sessions, les fichiers cloud, les API ou les bibliothèques distantes. |
| Authentification et stockage | Firebase Auth Google, Firestore `users/{uid}`, Drive scope `drive.file`, règles et fichiers de config historiques préservés. | OAuth, règles distantes et isolation réelle multi-utilisateur restent à tester après publication. |

## Détails d'implémentation V18

### Pagination de la grille

- `assets/v18-workspace.js` exporte les limites, le calcul du viewport, la conversion index-vers-page et l'étiquetage des colonnes A à GR.
- `v10RenderSheet` n'insère que les cellules de la page active. La sélection appelle le calcul de page quand une adresse est hors écran ; le focus est restauré après le rendu.
- Les exports construisent le classeur depuis `sheets`, jamais depuis les seules cellules du DOM visible. Le filtre et la pagination de rendu ne suppriment pas les autres données.
- Le parseur CSV/TSV historique est réutilisé avec des limites strictes. L'import XLSX est contrôlé feuille par feuille avant de rendre la grille ; aucune extension Office tierce n'est ajoutée par V18.

### Palette globale et focus

- `searchWorkspaceCommandsV18` réutilise la normalisation existante, normalise les accents et scores les termes du titre, des synonymes et du contexte ; une faute d'une édition est tolérée pour les mots d'au moins quatre caractères.
- Les commandes désactivées sont ignorées et la liste est bornée à 14 résultats dans l'interface.
- Les états ARIA sont mis à jour à l'ouverture/fermeture ; le focus reste dans le dialogue et revient à son déclencheur à la fermeture.

## Vérification de la portée de l'audit

Les sections qui suivent documentent les bases héritées V16 et sont conservées comme historique de conception. Pour les contrôles V18 réellement exécutés, voir `V18_CHECKLIST.md`. Cette revue n'affirme pas un contrôle visuel, OAuth, Firebase ou Drive sur le site publié.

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


## Revue V19 — aide clavier et commandes d’application

- L’aide des raccourcis est un panneau de navigation, pas une surface de travail ; le voile et ses contrôles peuvent employer un matériau translucide, tandis que le panneau de contenu reste opaque.
- Le panneau est contextuel : les raccourcis Save/Open/New/Print/Undo/Redo n’apparaissent que si le contrôle correspondant existe, est connecté et utilisable dans la fenêtre active.
- Le focus arrive sur le bouton de fermeture, Échap ferme le panneau, Tab reste dans la surface, et la fermeture restitue le focus au contrôle appelant.
- Les raccourcis d’édition dans les champs texte sont laissés au navigateur ; les raccourcis d’action ne sont interceptés que si une commande réelle existe.
- Les styles définissent états clair/sombre, focus visible, `prefers-reduced-motion` et `forced-colors`.
- Les contrôles clavier ne modifient pas la position du Dock, la structure des fenêtres, les règles de compte ou les scopes OAuth.

## Revue V19 — formules de recherche

- Les fonctions de recherche analysent uniquement les formes de fonctions attendues et les références A1 ; elles ne passent jamais par `eval` ou `new Function`.
- Les adresses sont limitées à 10 000 lignes et 200 colonnes ; les plages de recherche sont bornées à 250 000 cellules par évaluation.
- `RECHERCHEV` et `RECHERCHEH` proposent recherche exacte ou approximative ; l’approximative doit utiliser des données triées conformément aux attentes de type Excel.
- `INDEX` renvoie une valeur scalaire, les références multi-feuilles, noms de plage, matrices dynamiques et RECHERCHEX ne sont pas revendiqués.
- Les valeurs des cellules référencées sont évaluées en conservant l’ensemble de références actives pour détecter les cycles ; les autres formules sont déléguées au moteur V15 sécurisé.


## Revue V20 — fonctions supplémentaires du Tableur et guide contextuel

- Le moteur V20 ajoute 23 fonctions de texte, maths et trigonométrie au moteur sécurisé du Tableur : `NOMPROPRE`, `EXACT`, `REMPLACER`, `REPETER`, `EPURAGE`, `CAR`, `CODE`, `SIGNE`, `TRONQUE`, `FACT`, `COMBIN`, `PGCD`, `PPCM`, `DEGRES`, `RADIANS`, `SIN`, `COS`, `TAN`, `ASIN`, `ACOS`, `ATAN`, `ATAN2` et `LOG10`.
- Les fonctions V20 peuvent s’imbriquer entre elles et lire des cellules qui contiennent des valeurs ou formules V20. Les anciennes fonctions restent déléguées au moteur V19/V15. Une fonction V20 imbriquée dans une expression héritée plus complexe n’est pas garantie.
- Le guide contextuel est construit avec `textContent` et des nœuds DOM ; aucune chaîne provenant du classeur n’est interprétée comme HTML. Il filtre localement le catalogue, expose un dialogue ARIA, rend le focus au déclencheur et ferme sur Échap.
- Les boutons « Insérer » écrivent un exemple dans la cellule sélectionnée, appellent le rendu existant et marquent le classeur comme modifié ; ils ne prétendent pas sauvegarder dans Drive automatiquement. L’enregistrement demeure celui de l’application.
- Le document, le tableau et le guide sont opaques ; le voile derrière le dialogue peut utiliser un flou léger. Les états clair/sombre, le focus visible, `forced-colors` et `prefers-reduced-motion` sont déclarés dans la couche V20.
- La V20 actualise le numéro de version des applications et du Pack, le marqueur HTML, les ressources `v=20.0` et le cache `jacopo-os-v20-shell`. Le Dock est réappliqué en bas sans option de déplacement.
- Contrôles effectués pour la livraison : `node --check` sur chaque fichier JavaScript/MJS, suites de tests node, vérification des ressources du Service Worker, parsing HTML/CSS/JSON, vérification des imports locaux, serveur HTTP local et CRC du ZIP. Ces contrôles statiques ne remplacent pas une validation OAuth/Firebase/Drive ni un test graphique en navigateur.
- Aucune nouvelle bibliothèque ou ressource distante n’est ajoutée. Aucune modification du scope Drive, des règles, des fichiers de configuration ou du modèle Firestore n’est effectuée.


## Revue V21 — fonctions financières du Tableur

- Le moteur V21 ajoute VPM, VA, VC, NPM, TAUX, VAN et TRI, avec les noms XLSX PMT, PV, FV, NPER, RATE, NPV et IRR. Les plages de flux sont limitées à 250 000 cellules ; VAN/TRI acceptent au plus 10 000 valeurs par calcul.
- Les fonctions de taux utilisent une résolution numérique bornée. L'estimation est prise en compte ; plusieurs solutions peuvent exister pour une même série de flux. Les entrées invalides et les cycles renvoient des erreurs de formule, sans exécuter de code arbitraire.
- Le guide existant est étendu au lieu d'être remplacé. La catégorie Finance dispose d'un repère visuel ; le guide et les zones de document restent opaques, tandis que les contrôles conservent un matériau discret.
- Les états clair/sombre et `forced-colors` sont pris en compte ; aucun nouvel effet n'est appliqué aux cellules ou aux contenus de travail.
- La V21 actualise les ressources en `v=21.0`, le diagnostic et le cache `jacopo-os-v21-shell`. Le Dock reste fixé en bas.
- Portée : ajout au moteur du Tableur uniquement ; les autres applications ne sont pas réécrites par cette version.


## Revue V22 — statistiques avancées du Tableur

- Le moteur V22 ajoute neuf fonctions : `ECARTYPE.P`, `ECARTYPE.STANDARD`, `VAR.P`, `VAR.S`, `QUARTILE.INCLURE`, `CENTILE.INCLURE`, `MODE.SIMPLE`, `MOYENNE.GEOMETRIQUE` et `MOYENNE.HARMONIQUE`. Les équivalents Excel sont convertis lors des exports XLSX.
- Les fonctions lisent des plages rectangulaires limitées à 250 000 cellules, ignorent les textes/vides/booléens des plages et propagent les erreurs. Les fonctions géométrique et harmonique rejettent les valeurs non positives ; les variantes d'échantillon exigent au moins deux nombres.
- Le guide existant est étendu au lieu d'être remplacé. La catégorie Statistiques dispose d'un repère visuel ; les cellules de travail restent opaques et les contrôles conservent le matériau Golden Gate.
- Les fonctions peuvent être imbriquées dans les expressions et dans des cellules référencées. Les calculs restent dans un parseur borné ; aucun `eval`, `new Function` ou moteur distant n'est introduit.
- La V22 actualise les ressources en `v=22.0`, le manifeste PWA et le cache `jacopo-os-v22-shell`. Le Dock reste fixé en bas.
- Portée : ajout au moteur du Tableur uniquement ; les autres applications ne sont pas réécrites par cette version.


## Revue V23 — corrélation et régression du Tableur

- Le moteur V23 ajoute huit fonctions de corrélation/régression (`CORREL`, `PEARSON`, `PENTE`, `ORDONNEE.ORIGINE`, `RSQ`, `COVARIANCE.P`, `COVARIANCE.S`, `PREVISION.LINEAIRE`) et convertit les alias français vers les noms Excel à l’export XLSX.
- Les calculs appairent les séries, ignorent les paires contenant une valeur vide ou textuelle, propagent les erreurs et rejettent les longueurs différentes. Les plages restent limitées à 250 000 cellules.
- Le guide hérite des fonctions précédentes et marque la catégorie Régression avec un badge sobre ; le contenu et les cellules restent opaques, sans verre décoratif sur la zone de travail.
- La feuille V23 respecte les modes clair/sombre et `forced-colors`. Aucun nouveau filtre de flou, animation obligatoire, CDN ou dépendance graphique n’est ajouté.
- Les ressources passent à `v=23.0` et au cache `jacopo-os-v23-shell`. Le shell inclut également les URL à paramètres historiques dont les imports ES transitifs ont encore besoin hors ligne. Le Dock reste fixé en bas.
- Portée : ajout au moteur du Tableur uniquement ; les autres applications ne sont pas réécrites par cette version.


## Revue V24 — classement et sélection du Tableur

- La V24 ajoute une catégorie « Classement » au Guide formules avec cinq fonctions : `GRANDE.VALEUR`, `PETITE.VALEUR`, `RANG.EQ`, `RANG.MOYEN` et `MOYENNE.REDUITE`.
- Le repère dédié utilise un fond opaque, une bordure discrète et une variante sombre. Le style n’applique pas de translucidité au contenu de la feuille ou aux cellules.
- Les modes clair/sombre, `forced-colors` et `prefers-reduced-motion` sont explicitement pris en compte.
- Le cache shell est `jacopo-os-v24-shell`; les feuilles et modules actifs sont référencés avec `v=24.0`. Les versions historiques exactes requises par les imports transitifs sont aussi incluses dans le shell.
- Le Dock demeure forcé en bas par le wrapper de compatibilité déjà présent.
- Cette revue est une analyse de code/CSS. Elle ne constitue pas une certification visuelle dans Safari, Chrome ou Firefox.


## Revue V25 — critères multiples du Tableur

- Le Guide formules ajoute la catégorie « Critères multiples » pour `NB.SI.ENS`, `SOMME.SI.ENS` et `MOYENNE.SI.ENS`. Les trois fonctions utilisent un moteur local borné, sans dépendance distante.
- Les critères prennent en charge les opérateurs de comparaison, les jokers `*` et `?`, l'échappement par `~` et les comparaisons textuelles insensibles à la casse.
- Les plages de critères et de somme/moyenne doivent partager les mêmes dimensions. Les calculs sont limités à 250 000 cellules par plage et 2 000 000 de comparaisons par formule.
- La catégorie V25 utilise des surfaces de contrôle discrètes, un focus accentué, des couleurs clair/sombre et la prise en compte de `forced-colors` et `prefers-reduced-motion`. Les surfaces de travail ne deviennent pas translucides.
- Le shell utilise `jacopo-os-v25-shell`, les modules/styles actifs `v=25.0`, et les anciennes URL de modules transitifs sont conservées exactement selon leurs imports.
- Aucun nouveau paquet, CDN, service cloud, permission, police ou service payant n'est introduit.


## Revue Golden Gate — V26

La V26 ajoute deux repères de catégorie dans le Guide formules : « Critères simples » et « Calcul matriciel ». Les styles sont limités aux libellés de catégorie et au focus clavier des lignes du guide ; ils ne changent pas la surface du document ni le contraste du contenu du Tableur. Les couleurs utilisent les jetons d’accent/succès avec des valeurs de repli. En mode `forced-colors`, les libellés héritent de `CanvasText` et le focus utilise `Highlight`. Les mouvements des lignes sont désactivés lorsque `prefers-reduced-motion: reduce` est actif. Le contrôle visuel complet reste un essai à faire dans les navigateurs de production.

## Revue V27 — agrégats conditionnels et comptage

- Le Guide formules ajoute les catégories `Agrégats conditionnels` et `Comptage`.
- Les catégories sont distinctes sans ajouter de surface translucide au contenu du Tableur.
- Les contrôles et les états de focus reprennent les tokens Golden Gate ; `forced-colors` reçoit un style dédié.
- `prefers-reduced-motion` désactive les transitions du guide.
- Les contenus de formule restent opaques et lisibles en clair/sombre.
- Aucun asset distant ni nouvelle bibliothèque n’est requis.


## Revue Golden Gate — V28

- Le Guide formules ajoute la catégorie `Recherche moderne` pour `RECHERCHEX` / `XLOOKUP`.
- La nouvelle feuille CSS limite ses styles aux libellés, lignes et états de focus du guide ; elle n'applique pas de translucidité aux cellules ou au contenu du Tableur.
- Les couleurs s’appuient sur les tokens Golden Gate avec valeurs de repli ; `forced-colors` reçoit un style dédié et `prefers-reduced-motion` neutralise les transitions du guide.
- Les contrôles restent lisibles en clair/sombre et la surface du document reste opaque.
- Le shell utilise `jacopo-os-v28-shell` et les ressources actives `v=28.0`.
- Aucun asset distant ni aucune bibliothèque supplémentaire n’est requis.
- Cette revue porte sur le code et les styles. Elle ne constitue pas une certification visuelle dans Safari, Chrome ou Firefox.


## Revue Golden Gate — V29

La V29 ajoute la catégorie « Texte moderne » au Guide formules du Tableur pour `TEXTEAVANT`, `TEXTEAPRES`, `JOINDRE.TEXTE` et `CONCAT`. Les quatre fonctions sont évaluées localement par le module `assets/v29-workspace.js`, qui délègue les autres calculs au moteur V28. Le guide ajoute une catégorie textuelle, un style de focus visible et conserve les couleurs système en mode clair/sombre et `forced-colors`.

| Surface | État du code V29 | Limite honnête |
|---|---|---|
| Guide formules | Quatre fonctions avec syntaxe, description, équivalent Excel et exemple insérable. | Le contenu du guide n'est pas une validation des résultats par Microsoft Excel. |
| Moteur texte | `TEXTEAVANT`, `TEXTEAPRES`, `JOINDRE.TEXTE` et `CONCAT` prennent en charge les arguments documentés, les plages rectangulaires, cellules calculées, formules imbriquées et erreurs. | Sous-ensemble documenté : pas de plages non contiguës, matrices dynamiques ou grammaire Excel complète. |
| Conversion XLSX | Les alias français sont convertis en `TEXTBEFORE`, `TEXTAFTER`, `TEXTJOIN` et `CONCAT`; les textes entre guillemets sont préservés. | L'ouverture et le recalcul doivent être vérifiés dans Excel ou LibreOffice. |
| Contrôles | Catégorie avec contraste explicite, outline de focus et variante `forced-colors`. | Analyse des styles source ; aucune certification perceptuelle des contrastes sur tous les écrans. |
| Contenu / Liquid Glass | Les styles V29 ciblent la catégorie et le focus du guide ; les cellules et documents conservent leurs surfaces opaques. | Une inspection visuelle réelle du bureau publié reste nécessaire. |
| Dock et applications | La couche V29 actualise les versions du catalogue et force le Dock en bas. | La V29 n'est pas une réécriture des 21 moteurs applicatifs. |
| PWA | Cache shell `jacopo-os-v29-shell`, ressources actives `v=29.0`, module et feuille V29 pré-cachés. | Le cache porte sur le shell statique, pas sur les sessions Firebase, fichiers cloud ou API distantes. |

Cette revue décrit le code livré et ses styles. Elle ne prétend pas valider visuellement Safari/Chrome/Firefox ni les opérations OAuth, Firebase, Firestore ou Drive sur le projet publié.


## Revue V30 — Dates et jours ouvrés

- La catégorie « Dates et jours ouvrés » utilise la couleur d’accent du thème et conserve le contraste des libellés.
- Les lignes du Guide formules restent des surfaces opaques ; seule la catégorie et le focus utilisent l’accent.
- Le focus clavier est visible et la règle `forced-colors` remplace l’accent par `Highlight`.
- La règle `prefers-reduced-motion` supprime les transitions et le défilement animé concernés.
- Aucun flou translucide n’est appliqué au contenu du Tableur ou aux exemples ; les contrôles conservent le langage Golden Gate.
- Le Dock est laissé fixe en bas par le wrapper V30 ; aucun contrôle de position du Dock n’est ajouté.
- Aucun asset externe, CDN, police ou icône supplémentaire n’est chargé.


## Revue Golden Gate — V31

La V31 ajoute une catégorie « Logique et contrôle » au Guide formules du Tableur. Le traitement visuel reprend les composants existants du Guide plutôt que d'introduire un nouveau système de composants : contenu de carte opaque, accent utilisé uniquement comme repère de catégorie, focus visible et adaptation aux modes clair/sombre. Les règles `forced-colors` remplacent l’accent par `Highlight` et les transitions sont neutralisées lorsque `prefers-reduced-motion` est actif. Aucun changement n’est apporté au Dock, qui reste ancré en bas, ni aux fenêtres et surfaces documentaires historiques.

La transparence Liquid Glass reste réservée aux contrôles système. La grille, les cellules, les formules et les documents conservent des surfaces opaques pour garantir la lisibilité.


## Revue Golden Gate — V32

- Le Guide formules ajoute la catégorie « Logique avancée » pour `SI.CONDITIONS`, `SI.MULTIPLE`, `CHOISIR`, `SI.NON.DISP`, `OU.EXCLUSIF` et la révision de `SI`.
- Le moteur V32 exécute uniquement les branches sélectionnées pour `SI`, `SI.CONDITIONS`, `SI.MULTIPLE`, `CHOISIR` et le secours de `SI.NON.DISP`. Les branches non sélectionnées ne déclenchent donc pas de calculs inutiles ni de références circulaires non pertinentes.
- Les styles V32 ciblent les repères de catégorie et le focus du Guide ; les cellules, documents et surfaces de travail restent opaques. Les couleurs s’appuient sur les tokens Golden Gate, avec modes clair/sombre et prise en compte de `forced-colors` et `prefers-reduced-motion`.
- Le Service Worker utilise `jacopo-os-v32-shell`, pré-cache `assets/v32-workspace.js` et `assets/v32-golden-gate.css`, et les ressources actives sont référencées en `v=32.0`. Les versions de requête des anciens imports ES sont alignées sur `v=32.0` afin d’éviter des instances de modules distinctes.
- Le Dock demeure fixé en bas. Aucun nouvel asset externe, CDN, bibliothèque, permission OAuth ou scope Drive n’est ajouté.
- Cette revue porte sur le code et les styles. Elle ne constitue pas une certification visuelle dans Safari, Chrome ou Firefox ni une validation des opérations OAuth/Firebase/Drive en production.
