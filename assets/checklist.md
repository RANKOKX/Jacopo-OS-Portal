# Checklist V11 — auto-contrôle et validation de publication

## Statut

Les contrôles indiqués comme réalisés sont ceux exécutés localement sur l'archive V11. Les tests marqués « à faire » nécessitent un navigateur interactif, les comptes de Gabriel, Firebase/Drive réel ou le domaine HTTPS publié. Ils ne sont pas déclarés réussis par simple inspection du code.

## Contrôles automatisés avant publication

- [x] Archive V10 extraite et structure conservée : 57 fichiers d’origine présents, 1 feuille CSS V11 ajoutée ; les fichiers de configuration et règles sont préservés.
- [x] Cache `jacopo-os-v11-shell` et références `v=11.0` dans les ressources versionnées du site.
- [x] `index.html` charge la feuille `assets/v11-golden-gate.css` après les styles V10.
- [x] Service Worker inclut la nouvelle feuille CSS et les ressources PWA locales.
- [x] Palette de connexion V11 indépendante du thème du bureau (texte explicitement clair sur carte bleu nuit).
- [x] Classes de contraste renforcé, transparence réduite, mouvement réduit et échelle texte appliquées depuis les préférences.
- [x] Tableur raccordé au rendu V10 : recherche qui conserve le focus, volets figés, mise en forme conditionnelle (cellules vides ignorées) et validation nombre/date ISO/liste ajoutées sans remplacer le stockage des classeurs.
- [x] Présentation : transitions locales de diapositive (dont option sans animation), notes et projet Jacopo conservés.
- [x] Texte : styles, tableau, image locale limitée à 8 Mo, séparateur de page.
- [x] PDF : recherche V10, miniatures en rendu différé et fusion locale multi-PDF via pdf-lib.
- [x] Studio Photo et Dessin : calques raster, visibilité/opacité et exports aplatis ; l'undo du Dessin est indexé par calque.
- [x] Vidéo : raccourcis lecture/suppression et export SRT explicité comme un sous-titre unique de cinq secondes.
- [x] Calculatrice : fonctions scientifiques et saisie clavier ajoutées.
- [x] README, politique de confidentialité, avis de licences et audit HIG mis à jour en V11.

## Vérifications manuelles prioritaires — P0 identité, connexion et données

- [ ] Sur le domaine publié, tester l'écran de connexion en clair/sombre et avec un fond clair/sombre ; vérifier date, heure, titre, message, profil, bouton Google et lien Confidentialité.
- [ ] Tester Firebase Auth Google et le retour au bureau après rafraîchissement.
- [ ] Tester deux comptes Firebase distincts : données, widgets, favoris, préférences, notes et applications installées doivent rester isolés.
- [ ] Avec un compte de test, vérifier le mot de passe V8/V9, le verrouillage, le bon/mauvais mot de passe, le changement, le retrait et la récupération Google si vérificateur corrompu.
- [ ] Vérifier Firestore `users/{uid}`, Google Drive `drive.file`, dossier « Jacopo OS Portal » et ouverture des anciens fichiers.

## Vérifications manuelles — P1 applications

### Jacopo Tableur
- [ ] Importer XLSX multi-feuilles et CSV ; comparer les valeurs, dates et formules avec un tableur de référence.
- [ ] Rechercher dans la feuille, passer au résultat suivant, essayer `Ctrl/⌘ + F`.
- [ ] Geler/libérer la première colonne et vérifier le défilement horizontal/vertical.
- [ ] Appliquer les règles `>=`, `<=`, `contient` et contrôler le surlignage.
- [ ] Ajouter des validations nombre/date/liste et vérifier qu'une valeur invalide est refusée.
- [ ] Exporter XLSX/CSV ; contrôler l'ouverture dans Excel/LibreOffice et confirmer que les règles conditionnelles/validation V11 sont temporaires à la session.
- [ ] Tester les graphiques, tri, filtre, annuler/rétablir et sauvegarde Drive.

### Jacopo Présentation
- [ ] Choisir une transition différente pour chaque diapositive et vérifier le fondu/glissement/zoom dans le diaporama web.
- [ ] Afficher/masquer les notes, naviguer au clavier et quitter avec Échap.
- [ ] Exporter/réouvrir un projet `.jdeck.json` et vérifier thèmes, images, notes, transitions.
- [ ] Exporter PPTX et ouvrir dans PowerPoint/LibreOffice ; vérifier que le PPTX est un export, pas un format d'édition importable.

### Jacopo Texte et PDF
- [ ] Insérer H1/H2, liste, tableau, image locale inférieure à 8 Mo et saut de page ; sauvegarder puis exporter.
- [ ] Ouvrir un PDF multipage, tester recherche, miniatures, sélection de pages, zoom et annotations.
- [ ] Fusionner deux PDF puis ouvrir le fichier résultant ; tester une entrée invalide et un fichier de plus de 60 Mo.

### Studio Photo et Jacopo Dessin
- [ ] Charger une image, ajouter/masquer plusieurs calques, modifier leur opacité, peindre, utiliser les réglages, tourner/miroir, annuler/rétablir.
- [ ] Exporter PNG/JPG et vérifier que l'image composite est correcte ; sauvegarder dans Drive.
- [ ] Dans Dessin, changer de calque et utiliser undo/redo : l'historique ne doit pas s'appliquer à un autre calque.

### Jacopo Vidéo et autres apps
- [ ] Importer vidéo/audio/image, sélectionner, diviser, déplacer, régler vitesse/filtre/volume, lire/pause, supprimer et tester export selon les codecs.
- [ ] Exporter le SRT et vérifier le seul sous-titre de 5 secondes ; ajuster sa durée dans un outil externe si nécessaire.
- [ ] Traducteur : tester MyMemory et les erreurs réseau ; ne pas soumettre de données confidentielles.
- [ ] Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop, Réglages et Corbeille : tester chaque action visible et ses exports/sauvegardes.

## Vérifications manuelles — P2 bureau, accessibilité et performance

- [ ] Barre de menus, Dock, widgets et notifications en clair/sombre, fonds clairs/sombres et contraste renforcé.
- [ ] Réduire la transparence et vérifier que les panneaux restent opaques et lisibles.
- [ ] Réduire les animations et vérifier la désactivation/réduction des mouvements non essentiels.
- [ ] Contrôler tous les boutons par clavier, Tab, Entrée/Espace, focus visible et libellés accessibles.
- [ ] Comparer Chromium, Firefox et Safari : filtres, canvas, PDF.js, MediaRecorder, clipboard et PWA.
- [ ] Mesurer les FPS et les longues tâches sur l'appareil réel ; 60 FPS est un objectif et non une certification de la présente archive.
- [ ] Publier sous HTTPS, contrôler la console et le réseau, puis vérifier l'activation du cache `jacopo-os-v11-shell`.

## Limites de certification

- Le test statique n'exécute pas la page comme un utilisateur connecté et ne certifie pas l'OAuth, les règles cloud, les quotas, les imports Drive ni l'isolation en production.
- La compatibilité des exports dépend des lecteurs tiers et des API prises en charge par le navigateur.
- Les règles V11 de format conditionnel et de validation du Tableur sont temporaires à l'éditeur ; elles ne sont pas intégrées à l'export XLSX.
- Les calques Photo/Dessin sont raster et les exports sont aplatis.
- Le navigateur intégré ne contourne pas CSP/X-Frame-Options ; le montage vidéo reste un éditeur web simplifié.
