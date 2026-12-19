# Checklist V9 — auto-contrôle et tests de publication

## Contrôles statiques exécutés avant livraison

- [x] Tous les fichiers JavaScript locaux passent `node --check`.
- [x] Le manifeste PWA est du JSON valide et ses icônes existent.
- [x] Le Service Worker porte le cache `jacopo-os-v9-shell` et référence les ressources du shell ainsi que les 24 icônes d'applications.
- [x] Les références de cache de l'application et du Service Worker sont en `v=9.0`.
- [x] Les 24 fichiers SVG d'applications existent dans `assets/icons/apps/`.
- [x] Les configurations Firebase et Google Drive et les règles Firestore/Storage sont conservées sans modification par rapport à V8.
- [x] Le verrou V9 reconstruit le DOM et n'attache pas le gestionnaire clavier générique hérité à l'overlay.
- [x] Les champs `algorithm`, `salt`, `hash` et `iterations` du vérificateur sont contrôlés avant la dérivation.
- [x] Une empreinte V8 PBKDF2-SHA-256 de 600 000 itérations est acceptée ; la migration n'est tentée qu'après le bon mot de passe.
- [x] Une erreur de synchronisation pendant la migration ne bloque plus l'accès lorsque le mot de passe a été validé.
- [x] Un vérificateur corrompu propose la récupération Google plutôt qu'un champ de mot de passe impossible à valider.
- [x] Les contrôles des widgets ajout/retirer, tailles et positions écrivent dans les préférences Firestore par compte.
- [x] Le Dock reste positionné en bas ; les préférences de position sont neutralisées par les wrappers V8 antérieurs.
- [x] Le moteur de recherche, les onglets, l'historique, les favoris et le bouton d'ouverture externe sont présents dans le Navigateur.
- [x] Le routage des dépôts Finder vers Studio Photo, Jacopo Vidéo, Traducteur et Navigateur est défini.

## Tests fonctionnels prioritaires sur le domaine GitHub Pages

### P0 — Bloquant

- [ ] Se connecter à Google avec un compte réel ; vérifier l'ouverture du bureau sans mot de passe local.
- [ ] Avec un utilisateur V8 déjà équipé d'un hash, verrouiller ; entrer le bon mot de passe avec le bouton puis avec Entrée ; confirmer un seul déverrouillage à chaque action.
- [ ] Entrer un mauvais mot de passe : message, secousse et maintien de l'écran verrouillé.
- [ ] Vérifier la migration V8 vers V2 dans Firestore après authentification réussie.
- [ ] Couper brièvement le réseau pendant la migration : le bon mot de passe doit tout de même ouvrir le bureau.
- [ ] Définir, changer puis retirer le mot de passe depuis Réglages > Jacopo OS.
- [ ] Simuler un vérificateur corrompu sur un compte de test et confirmer la réauthentification Google sur le même UID, puis la suppression du verrou local.
- [ ] Confirmer que le démarrage automatique verrouille seulement quand `v7LockOnStart` est activé.
- [ ] Vérifier avec deux comptes que les widgets, préférences, favoris, historique et applications installées restent isolés.

### P1 — Fonctionnalités principales

- [ ] Ajouter/retirer chaque widget ; modifier ses tailles ; déplacer puis recharger et vérifier la position persistée.
- [ ] Tester météo après consentement et après refus ; tester le widget batterie dans un navigateur qui expose ou non `getBattery()`.
- [ ] Vérifier la lisibilité de tous les éléments de la barre supérieure en clair et sombre, sur fonds clairs et foncés.
- [ ] Réordonner, retirer et ajouter des applications au Dock ; clic droit, ouverture, réduction et fermeture.
- [ ] Glisser un élément interne vers la Corbeille, Finder, Photos, Musique, Notes, applications du Pack et nouvelles applications compatibles.
- [ ] Tester le dépôt de fichiers locaux ; vérifier que l'import Drive est demandé et qu'aucun fichier n'est faussement annoncé comme importé hors connexion.
- [ ] Navigateur : recherche dans chaque moteur, URL directe, nouvel onglet, fermeture, retour, avance, rechargement, favori, historique, lien intégré et ouverture externe d'un site bloquant l'iframe.
- [ ] Installer puis désinstaller les quatre applications de création depuis le Shop ; vérifier que l'état persiste au compte.
- [ ] Ouvrir un élément image depuis Finder dans Studio Photo ; exporter PNG/JPG et sauvegarder sur Drive.
- [ ] Ouvrir un élément vidéo/audio/image dans Jacopo Vidéo ; essayer un export MP4/WebM selon les codecs annoncés.
- [ ] Déposer un texte dans Traducteur ; tester l'API MyMemory et l'état d'erreur réseau.
- [ ] Tester les quatre applications du Pack et leurs imports/exports connus.

### P2 — Qualité visuelle et performance

- [ ] Vérifier les menus qui apparaissent depuis leur bouton et les menus contextuels depuis leur point d'origine.
- [ ] Vérifier les feux tricolores, symboles centrés, états actifs/inactifs et accès clavier.
- [ ] Mesurer avec le panneau Performance du navigateur les animations du Dock et des fenêtres sur l'appareil cible ; 60 FPS est un objectif, non une garantie.
- [ ] Activer « Réduire les animations » et la préférence système de réduction du mouvement ; confirmer l'absence d'animations décoratives importantes.
- [ ] Activer « Réduire la transparence » ; vérifier le fallback visuel et les menus.
- [ ] Tester au moins Chrome/Edge, Firefox et Safari (fallback Liquid Glass, iframe, MediaRecorder, presse-papiers et PWA).
- [ ] Installer la PWA, actualiser la publication et vérifier la mise à jour du Service Worker `jacopo-os-v9-shell`.

## Limites non certifiables hors navigateur/services de production

- Aucun test de parcours OAuth/Firebase/Drive réel n'est simulé par le contrôle statique.
- Les erreurs de navigation inter-domaines dans une iframe ne sont pas lisibles par JavaScript pour des raisons de sécurité du navigateur.
- Le navigateur Jacopo est une vue intégrée : il ne devient pas Chrome et ne contourne pas `X-Frame-Options` ou CSP.
- Le widget batterie est conditionnel à l'API exposée par le navigateur.
- Le widget musique/Photos ouvre les applications du portail ; ce n'est pas une mini-application système isolée.
- Le rendu 60 FPS, le filtre Liquid Glass, les codecs vidéo et les permissions géolocalisation dépendent du navigateur et du matériel.
