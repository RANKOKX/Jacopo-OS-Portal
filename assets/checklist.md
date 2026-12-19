# Checklist de tests — Jacopo OS Portal V8

## Contrôles automatisés de fabrication

Les cases cochées correspondent uniquement à des contrôles exécutés sur les fichiers de cette archive. Les cases navigateur sont volontairement laissées à faire tant que le parcours réel n'a pas été vérifié sur l'hébergement de production.

- [x] Syntaxe de tous les fichiers JavaScript : `node --check` réussi sur les 6 fichiers `.js`.
- [x] Aucun nom de fonction déclaré en double dans un même fichier JavaScript (contrôle des déclarations ; les helpers homonymes encapsulés dans des scopes/fichiers séparés ne sont pas des collisions globales).
- [x] Aucune séquence `\n` accidentelle dans l'interface : l'unique occurrence du code est un échappement JavaScript intentionnel pour produire des retours à la ligne dans une invite de sélection de fichier.
- [x] IDs HTML uniques (58 IDs) et aucune référence locale HTML manquante.
- [x] Feuille CSS analysée : 1 050 règles qualifiées, 0 erreur de parsing, 0 URL locale manquante.
- [x] Manifeste PWA JSON valide ; ses 3 icônes existent.
- [x] Service Worker : 24 ressources de shell vérifiées, aucune ressource locale manquante.
- [x] 21 références de cache versionnées ; elles utilisent toutes `v=8.0`, aucun ancien jeton détecté.
- [x] `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` comparés octet par octet à l'archive source : identiques.
- [x] Pack Jacopo OS bundle toujours limité à Texte, Tableur, Présentation et PDF.
- [x] Contrôle Node du helper PBKDF2 : déterminisme, sensibilité au sel, rejet d'un nombre d'itérations invalide et dérivation PBKDF2-SHA-256 réelle à 600 000 itérations (sortie 256 bits).
- [x] Contrôle Node du découpage Traducteur : segments sous 470 octets UTF-8 et frontières de mots conservées.
- [x] ZIP intégral : 31 entrées, archive ouverte et `testzip()` sans erreur (`None`).

## Tests navigateur prioritaires avant publication

### Démarrage, comptes et isolation
1. Ouvrir le site sans session ; vérifier que le démarrage se termine et que l'écran Google apparaît.
2. Tester une configuration Firebase invalide ou un CDN Firebase inaccessible ; vérifier le message de repli, le bouton Réessayer et l'absence de bureau bloqué.
3. Se connecter avec Google ; vérifier avatar, nom, préférences et données.
4. Tester avec deux comptes distincts ; confirmer que les préférences, le hash de verrouillage, les applications installées, les fichiers et l'historique Traducteur restent séparés par UID.
5. Se déconnecter puis se reconnecter ; vérifier que l'espace utilisateur est correctement réinitialisé.

### Dock et barre de menus
6. Vérifier le Dock en bas sur écran large, fenêtre étroite et affichage mobile ; changer de thème et recharger.
7. Charger un compte V7.1 qui avait une position de Dock latérale ; vérifier qu'elle est ignorée. Confirmer qu'aucun contrôle de position n'existe dans Réglages.
8. Vérifier que taille, magnification et masquage automatique agissent sans déplacer le Dock.
9. Tester le magnétisme du Dock avec la souris, les étiquettes, le rebond de lancement et Genie réduction/restauration.
10. Vérifier chaque élément de la barre supérieure en clair et sombre, sur fond clair et sombre : menus, Spotlight, Centre de contrôle, Notifications, compte, date, heure et état de synchronisation.

### Mot de passe local
11. Définir un nouveau mot de passe depuis Réglages > Jacopo OS ; confirmer la sauvegarde du hash salé et l'absence du mot de passe en clair dans Firestore et l'export JSON.
12. Verrouiller manuellement ; vérifier que le champ mot de passe apparaît et que le bon mot de passe déverrouille.
13. Saisir un mauvais mot de passe ; vérifier message accessible, secousse et possibilité de réessayer.
14. Changer le mot de passe ; vérifier que l'ancien échoue et que le nouveau fonctionne.
15. Activer le verrouillage automatique au démarrage puis recharger ; vérifier qu'il est demandé. Retirer le mot de passe et confirmer que le verrouillage automatique est désactivé.
16. Vérifier qu'une déconnexion Firebase est distincte du verrou local et que la page confidentialité annonce clairement ses limites.

### Fenêtres, Liquid Glass et accessibilité
17. Survoler les feux tricolores et utiliser Tab/Entrée ; tester `×`, `−`, `+` et l'état d'une fenêtre inactive.
18. Dans Chromium compatible, inspecter le filtre SVG, la carte générée, les contours et la réfraction sur le Dock, la barre de menus, les menus, popovers et Spotlight.
19. Dans Safari et Firefox, confirmer le repli sans réfraction et l'absence de surface cassée.
20. Modifier l'intensité du verre ; activer réduction de transparence ; vérifier le fond opaque lisible.
21. Activer réduction des animations système puis préférence Jacopo OS ; contrôler ouverture/fermeture, Dock, notifications, Spotlight, popovers et Genie.
22. Tester contraste renforcé, taille de texte, clavier, focus visible et `Échap`.

### Réglages et Finder
23. Vérifier l'ordre des catégories : Compte, Apparence, Bureau et Dock, Fond d'écran, Économiseur d'écran, Notifications, Sons, Concentration, Accessibilité, Clavier et raccourcis, Langue et région, Date et heure, Confidentialité et sécurité, Stockage, Sauvegarde et export, Mises à jour, À propos, Jacopo OS en dernier.
24. Confirmer l'absence de catégorie Batterie et de réglage de position du Dock. Vérifier que chaque commande fonctionne ou décrit sa limite navigateur.
25. Vérifier les onglets Finder, chemins, actions, favoris, récents, recherche, tags, sélection multiple, renommage par lot, glisser-déposer, corbeille, associations Pack et Quick Look.

### Shop et applications créatives
26. Vérifier que le Pack reste en vedette et que son bundle installe seulement Texte, Tableur, Présentation et PDF.
27. Installer/désinstaller les quatre applications V8 depuis un compte ; vérifier leurs logos SVG, fiches, permissions, versions et apparition/disparition dans Launchpad, Spotlight et Dock.
28. Studio Photo : importer PNG/JPG depuis l'appareil et un élément Drive/Finder ; tester recadrage, rotation, miroir, filtres, texte, rectangle, annuler/refaire, export PNG/JPG et sauvegarde Drive.
29. Jacopo Dessin : tester pinceau, gomme, couleurs, épaisseur, ligne, rectangle, ellipse, texte, annuler/refaire, PNG et sauvegarde Drive ; confirmer le comportement mono-calque.
30. Jacopo Vidéo : importer vidéo/audio/image ; tester pistes, sélection, déplacements, division, suppression, aperçu, titres, filtres, vitesse, volume, fondu et export MP4/WebM selon les codecs. Confirmer explicitement que l'audio n'est pas mixé dans le fichier exporté.
31. Traducteur : tester les langues et une traduction réelle ; confirmer l'erreur explicite si MyMemory est hors ligne/limité, l'historique Firestore, copie et synthèse vocale si disponible. Vérifier que le texte quitte bien le navigateur uniquement au clic « Traduire ».

### Pack, services cloud et PWA
32. Tester Jacopo Texte, Tableur, Présentation et PDF sans régression ; tester les exports DOCX/XLSX/CSV/PPTX/PDF.
33. Vérifier Firebase Auth, Firestore multi-comptes, Google Drive `drive.file`, le dossier personnel « Jacopo OS Portal » et l'enregistrement de fichiers.
34. Publier sur HTTPS GitHub Pages ; contrôler les ressources `v=8.0`, le Service Worker, le manifeste et l'installation PWA.
35. Passer hors ligne ; confirmer l'ouverture du shell en cache et signaler l'indisponibilité des services distants sans promettre de synchronisation différée.
36. Simuler une panne CDN ; le bureau doit démarrer et seule la fonction qui demande la bibliothèque doit échouer avec un message et une possibilité de réessayer.

## Limites de certification de fabrication

Une analyse statique ne certifie pas les parcours graphiques, les codecs vidéo, les quotas MyMemory, OAuth, l'isolation réelle Firestore à deux comptes, les sauvegardes Drive, la réfraction GPU ni l'installation PWA. Ces tests doivent être réalisés avec les comptes de test et sur le domaine de production avant d'annoncer une validation complète.
