# Checklist de tests — Jacopo OS Portal V7

## Contrôles automatisés de fabrication
- [x] Syntaxe Node.js de tous les fichiers JavaScript.
- [x] Aucune fonction déclarée en double.
- [x] Aucune séquence de nouvelle ligne échappée accidentelle dans les sources.
- [x] Références locales HTML/CSS, manifest et Service Worker présentes.
- [x] Tous les imports dynamiques sont versionnés et documentés.
- [x] Cache `v=7.0` sur les ressources versionnées.
- [x] `firebase-config.js` et `google-drive-config.js` identiques byte-for-byte à l'archive V6 reçue.
- [x] Règles Firestore et séparation `users/{uid}` préservées.
- [ ] Archive ZIP intégrale et sans erreur.

## Tests navigateur prioritaires avant publication

### Démarrage et compte
1. Ouvrir le site sans session ; vérifier que le démarrage se termine et que l'écran de connexion apparaît.
2. Tester un `firebase-config.js` invalide ou un CDN Firebase inaccessible ; vérifier le message d'erreur et le bouton Réessayer.
3. Se connecter avec Google ; vérifier avatar, nom, données et préférences.
4. Tester avec deux comptes distincts et vérifier l'isolation Firestore.
5. Se déconnecter puis se reconnecter ; vérifier que l'espace utilisateur est correctement réinitialisé.

### Verrouillage et bureau
6. Verrouiller depuis le cadenas de la barre de menus et avec `Ctrl/⌘ + Alt + L`, puis déverrouiller.
7. Vérifier l'heure, la date, l'avatar, les indicateurs et le réglage de widgets sur l'écran verrouillé.
8. Déplacer plusieurs widgets, recharger, vérifier que les positions sont conservées sur le même compte.
9. Vérifier les widgets calendrier, rappels, fichiers récents et état Drive ; vérifier que Météo et Musique ouvrent les applications correspondantes.
10. Tester le clic droit du bureau et les piles intelligentes.

### Fenêtres et Finder
11. Faire glisser une fenêtre vers chaque bord ; vérifier l'aperçu puis le tuilage.
12. Tester les quatre raccourcis `Ctrl/⌘ + Alt + flèches`.
13. Ouvrir plusieurs fenêtres, recharger et vérifier la restauration de session.
14. Ouvrir plusieurs onglets Finder, changer de dossier, fermer un onglet, recharger et vérifier la persistance.
15. Ajouter/retirer un favori et vérifier la synchronisation.
16. Tester recherche avancée, étiquettes, renommage par lot, aperçu rapide avec Espace.
17. Supprimer un fichier, le restaurer, puis tester le vidage confirmé de la corbeille.

### Spotlight et Shop
18. Tester la recherche d'applications et de fichiers, les flèches, Entrée et Échap.
19. Tester `12*(4+3)`, `10 km en miles`, `20 °C en °F` et `définition algorithme`.
20. Vérifier que le Pack Jacopo OS reste la première fiche du Shop.
21. Installer le Pack, installer/désinstaller une application, vérifier l'historique.
22. Vérifier le badge de version sur une ancienne installation et tester « Mettre à jour » ; contrôler le champ `installedAppVersions` dans Firestore.

### Pack Jacopo OS
23. Jacopo Texte : créer depuis un modèle, modifier, vérifier l'état autosave, exporter DOCX et PDF.
24. Jacopo Tableur : tester `SOMME`, `MOYENNE`, `NB`, `NBVAL`, `PRODUIT`, `ARRONDI`, `SI`, références A1, histogramme et courbe ; exporter XLSX/CSV.
25. Jacopo Présentation : créer depuis un modèle, ajouter des diapositives et exporter PPTX. Vérifier que l'UI annonce clairement l'absence d'import PPTX existant.
26. Jacopo PDF : ouvrir, rechercher, annoter et exporter un PDF.

### Compatibilité, accessibilité et PWA
27. Tester clair/sombre, contraste renforcé, taille de texte, réduction des animations et de la transparence.
28. Tester clavier, focus visible, `Échap` et navigation Spotlight.
29. Vérifier Firebase Auth, Firestore, Google Drive `drive.file`, dossier personnel « Jacopo OS Portal » et sauvegarde des documents.
30. Publier sur HTTPS GitHub Pages ; vérifier le Service Worker, le manifeste et l'invite d'installation PWA si prise en charge.
31. Passer hors ligne : vérifier le bandeau et le shell statique en cache ; confirmer que Firebase, Firestore, Drive et les CDN sont signalés comme indisponibles, sans prétendre à une synchronisation hors ligne.
32. Simuler une panne CDN : le bureau doit démarrer ; seule la fonction qui demande la bibliothèque doit échouer avec une explication et un nouvel essai.

## Limites de certification de fabrication
Les contrôles statiques ne remplacent pas les tests OAuth, Firestore multi-comptes, Drive, Service Worker et interactions graphiques sur le domaine de production. Le navigateur headless de fabrication a renvoyé `ERR_BLOCKED_BY_ADMINISTRATOR` sur `localhost` ; les parcours graphiques et OAuth n'ont donc pas été certifiés dans ce contexte et restent à valider avant publication.
