# Jacopo OS Portal — V41

Un bureau personnel dans le navigateur, en français. Chaque compte Google a son espace Firestore et ses fichiers dans son propre Drive.

Site : <https://rankokx.github.io/Jacopo-OS-Portal/>

## Publier

La V41 remplace tous les fichiers : l'arborescence a changé, il faut donc retirer l'ancienne.

**Avec Git (conseillé)**, depuis un clone du dépôt, le zip étant décompressé dans `~/Downloads/Jacopo-OS-Portal-V41` :

```bash
git rm -rq . && cp -R ~/Downloads/Jacopo-OS-Portal-V41/. . && git add -A && git commit -m "Jacopo OS Portal V41" && git push
```

**Depuis le site GitHub** : l'envoi est limité à 100 fichiers à la fois. Envoyez `os`, `studio` et `assets` en premier, puis `tests` et `tools`, et les fichiers de la racine en dernier (`index.html` à la fin). Supprimez ensuite `app.js`, `styles.css`, les `V*_CHECKLIST.md`, `V*_FILE_MANIFEST.txt` et `assets/v*`.

- `firebase-config.js`, `google-drive-config.js`, `firestore.rules` et `storage.rules` sont identiques à la V40, octet pour octet. **Rien à republier dans Firebase.**
- Après toute modification d'un fichier du site, lancez `node tools/build-sw.mjs`. Sinon les visiteurs gardent l'ancienne version en cache.

## Ce qui change

**Le problème de la V40.** `app.js` (843 Ko) redéfinissait ses propres fonctions des dizaines de fois et 33 feuilles CSS se contredisaient : textes blancs sur blanc en mode sombre, widgets superposés, téléphone inutilisable. Le bureau est donc réécrit en petits modules (`os/`). Les moteurs lourds sont conservés, mais isolés (`studio/`).

| Mesuré dans Chrome, processeur ralenti 4× | V40 | V41 |
|---|---|---|
| Bureau affiché | 1,33 s | 0,53 s |
| Téléchargé au démarrage | 1 856 Ko | 662 Ko |
| Nœuds DOM | 7 903 | 1 024 |

(Serveur local et services Google simulés : les temps réels seront plus longs, l'écart est l'information utile.)

- **Liquid Glass** : réfraction calculée à la taille de chaque élément, dispersion des couleurs sur les bords, reflet qui suit la souris. Intensité réglable.
- **Fenêtres** : déplacement, 8 poignées, calage aux bords et aux coins, plein écran, effet génie, plusieurs fenêtres Finder, Mission Control, jusqu'à 6 bureaux, réouverture au démarrage.
- **Dock** toujours en bas : agrandissement, réorganisation, retrait en tirant vers le haut, dépôt de fichiers sur une app ou la Corbeille. En plein écran, il s'efface et revient quand la souris touche le bas.
- **Launchpad, Centre de contrôle, Centre de notifications, Spotlight.** Spotlight calcule (`12,5*4+10%`), convertit (`20 c en f`) et crée des rappels (`rappel acheter du pain demain à 18h`).
- **Finder** : icônes, liste, colonnes, Coup d'œil, tags, favoris, renommage sur place, menu « Ouvrir avec », annulation de la mise à la corbeille. Les dossiers sont reproduits dans Drive.
- **24 apps** : Finder, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Traducteur, Portefeuille, Aperçu, Terminal, Shop, Réglages, Corbeille, Texte, Tableur, Présentation, PDF, Studio Photo, Dessin, Vidéo.
- **Apps reliées** : une note crée un rappel, une photo s'ouvre dans Studio Photo ou devient le fond d'écran, une traduction ou un lien part dans Notes, la musique se pilote depuis le Centre de contrôle.
- **Comptes** : fermer la session efface les copies locales du compte, puis recharge la page. Un Drive d'un autre compte est refusé.
- **Téléphone** : écran d'accueil, apps plein écran, Dock en bas, appui long pour les menus.
- **Hors ligne** : le bureau s'ouvre avec les dernières données. Les modifications partent au retour du réseau.
- **Vos données V40 sont reprises telles quelles.** Seule la disposition des widgets repart de zéro.

## Mise à jour : bureau libre et apps bureautiques

- **Bureau** : les fichiers se posent où vous voulez, au pixel près, y compris par-dessus les widgets. En déplacer un ne bouge plus les autres. Auparavant, un dépôt sur le bureau était pris pour un simple rangement : la position n'était pas gardée. Le glisser marche aussi depuis le Finder, Photos et Musique, vers le bureau, un dossier, le Dock ou une fenêtre ouverte. Une grille facultative et un tri sont dans le menu du clic droit.
- **Texte** (réécrit) : ruban, règle, vraies pages, page Fichier, modèles, tableaux, images, en-tête, numéros de page, sommaire. Les DOCX sont relus **et** réécrits avec polices, tailles, couleurs, alignements, listes, tableaux, images et marges.
- **Présentation** (réécrite) : objets libres (texte, images, formes) avec poignées et repères, miniatures, 8 thèmes, 7 dispositions, transitions, notes, diaporama. **Les PPTX s'ouvrent** maintenant, et s'exportent avec textes et formes modifiables. Les anciens projets `.jdeck.json` sont convertis à l'ouverture.
- **PDF** (réécrit) : lecture en continu, annotations visibles et déplaçables sur la page, signature dessinée, notes, pages à pivoter, déplacer, supprimer, extraire ou fusionner.
- **Tableur** : ruban, sélection de plages, poignée de recopie, largeur des colonnes, copier-coller avec formules, polices, bordures et couleurs. L'export XLSX contient désormais ces styles, des nombres reconnus comme nombres et des formules au format attendu par Excel.
- **Studio Photo et Vidéo** : espaces de travail sombres, avec outils à gauche, réglages à droite et montage en bas. Leurs fonctions n'ont pas changé.

## Limites, honnêtement

**Pas testé en vrai**
- La connexion Google, Drive et les serveurs Firebase ont été simulés (les écritures ont toutefois été validées avec le vrai SDK Firebase 10.14.1). À vérifier après publication avec deux vrais comptes : connexion, import d'un fichier, changement de compte.
- Tests faits dans Chrome uniquement, téléphone compris (écran simulé). Pas d'essai sur Safari, Firefox ou un vrai iPhone.

**Limites du navigateur**
- La vraie réfraction ne marche que dans Chrome, Edge et les navigateurs de la même famille sur ordinateur. Safari, Firefox et les iPhone affichent un verre dépoli avec reflets.
- Google limite la connexion Drive à environ une heure, puis redemande un clic. Un site sans serveur ne peut pas l'éviter.
- Avec l'autorisation `drive.file`, Jacopo OS ne voit que les fichiers qu'il a créés, pas tout votre Drive.
- Beaucoup de sites (Google, YouTube, Instagram…) interdisent l'affichage dans une fenêtre intégrée : ils s'ouvrent dans un vrai onglet. La recherche intégrée est celle de Wikipédia.
- Alarmes et rappels ne sonnent que si l'onglet est ouvert.
- Le curseur Luminosité assombrit la page, pas l'écran de l'ordinateur.

**Sécurité**
- L'écran verrouillé cache l'interface ; il ne chiffre rien.
- Tous les sites publiés sous `rankokx.github.io` partagent le même espace de stockage du navigateur. N'y publiez que du code de confiance.

**Fonctions**
- **Bureautique** : les interfaces suivent les conventions du genre (ruban, onglets, couleurs), sans reprendre les logos ni les noms d'autres éditeurs. Ce ne sont pas des équivalents complets.
  - DOCX : commentaires, notes de bas de page, équations, zones de texte, colonnes et suivi des modifications ne sont pas repris. L'app le signale et enregistre alors une copie.
  - PPTX : tableaux, graphiques, SmartArt et animations ne sont pas repris ; une zone de texte n'a qu'un seul style. Les transitions ne passent pas dans l'export.
  - XLSX : les couleurs et polices d'un classeur venu d'Excel ne sont pas relues ; l'enregistrer par-dessus l'original les perd. Il n'y a donc pas d'enregistrement automatique sur ces fichiers.
  - PDF : une fois enregistrées, les annotations font partie de la page. L'original n'est jamais écrasé.
- Ces apps téléchargent leurs bibliothèques à la première utilisation. L'export vidéo dépend des codecs du navigateur.
- Sur téléphone, ces apps restent plus à l'aise en mode paysage ou sur tablette.
- Retirés : Stage Manager (remplacé par Mission Control et les bureaux), capture du bureau, historique du presse-papiers, piles du bureau, choix de la langue anglaise (il était partiel).

## Vérifié

- 48 contrôles de bout en bout dans Chrome, tous réussis : fenêtres, glisser-déposer, imports Drive (dont un de 6 Mo), corbeille, notes, calendrier, musique, photos, Texte, Tableur, verrou, isolation entre deux comptes.
- Mise à jour V40 → V41 sur le même navigateur : données et Dock conservés, ancien cache supprimé.
- Contraste du texte sur fond uni : au moins 4,5:1 dans 18 apps, en clair et en sombre.
- Hors ligne complet : le bureau s'ouvre et une note peut être créée.
- Tests automatiques : `node --test "tests/**/*.test.mjs"` (570 : 13 pour le bureau, 557 pour les moteurs).

- Mise à jour bureau et bureautique : 13 contrôles du bureau et 40 des apps bureautiques, réussis. DOCX, PPTX et XLSX exportés puis ouverts avec LibreOffice, pas avec Microsoft Office.

## Structure

```
index.html            page d'entrée
os/                   le bureau : store (Firestore), drive, wm (fenêtres), shell, panels, desktop, glass…
os/apps/              une app = un fichier, chargé à la première ouverture
studio/               moteur du Tableur, de Photo, Dessin et Vidéo (isolé)
studio/office/        Texte, Présentation, PDF, ruban et habillage du Tableur, de Photo et de Vidéo
assets/               icônes et fonds d'écran
tools/                build-sw.mjs (cache), make_icons.py (icônes)
tests/                tests automatiques
```

Ajouter une app : créer `os/apps/mon-app.js`, l'inscrire dans `os/registry.js`, ajouter son icône, lancer `node tools/build-sw.mjs`.
