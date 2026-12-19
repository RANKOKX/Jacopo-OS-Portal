# Revue HIG — Jacopo OS Portal V4

Cette revue accompagne la V4. Elle distingue les règles appliquées dans le code des validations qui nécessitent un vrai navigateur, une session Firebase et des tests manuels.

## Menu bar map

| Menu | Commande | Raccourci | Action |
|---|---|---:|---|
| Jacopo OS | À propos de Jacopo OS | — | Ouvre Réglages |
| Jacopo OS | Réglages… | ⌘, | Ouvre Réglages |
| Jacopo OS | Verrouiller la session | ⌃⌘Q | Déconnexion Firebase |
| Fichier | Nouvelle note | ⌘N | Ouvre Bloc-notes |
| Fichier | Nouvelle fenêtre Explorateur | ⇧⌘N | Ouvre Explorateur |
| Fichier | Importer des fichiers… | ⌘I | Sélecteur Drive |
| Fichier | Fermer la fenêtre | ⌘W | Ferme la fenêtre active |
| Édition | Rechercher… | ⌘F | Focus recherche de l'app active |
| Édition | Tout sélectionner | ⌘A | Sélection du champ actif si applicable |
| Format | Texte en gras | ⌘B | Commande d'édition du champ actif |
| Format | Texte en italique | ⌘I | Commande d'édition du champ actif |
| Présentation | Spotlight | ⌘ Espace | Ouvre la recherche globale |
| Présentation | Mission Control | F3 | Affiche les fenêtres |
| Présentation | Launchpad | F4 | Affiche la grille d'applications |
| Présentation | Centre de contrôle | — | Ouvre les réglages rapides |
| Fenêtre | Réduire | ⌘M | Réduit la fenêtre active |
| Fenêtre | Agrandir / Restaurer | — | Bascule la fenêtre active |
| Fenêtre | Tout afficher | — | Restaure les fenêtres ouvertes |
| Fenêtre | Fermer toutes les fenêtres | — | Ferme les fenêtres ouvertes |
| Aide | Aide Jacopo OS | — | Notification d'aide |
| Aide | Confidentialité | — | Ouvre privacy.html |

## Checklist Golden Gate

| Point | État | Note |
|---|---|---|
| Un rayon de fenêtre commun | PASS | `--gg-window-radius: 12px` dans les tokens. |
| Feux 12 px / espacement 8 px | PASS | Contrôles CSS ronds ; inactifs grisés via `.is-active`. |
| Barre d'outils unifiée | FIX | Barre de titre unifiée et toolbar d'app ; certaines vues gardent une barre interne séparée. |
| Titre utile de moins de 15 caractères | PASS | Titres de fenêtre courts via `WINDOW_TITLES`. |
| Sidebar affleurante | FIX | Les sidebars internes sont compactes mais certaines gardent un padding. |
| Verre uniquement sur les contrôles | PASS | Liquid Glass appliqué au chrome ; listes et cartes de contenu restent opaques. |
| Scroll edge effect | FIX | Séparation par bordure/toolbar ; le scroll-edge natif complet n'est pas simulé partout. |
| Une seule action accentuée par vue | FIX | Plusieurs vues héritées de V3.1 peuvent exposer plusieurs boutons d'action. |
| Commandes de menu documentées | PASS | Menu bar map ci-dessus couvre les commandes globales V4. Les actions contextuelles restent aussi accessibles dans leurs vues. |
| Corps 13 px / pile système | PASS | Tokens Golden Gate liés ; certains styles hérités de V3.1 utilisent encore des tailles secondaires spécifiques. |
| Couleurs sémantiques | FIX | Tokens sémantiques en place, mais la feuille V3.1 conserve quelques valeurs fixes pour les surfaces/illustrations. |
| Glyphes sidebar accent | FIX | Icônes système SVG originales ; certaines icônes fonctionnelles gardent une couleur de sens. |
| Contraste 4,5:1 sur verre à 0 et 1 | FIX | Les états sont prévus ; aucun calcul automatisé de contraste sur toutes les combinaisons n'a été exécuté. |
| Clair et sombre | PASS | Tokens clair/sombre et préférences Auto/Clair/Sombre. |
| États hover / press / sélection / disabled / focus | PASS | États globaux ajoutés et états de sélection dans les vues. |
| Parcours clavier complet | FIX | Raccourcis principaux, Escape, flèches existantes et Espace Quick Look ; toutes les commandes ne sont pas encore navigables au clavier. |
| Contrôles Mac compacts | PASS | Commandes compactes autour de 24–32 px, selon le contrôle. |
| Déplacement depuis la barre d'outils | PASS | `gg-window-drag.js` est chargé et appelé pour les fenêtres dynamiques. |
| Réduction de transparence | PASS | `prefers-reduced-transparency` neutralise le flou. |
| Contraste renforcé | PASS | `prefers-contrast: more` renforce les contours. |
| Réduction des animations | PASS | Media query système et préférence utilisateur. |
| Sélection grise fenêtre inactive | PASS | Fenêtres non actives désaturées et feux gris. |
| Fenêtre étroite | FIX | Mise en page responsive ; toutes les sidebars ne se replient pas automatiquement dans chaque application. |

## Valeurs [approx]

Les valeurs géométriques du fichier de tokens sont des approximations de maquette et non des spécifications Apple : rayon 12 px, barre 48 px, capsule 32 px, contrôles 24 px, sidebar 218–220 px, marges 20 px. Dans une application native, les remplacer par les métriques et composants AppKit/SwiftUI correspondants. Les couleurs doivent être liées aux couleurs sémantiques système et non considérées comme des valeurs fixes Apple.

## Contrôles exécutables effectués avant livraison

- `node --check app.js` : syntaxe valide.
- Vérification des imports versionnés `firebase-config.js?v=7.0` et `google-drive-config.js?v=7.0`.
- Vérification des chemins CSS/JS versionnés dans `index.html`.
- Vérification du Client ID Drive exporté et des règles Firestore par UID.
- Vérification de l'absence de séquences littérales retours à la ligne échappés dans les fichiers du projet (les fins de ligne sont de vrais retours à la ligne).
- Vérification de la présence des cinq fonds d'écran, cinq miniatures et crédits Unsplash.
- Vérification ZIP après génération.

Les tests de rendu visuel, OAuth, quotas, transferts Drive, synchronisation entre deux sessions et navigation au clavier complète doivent être faits sur le site publié. Ils ne peuvent pas être certifiés par une simple analyse statique du code.


## Revue V5 — Liquid Glass réfractif et interactions

### Technique Liquid Glass
- [x] Filtre SVG `feDisplacementMap` référencé depuis `backdrop-filter: url(#lens)`.
- [x] Carte Canvas 255×255, gris neutre 128, marge neutre 20 %, superellipse n=4 et falloff `pow(t,5)`.
- [x] Réfraction activée lorsque `CSS.supports()` détecte le filtre backdrop ; fallback blur/saturation sinon.
- [x] Dispersion chromatique en anneau et reflet spéculaire sur les surfaces de contrôle.
- [x] Glow pré-peint déplacé par `transform` via `requestAnimationFrame`.
- [x] Fond statique ; les surfaces de contenu restent opaques.
- [x] Préférences d'intensité et respect des préférences système de mouvement/transparence/contraste.

### Interactions V5
- [x] Réduction Genie via clone DOM et Web Animations API ; restauration depuis la vignette du Dock.
- [x] Dock comme cible de dépôt pour éléments internes ; corbeille synchronisée via les fonctions Firestore/Drive existantes.
- [x] Dépôt vers Explorateur, Photos, Musique, Notes et Navigateur avec validation du type.
- [x] Sons Web Audio après la première interaction ; volume et retour haptique facultatif.
- [x] Import d'image comme fond Drive, URL d'image et choix d'une photo Drive existante.
- [x] Applications V5 dans Spotlight/Launchpad et Dock personnalisable par retrait local.

### Vérifications
- Syntaxe JavaScript vérifiée avec `node --check`.
- Les chemins d'import Firebase/Drive sont versionnés `v=7.0`.
- Les configurations Firebase et Drive sont identiques à celles de l'archive V4 fournie.
- Les règles Firestore continuent à isoler les utilisateurs par UID et couvrent `appData`.
- L'intégrité ZIP et les chemins des assets sont contrôlés avant livraison.

Les tests réels OAuth, Drive, multi-navigateurs et animations GPU doivent encore être effectués dans Chrome/Edge avec le projet Firebase de production.


## Revue V6 — Réglages, Shop et Pack Jacopo OS

### Réglages
- [x] 23 sections et recherche.
- [x] Thème, accent, Liquid Glass, transparence, contraste, taille du texte, sons/volume.
- [x] Dock : taille, magnification, position, masquage auto.
- [x] Économiseur d'écran local, notifications, concentration, langue principale, date/heure, raccourcis.
- [x] Réseau, Bluetooth, écran et stockage : état détectable ou limites matérielles expliquées sans faux interrupteur.

### Shop
- [x] Pack Jacopo OS en première position.
- [x] Quatre applications séparées, installation et désinstallation par UID.
- [x] Catalogue en liste blanche dans le code ; aucun script utilisateur.
- [x] Launchpad, Spotlight et Dock reflètent les applications installées.

### Pack
- [x] Jacopo Texte : lecture DOCX/TXT/MD, édition riche, DOCX/PDF, Drive.
- [x] Jacopo Tableur : XLSX/CSV, formules simples, tri/filtre/graphique, export.
- [x] Jacopo Présentation : création de slides, ordre, image URL, forme simple, PPTX, plein écran.
- [x] Jacopo PDF : PDF.js, navigation, zoom, recherche, texte/surlignage/signature tapée, export annoté pdf-lib.
- [x] Bibliothèques chargées à la demande, hors chemin de démarrage.

### Limites connues
- Tableur : une feuille active, moteur de formule restreint, styles avancés incomplets.
- Présentation : ouverture/édition de PPTX existant non prise en charge.
- PDF : signature dessinée et sauvegarde automatique des annotations non prises en charge.
- Les images DOCX et la fidélité de mise en page complexe ne sont pas garanties.
- La compatibilité des imports ESM CDN et les flux réels Drive/OAuth doivent être testés sur le domaine de production.

### Vérifications techniques
- Syntaxe Node.js et déclarations de fonctions contrôlées.
- Formules essentielles testées indépendamment, y compris rejet de code arbitraire.
- Les tests graphiques et réseau n'ont pas pu être effectués dans le navigateur headless de fabrication.


## Complément V6 — Identité des applications et outils de bureau

### Identité visuelle
- [x] Logos SVG Jacopo OS distincts pour les applications système, les applications V5 et les quatre applications du Pack.
- [x] Logos réutilisés dans Dock, Launchpad, Spotlight, Shop et les barres de titre des fenêtres.
- [x] Aucun logo Apple/Microsoft ni emoji utilisé comme icône d'application.

### Outils de bureau web
- [x] Coins actifs configurables dans Réglages > Bureau avancé.
- [x] Stage Manager web et groupes de fenêtres mémorisés dans les préférences.
- [x] Bureaux virtuels internes au portail (jusqu'à six).
- [x] Piles de fichiers regroupées par type.
- [x] Widgets et Centre de notifications.
- [x] Historique de presse-papiers local à l'onglet, lecture système sur action explicite.
- [x] Capture PNG du bureau et de la barre de menus par html2canvas chargé à la demande.
- [x] Définitions locales et conversions d'unités dans Spotlight.
- [x] Finder : sélection multiple, renommage par lot, étiquettes et recherche avancée.
- [x] Partage via Web Share lorsque disponible.

### Limites techniques documentées
- [x] Bureaux virtuels et Stage Manager restent internes au portail.
- [x] Coins actifs limités à la fenêtre du navigateur.
- [x] Presse-papiers non surveillé en arrière-plan ; lecture explicite.
- [x] Capture html2canvas susceptible d'omettre les iframes et ressources cross-origin.
- [x] Dictionnaire local limité et absence de taux de change live.
- [x] Terminal simulé retiré du Dock par défaut.


## Revue V7 — Design, session et fiabilité

- [x] Écran de verrouillage visuel personnalisé avec avatar Google, date/heure et indicateurs.
- [x] Widgets bureau déplaçables ; positions stockées dans les préférences utilisateur.
- [x] Tuilage des fenêtres et aperçu de destination.
- [x] Restauration de session et bureaux virtuels conservés.
- [x] Onglets Finder persistants, favoris et accès aux fichiers récents.
- [x] Spotlight enrichi : calcul, conversions, dictionnaire local, actions rapides et navigation clavier.
- [x] Shop : badge de version, synchronisation d'installation, historique et recommandations.
- [x] Pack : modèles, documents récents, autosave visible, fonctions Tableur supplémentaires et graphiques intégrés.
- [x] Manifest PWA et Service Worker pour les ressources statiques.
- [x] Repli explicite pour les limites réseau et les erreurs par application.
- [x] Préférences de réduction des animations et de transparence documentées.
- [x] Les limites du verrouillage web, des widgets Météo/Musique, du Shop sans binaire séparé et du mode hors ligne sont expliquées.

### Vérifications qui nécessitent le site de production
OAuth réel, synchronisation multi-comptes, enregistrement Drive, installation PWA et interaction graphique sur les navigateurs cibles.
