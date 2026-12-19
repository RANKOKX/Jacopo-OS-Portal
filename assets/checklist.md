# Checklist de tests — Jacopo OS Portal V6

## Contrôles automatisés effectués à la fabrication
- [x] Syntaxe Node.js des fichiers JavaScript du projet.
- [x] Recherche de déclarations `function` dupliquées.
- [x] Références locales HTML/CSS et assets vérifiées.
- [x] Version cache `v=6.0`.
- [x] Configurations Firebase et Google Drive comparées byte-for-byte à l'archive V5 jointe.
- [x] Règles Firestore contrôlées : accès limité à `users/{uid}`.
- [x] Formules arithmétiques et fonctions de base testées dans Node.
- [x] La formule rejette une tentative de code arbitraire.
- [x] Archive ZIP testée après création.

## Tests navigateur à exécuter sur le domaine GitHub Pages
1. Ouvrir le site sans session, attendre que le démarrage se termine et tester Réessayer si Firebase est indisponible.
2. Se connecter avec un compte Google de test ; vérifier l'isolation avec un second compte.
3. Ouvrir Réglages, rechercher chaque section et vérifier les contrôles réellement modifiables.
4. Tester réseau hors ligne/en ligne, disponibilité Bluetooth si l'API est exposée, affichage, économiseur d'écran et Échap.
5. Modifier thème, accent, taille Dock, position Dock, transparence, contraste, volume, langue et raccourcis ; recharger et vérifier la persistance.
6. Ouvrir le Shop : le Pack Jacopo OS doit être la première fiche.
7. Installer le Pack, vérifier les quatre applications dans Launchpad, Spotlight et Dock.
8. Désinstaller une application, vérifier que les documents restent présents, puis réinstaller.
9. Jacopo Texte : créer, formater, enregistrer dans Drive, recharger, ouvrir un DOCX/TXT/MD, exporter DOCX et imprimer en PDF.
10. Jacopo Tableur : saisir 2 et 3, puis `=A1+B1` et `=SOMME(A1:A2)` ; vérifier les résultats au survol, exporter XLSX et CSV.
11. Jacopo Présentation : créer deux diapositives, changer leur ordre, présenter en plein écran et exporter PPTX.
12. Jacopo PDF : ouvrir un PDF, changer de page, zoomer, rechercher du texte, ajouter un surlignage/texte/signature et exporter le PDF annoté.
13. Finder : double-cliquer sur DOCX, XLSX, PPTX et PDF ; vérifier l'association ou la proposition d'installation.
14. Utiliser « Ouvrir avec… » depuis le menu contextuel.
15. Glisser un fichier existant sur l'icône Dock de son application ; glisser un fichier local sur une application du Pack.
16. Désactiver temporairement le CDN : le bureau doit continuer à démarrer ; seule l'application qui demande la bibliothèque doit afficher une erreur réessayable.
17. Tester clair/sombre, clavier, Échap, copier-coller entre Tableur et Texte, sauvegarde Drive et reconnexion OAuth.
18. Vérifier les logos originaux dans le Dock, Launchpad, Spotlight, le Shop et les fenêtres pour chaque application système et du Pack.
19. Activer les coins actifs dans Réglages > Bureau avancé et tester les quatre coins de la fenêtre du portail.
20. Tester Stage Manager : créer un groupe avec plusieurs fenêtres, le rappeler et vérifier que les fenêtres non membres sont masquées.
21. Créer deux ou trois bureaux virtuels, répartir des fenêtres et basculer avec le panneau ou `Ctrl/⌘ + Alt + 1…6`.
22. Ouvrir Piles sur le bureau et vérifier les catégories Dossiers, Images, Audio, Documents et Autres.
23. Ouvrir Widgets et Centre de notifications ; vérifier les données disponibles et l’historique de session.
24. Copier du texte dans le portail, ouvrir le presse-papiers, puis tester la lecture système après autorisation.
25. Dans Spotlight, tester `définition algorithme`, `10 km en miles` et `20 °C en °F`.
26. Dans Finder, sélectionner plusieurs fichiers avec Ctrl/Cmd-clic, renommer par lot, ajouter une étiquette et lancer une recherche avancée.
27. Tester la capture PNG ; comparer les éléments locaux et les contenus externes/iframes qui peuvent être exclus.
28. Tester Partager avec un navigateur compatible Web Share et le fallback sans Web Share.
29. Vérifier que Terminal n'apparaît plus dans le Dock par défaut et que les applications simulées non proposées dans le catalogue ne sont pas exposées comme applications installables.

## Limites du test de fabrication
Le navigateur headless de l'environnement de fabrication a refusé la navigation locale (`ERR_BLOCKED_BY_ADMINISTRATOR`). Les parcours graphiques, OAuth réel, Drive, multi-comptes et CDN n'ont donc pas été certifiés dans un vrai navigateur pendant cette fabrication. Ils restent prioritaires avant la mise en production.
