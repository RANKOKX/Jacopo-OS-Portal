# Jacopo OS Portal — V40.0

Jacopo OS Portal est un bureau web statique en français, au style Golden Gate / Liquid Glass. Cette archive reprend la V39 fournie et cible en priorité les problèmes réels signalés au test : verrouillage qui ne répond pas, déplacement vers la corbeille du Dock, icônes SVG absentes et Google affiché dans une iframe interdite.

Les fonctions antérieures restent disponibles, notamment les **filtres avancés non destructifs** du Tableur V38 ; leur matrice source et les exports complets sont conservés.

## Publication

- Site : <https://rankokx.github.io/Jacopo-OS-Portal/>
- Dépôt : `RANKOKX/Jacopo-OS-Portal`
- Archive : `Jacopo-OS-Portal-V40.zip`
- Version shell : `40.0`
- Cache PWA : `jacopo-os-v40-shell`
- Langue : français

Décompresser l’archive, conserver la structure à la racine du dépôt puis publier le contenu complet sur la branche et le chemin utilisés par GitHub Pages. Ne pas placer le dossier parent de l’archive dans le site : `index.html` doit rester à la racine publiée. Après publication, recharger le site avec un rechargement complet ; le nouveau Service Worker remplace le cache antérieur.

## Correctifs V40

### Déverrouillage local

- Remplacement du formulaire de verrouillage V9 par un formulaire V40 unique.
- Un seul gestionnaire `submit` ; Entrée utilise le comportement natif du formulaire et ne déclenche pas une seconde soumission clavier.
- Verrou anti-double soumission pendant la dérivation PBKDF2.
- Vérification compatible avec les enregistrements PBKDF2-SHA-256 V8/V9 (sel et hash Base64, itérations historiques), et migration opportuniste après une authentification réussie.
- État visuel d’erreur pour un mot de passe faux, état bloquant explicite si le vérificateur est corrompu et récupération Google liée au même UID.
- Changement et retrait du mot de passe avec validation du mot de passe courant. Le mot de passe en clair n’est jamais écrit dans Firestore.
- Sortie de l’overlay sans interception persistante des clics, et bouton « Reprendre » lorsqu’aucun mot de passe n’est défini.

Le verrou reste une protection d’interface locale, pas une frontière de sécurité. Il ne chiffre pas les fichiers et ne remplace pas le verrouillage du système d’exploitation ou l’authentification Google.

### Bureau, Dock et corbeille

- Les fichiers du bureau sont déplacés avec Pointer Events et hit-test du Dock, sans dépendre d’un `dragstart` natif qui n’était pas fiable avec la capture de pointeur.
- Survol du Dock et de la corbeille mis en évidence.
- Dépôt sur la corbeille : disparition optimiste immédiate du bureau, mise à la corbeille Drive si le fichier possède un ID Drive, puis mise à jour de `users/{uid}/items` dans Firestore.
- Si Drive ou Firestore échoue, tentative d’annulation Drive et restauration locale du fichier avec notification.
- Dépôt sur une application du Dock : réutilise le gestionnaire de dépôt déjà présent (Explorateur, Photos, Musique, Notes ou Navigateur selon le type).
- Relâcher ailleurs annule le déplacement et restaure la position initiale.
- Dock épinglé en bas ; les préférences de placement latéral ou supérieur sont filtrées.

### Icônes et logos

- Les 21 applications du catalogue V17 possèdent un mapping vers un SVG local de `assets/icons/apps/`.
- Les mêmes ressources sont réinjectées dans le bureau, Dock, Launchpad, Spotlight, cartes Shop, fenêtres et éléments de Stage Manager.
- L’icône de la Corbeille utilise également le SVG local du projet.
- Aucun logo de marque Apple, Microsoft, Google, Excel, PowerPoint ou CapCut n’est utilisé comme icône d’application ; les SVG sont locaux et ne dépendent pas d’un CDN.

### Navigateur

- Un nouvel onglet reste vide et ne charge plus Google par défaut.
- Google, les pages de connexion Google et les domaines connus pour refuser l’intégration ne sont pas injectés dans une iframe.
- Une recherche textuelle affiche les résultats encyclopédiques français de l’API Wikipédia dans l’application ; les extraits et titres sont construits en nœuds texte, puis un clic ouvre la page Wikipédia dans l’onglet.
- Boutons distincts pour Google et DuckDuckGo : ouverture dans un onglet du navigateur par défaut.
- Les domaines compatibles peuvent être affichés dans l’iframe isolée ; les liens internes de ces pages continuent à naviguer dans l’iframe si le site le permet.
- Si un site bloque malgré tout l’intégration, l’interface affiche une explication et un bouton externe plutôt qu’un message brut de refus.
- Onglets, historique, favoris, retour, avance, rechargement et barre d’adresse/recherche unifiée conservés.

**Limite importante :** une application web ne peut pas forcer Chrome sur tous les appareils. Le bouton « Ouvrir dans Chrome » ouvre le navigateur système par défaut (Chrome si l’utilisateur l’a défini comme navigateur par défaut). Le moteur de recherche intégré est Wikipédia, pas un proxy de Google ni une recherche Web universelle. Google et ses connexions fonctionnent dans un vrai navigateur externe, sous réserve de la session et des paramètres Google de l’utilisateur.

## Finition visuelle et applications

- Feuille `assets/v40-golden-gate.css` : matériaux Liquid Glass réservés aux contrôles et barres d’outils ; surfaces de travail opaques et lisibles.
- Contraste clair/sombre renforcé pour les fenêtres, champs, panneaux, menus, barres d’outils et états de focus.
- Boutons avec états survol, pression, désactivation ; feux de fenêtre rouges/jaunes/verts avec symboles au survol ; menus animés depuis leur origine ; animation d’ouverture de fenêtre ; prise en compte de `prefers-reduced-motion`.
- Dock fixe en bas, icônes uniformisées, retour visuel du dépôt, dispositions responsive.
- Les 21 applications existantes restent disponibles selon leur état d’installation : Tableur, Présentation, Texte, PDF, Studio Photo, Dessin, Vidéo, Traducteur, Finder/Explorateur, Navigateur, Notes, Photos, Musique, Calendrier, Rappels, Météo, Horloge, Calculatrice, Portefeuille, Shop et Réglages.
- Les fonctions historiques, les formats, le Pack, les widgets, les préférences et les applications installées sont conservés. Les améliorations V40 sont transversales ; cette livraison ne prétend pas ajouter les fonctions complètes d’Excel, PowerPoint ou de logiciels natifs macOS.

## Données, comptes et sécurité

- Firebase Authentication Google multi-utilisateur conservé.
- Données Firestore isolées sous `users/{uid}` ; les écritures de fichiers ciblent les collections de l’utilisateur connecté.
- Google Drive personnel avec le scope OAuth `drive.file` uniquement. La connexion vérifie que le compte Drive autorisé correspond au compte Firebase avant de poursuivre.
- Les configurations publiques Firebase et le Client ID Drive sont conservés à l’identique depuis l’archive V39 ; ils ne sont pas remplacés par des placeholders.
- `firestore.rules`, `storage.rules`, l’authentification, les fonds/crédits, les notices, `privacy.html`, la PWA, le Shop, le Pack et les préférences sont conservés.
- Aucun secret client, compte de service, nouveau scope OAuth, service Blaze, plan payant ou paiement n’est ajouté.
- Compte de gestion déclaré pour le projet : `gabrielpezzoli03@gmail.com`. Les contrôles d’administration côté serveur restent dépendants des règles et des services déjà configurés ; cette livraison statique n’ajoute pas de rôle administrateur Firebase privilégié.

## Dépendances et licences

Les nouveaux fichiers V40 sont du code original et n’ajoutent aucune bibliothèque de production. Les fonctions V40 utilisent des API natives (Web Crypto, URL, Fetch, Pointer Events, MutationObserver, CSS). Les bibliothèques du Pack déjà présentes (SheetJS, Mammoth, docx, PptxGenJS, PDF.js, pdf-lib, html2canvas) restent chargées à la demande dans les applications qui en ont besoin. Le SDK Firebase et les services MyMemory / Open-Meteo demeurent des intégrations historiques.

La recherche encyclopédique V40 transmet la requête à l’API Wikipédia en français : <https://www.mediawiki.org/wiki/API:Search>. Les polices historiques peuvent se charger depuis Google Fonts. Les fournisseurs externes conservent leurs propres conditions et politiques. Voir `THIRD_PARTY_NOTICES.md` pour les licences et crédits, et `privacy.html` pour les flux de données.

## Limites honnêtes

- Aucun test de connexion OAuth réel, de deux comptes Google distincts ou de synchronisation Drive/Firestore de production ne peut être simulé sans comptes autorisés et accès au projet distant.
- La récupération Google doit être testée dans le domaine de production et le navigateur utilisés par Gabriel ; les restrictions de popup, les paramètres Firebase Auth et l’état de session Google dépendent de l’environnement.
- Le navigateur intégré ne peut pas afficher les sites interdisant les iframes ou nécessitant des API navigateur indisponibles. L’ouverture externe est le repli prévu.
- La recherche intégrée fournit des résultats encyclopédiques Wikipédia uniquement. Les recherches Google s’ouvrent hors de l’OS.
- Le dépôt vers la Corbeille est transactionnel côté interface et tente un rollback. Si Drive et Firestore sont tous deux indisponibles au même moment, le portail ne peut pas garantir la restauration distante ; le message d’erreur le signale.
- Finder/Explorateur ne parcourt pas le disque complet de l’ordinateur : il affiche les fichiers enregistrés dans l’espace Jacopo OS et les fichiers Drive accessibles au scope accordé.
- Studio Photo et Dessin exportent des images ; Vidéo dépend des formats et codecs du navigateur ; les fonctions du Pack restent limitées aux formats et capacités explicitement pris en charge par les éditeurs Jacopo.
- Le style est une interface web inspirée de macOS Golden Gate, pas macOS natif et pas une copie exhaustive de ses API ou de ses applications.

## Auto-contrôle V40

Les résultats réellement obtenus, commandes, nombre de fichiers, empreintes et éventuels échecs sont dans `V40_CHECKLIST.md`. L’inventaire exhaustif et les SHA-256 sont dans `V40_FILE_MANIFEST.txt`.

Commandes de contrôle à relancer depuis la racine :

```bash
node --test tests/*.test.mjs
find . -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
```

Les tests V40 ciblent explicitement : le hachage PBKDF2 historique, les mauvais mots de passe, les domaines Google interdits aux iframes, la résolution de la barre d’adresse, le mapping des logos, les états de dépôt/rollback Drive et Firestore, le câblage du formulaire et les versions de cache. Le résultat des tests d’intégration de production reste à confirmer après publication.
