# Audit Golden Gate — Jacopo OS Portal V14

**Version de référence historique :** V13.0, construite à partir de l'archive V12 fournie.

**Version livrée et auditée dans la section V14 ci-dessous :** V14.0, construite à partir de l'archive V13 fournie.  
**Référentiel :** macOS 27 Golden Gate et les principes Apple documentés : Liquid Glass pour les contrôles et la navigation plutôt que pour les surfaces de contenu, matériaux adaptés à la hiérarchie, lisibilité dynamique, sidebars affleurantes, barres d'outils cohérentes, fenêtres redimensionnables, commandes accessibles au clavier et respect des réglages de réduction de transparence/mouvement. Jacopo reste un bureau web et ne peut pas reproduire les couches natives de macOS.

## Écarts et décisions V13

| Surface / logiciel | État observé dans V12 | Amélioration V13 | Limite restante |
|---|---|---|---|
| Connexion / verrouillage | Palettes V11/V12 dédiées et verrouillage local conservés. | Pas de changement d'authentification ; styles généraux et focus V13 harmonisés sans changer le schéma mot de passe. | Le verrouillage Jacopo reste visuel/local, non serveur. Le parcours OAuth doit être testé sur domaine publié. |
| Bureau / barre de menus / Dock | Bureau web, barre de menus et Dock V12 existants. | Classe d'apparence V13, focus visible et position basse du Dock réaffirmée. | Pas d'accès aux fenêtres ou menus natifs de l'ordinateur ; FPS non certifiés. |
| Fenêtres / Mission Control / Launchpad / Spotlight | Interactions V12 conservées. | Aucun remplacement du moteur de fenêtres ; finition CSS V13 des commandes et surfaces retenues. | Position et redimensionnement sont limités au viewport web. |
| Centre de contrôle / widgets / notifications | Widgets et préférences Firestore V12 conservés. | Cohérence des styles de contrôle et des états clavier V13. | Météo, batterie, audio et notifications dépendent des API/permissions/navigateur. |
| Finder / Navigateur | Onglets, favoris, récents, recherche et navigation V12 conservés. | La finition globale ajoute des états focus et boutons cohérents ; les exports V12 sont préservés. | Le navigateur intégré ne peut pas contourner les règles iframe/CSP des sites ; accès aux fichiers selon sélection/Drive. |
| Tableur — formules | Sous-ensemble de formules V12. | Évaluateur récursif V13 sans `eval`/`Function`, avec fonctions conditionnelles, texte, logique et mathématiques supplémentaires ; références cycliques et erreurs explicites. | Sous-ensemble fonctionnel : pas de macros VBA, Power Query, tableaux croisés dynamiques ni couverture totale Excel. |
| Tableur — données/règles | Validations, conditions, styles et gel conservés dans `__JACOPO_META` XLSX V12. | Métadonnées V13 version 2 ; formats/conditions/validations et volets normalisés ; projet `.jbook.json` multi-feuilles réouvrable, aussi ouvrable directement depuis Finder Jacopo. | Feuille technique et `.jbook.json` sont propres à Jacopo ; Excel ne les convertit pas en règles natives. Taille metadata 30 Ko et projet 8 Mo. |
| Présentation | Projets V2, notes et transitions web. | Normalisation V3, lecture V1/V2 maintenue, transitions et notes réécrites au format V3. | Transitions propres au diaporama Jacopo, non exportées en animations PPTX natives. Import PPTX tiers éditable non proposé. |
| Texte | Styles, tableaux, images locales, marqueurs de page et exports V12. | Export Markdown ajouté ; spellcheck natif du navigateur activé sur l'éditeur existant. | Pas de moteur de pagination/compatibilité DOCX équivalent à Word. Le Markdown ne transporte pas tous les styles avancés. |
| PDF | Lecture, recherche, miniatures, annotations et fusion locale V12. | Fonctions V12 conservées ; les imports et dépendances restent paresseux. | Pas d'OCR ni d'édition professionnelle de texte/formulaires. |
| Studio Photo / Dessin | Calques raster, outils et exports V12. | Fonctions V12 conservées, finitions et surfaces d'édition V13 harmonisées. | Exports aplatis, pas de PSD/format vectoriel multicouche. |
| Vidéo | Timeline et sous-titres multi-entrées V12. | Normalisation des sous-titres avant lecture/sauvegarde, compatibilité du tableau V12 et format objet V13. | SRT séparé, non incrusté ; export vidéo et codecs selon navigateur. |
| Traducteur | MyMemory, historique et synthèse vocale si disponible. | Export TXT source + traduction ; avertissements externes inchangés. | Service tiers : texte envoyé au fournisseur ; disponibilité et quotas externes. |
| Notes | Notes synchronisées avec export TXT V12. | Export Markdown ajouté. | Export du texte note ; pas un format de notes riche multi-plateforme. |
| Photos / Musique / Shop | Catalogue et médias V12. | Catalogue Shop exportable en JSON ; icônes et barres d'outils uniformisées ; bibliothèque existante conservée. | CSV Photos décrit les métadonnées, M3U référence les fichiers audio sans intégrer les médias. |
| Calendrier / Rappels / Météo / Horloge / Calculatrice / Portefeuille / Réglages / Corbeille | Fonctions V12 conservées. | Métadonnées Shop V13 et finition de commandes commune ; aucune promesse de service natif ajouté. | Services externes, API navigateur et permissions dépendent de l'environnement. Aucun paiement dans Portefeuille. |
| Shell / PWA / confidentialité | Cache et fichiers de politique V12. | Cache statique de la version précédente, références versionnées antérieures, modules de travail intégrés à index/privacy et au shell. | Le cache statique ne met pas en cache les sessions, les données cloud ou les services CDN. |

## Vérifications d'implémentation exécutées

- `node --check` exécuté séparément sur chaque fichier `.js` et `.mjs` : 8/8 réussis. L'archive V12 fournie passait déjà également le contrôle sur ses 7 fichiers JavaScript ; l'erreur V11 signalée dans le prompt était déjà corrigée dans cette source et n'a pas été présentée à tort comme une correction V13.
- `node --test tests/v13-workspace.test.mjs` : 16 tests réussis, aucun échec.
- Les métadonnées de Tableur conservent validations, conditions, styles sûrs et état du gel ; lecture des formats historiques V1/V12 couverte par test.
- L'évaluateur formule V13 n'exécute pas de JavaScript arbitraire ; les expressions hostiles et références cycliques sont testées.
- Les projets `.jbook.json` sont bornés et normalisés ; les projets `.jdeck.json` V1/V2 sont migrés en V3 par normalisation ; les transitions reconnues restent conservées.
- Le champ historique `v12VideoCaptionProjects` est conservé comme unique point d'écriture Firestore des sous-titres, afin d'éviter une deuxième copie volumineuse.
- Le Service Worker de la version historique utilise son cache dédié et doit retrouver les modules historiques dans son shell statique.
- Les configurations `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` ont été comparées octet par octet avec V12 : identiques.

## Performance et accessibilité

La nouvelle feuille V13 harmonise les groupes d'outils, les surfaces opaques d'édition, les focus visibles, les états pressés/désactivés et les préférences de mouvement réduit. Le contenu de travail Tableur/Présentation/Texte/PDF/Photo/Dessin reste lisible et ne reçoit pas un flou global.

**60 FPS ne sont pas certifiés.** Une validation graphique et une mesure des temps de rendu sont à effectuer sur le navigateur et le matériel cible, avec classeurs, PDF et images représentatifs. Les grands documents et les Canvas peuvent augmenter le temps de rendu.

## Références de conception et formats

- Apple — Human Interface Guidelines, Designing for macOS : https://developer.apple.com/design/human-interface-guidelines/designing-for-macos
- Apple — Human Interface Guidelines, Materials : https://developer.apple.com/design/human-interface-guidelines/materials
- Apple Developer — WWDC 2026 Keynote : https://developer.apple.com/videos/wwdc2026/101/
- SheetJS — visibilité des feuilles : https://docs.sheetjs.com/docs/csf/features/visibility/
- Library of Congress — format SubRip : https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml


# Audit Golden Gate — Jacopo OS Portal V14

**Version auditée :** V14.0, construite à partir de l'archive V13 fournie.

## Écarts et corrections V14

| Surface | Écart V13 examiné | V14 | Limite restante |
|---|---|---|---|
| Tableur / classeur | Métadonnées projet regroupées dans une carte globale et import CSV basique. | Projets `.jbook.json` V2 avec `sheetMetadata` par feuille, métadonnées XLSX V3 et lecture des formats V12/V13. Parseur CSV gérant BOM, CRLF, guillemets, séparateurs et champs multilignes ; protections à l’export contre les textes-formules. | Excel ne transforme pas les métadonnées Jacopo en validations natives. CSV reste une seule feuille et perd les styles/règles. |
| Tableur / calcul | Sous-ensemble de formules V13. | Ajout de `NB.VIDE`, `MEDIANE`, arrondis supérieurs/inférieurs, `ENT`, `MOD`, `SIERREUR`, `JOINDRE.TEXTE`, `SOMMEPROD`, `PI`. | Pas d’exhaustivité Excel, VBA, Power Query ou tableaux croisés dynamiques. |
| Présentation | Notes accessibles dans le projet, mais export séparé peu visible. | Action d’export TXT des notes du présentateur. Les projets V3 et transitions restent lisibles. | Transitions propres au diaporama web ; pas d’animation PPTX native. |
| Finder | Métadonnées de fichiers peu exportables. | Export CSV de l’inventaire, uniquement métadonnées, sans contenu binaire. | Vérifier le fichier avant de le communiquer ; inventaire n’est pas une sauvegarde des documents. |
| Navigateur | Pas d’export explicite de session. | Export JSON des onglets et historique HTTP/HTTPS. | Le fichier peut contenir les URL consultées et des données de navigation personnelles. |
| Notes | Impression non proposée depuis le panneau V13. | Impression de la note active dans une fenêtre isolée. | Dépend de l’autorisation des fenêtres pop-up et de l’impression du navigateur. |
| Fenêtres / outils | Contrôles transversaux à homogénéiser. | CSS V14 pour groupes d’outils, focus, états pressed/disabled, surfaces opaques et thèmes clair/sombre. | Pas de garantie de rendu identique entre navigateurs, ni de FPS certifiés. |
| Connexion, verrouillage, Dock, widgets et autres apps | Fonctionnalités V13 établies. | Conservées ; styles V14 réappliqués aux fenêtres et outils après rendu. | Pas de nouveau test OAuth/Firestore/Drive graphique dans cet environnement. |

## Compatibilité et préservation

- Les projets `.jbook.json` V1/V13 sont migrés en mémoire vers la version V2 V14.
- Les métadonnées XLSX V12/V13 sont lues ; les nouvelles écritures utilisent la version 3 et les données par feuille.
- Les présentations `.jdeck.json` V1/V2 sont normalisées vers V3 ; les transitions existantes sont conservées.
- Les sous-titres restent dans le champ Firestore historique `v12VideoCaptionProjects`, sans création d’une seconde copie.
- `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont préservés octet par octet.

## Validation V14

Les contrôles réellement exécutés sont consignés dans `assets/checklist.md`. Ils couvrent `node --check` sur les scripts, les tests Node V13/V14, les références d’assets, le parsing CSS/HTML/JSON, la présence du shell Service Worker et l’intégrité du ZIP. Les tests de navigateur graphique, OAuth, Firestore et Drive restent des tests de publication manuels.


## Références de conception consultées

- Apple Human Interface Guidelines — Materials : https://developer.apple.com/design/human-interface-guidelines/materials/
- Apple Human Interface Guidelines — Designing for macOS : https://developer.apple.com/design/human-interface-guidelines/designing-for-macos/
- Apple Human Interface Guidelines — Toolbars : https://developer.apple.com/design/human-interface-guidelines/toolbars/
- Apple WWDC26 — Platforms State of the Union : https://developer.apple.com/videos/play/wwdc2026/102/

La V14 reprend ces principes dans les limites d’une application web statique : elle ne peut pas reproduire les API natives AppKit, les fenêtres système, les processus, les codecs ni le comportement exact d’un vrai macOS.
