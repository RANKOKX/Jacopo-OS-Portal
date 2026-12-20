# Jacopo OS Portal V40 — auto-contrôle, limites et tests

Date de préparation : 20 décembre 2026. Base : `jacopo-os-portal-v39-current.zip` fournie dans la conversation.

## Correctifs inspectés

- [x] Le flux de déverrouillage actif est remplacé par le formulaire `#v40-unlock-form`.
- [x] Un unique gestionnaire `submit` V40 ; aucun écouteur clavier Entrée ni `requestSubmit()` dans ce flux.
- [x] Vérification PBKDF2-SHA-256 avec les champs historiques `salt`, `hash` et `iterations`, et enregistrement legacy sans `version` accepté.
- [x] Anti-double soumission pour changement et retrait du mot de passe.
- [x] Récupération Google via le flux de re-authentification Firebase existant et comparaison UID.
- [x] Dépôt du bureau par Pointer Events, détection de cible `elementFromPoint`, surbrillance du Dock et annulation hors cible.
- [x] Corbeille optimiste, suppression bureau et synchronisation Drive/Firestore, rollback local si la requête échoue.
- [x] 21 identifiants du catalogue et leurs mappings SVG physiques vérifiés par test.
- [x] Google et domaines associés refusés avant la création d’une iframe dans le renderer V40.
- [x] L’onglet par défaut est vide ; les recherches encyclopédiques utilisent Wikipédia et les moteurs externes s’ouvrent hors de l’iframe.
- [x] Dock ancré en bas dans les préférences et le style V40.
- [x] Cache `jacopo-os-v40-shell` et versions de ressources `v=40.0`.

## Résultats automatisés

> Section mise à jour après exécution des commandes dans cette archive. Les contrôles réels ne remplacent pas une validation OAuth/Drive en production.

| Contrôle | Commande ou méthode | Résultat |
|---|---|---|
| JavaScript / modules | `node --check` sur chaque fichier `.js` et `.mjs` | **71/71 réussis**, aucune erreur |
| Tests Node historiques + V40 | `node --test tests/*.test.mjs` | **637/637 réussis**, 0 échec, 0 ignoré |
| Déverrouillage | Tests exécutant le `v40Unlock()` livré avec WebCrypto | Mauvais mot de passe refusé ; bon accepté ; anti-double vérification validé |
| Compatibilité PBKDF2 | Génération et vérification réelles de hashes SHA-256 + enregistrements V8 legacy | Réussis (y compris les champs `saltBase64` / `hashBase64` / `rounds`) |
| Corbeille | Tests de transaction optimiste et rollback | Disparition locale immédiate, appels Drive/Firestore vérifiés, rollback testé |
| Icônes | Vérification du mapping et lecture du contenu SVG | **25/25 fichiers résolus**, dont les 21 applications du catalogue |
| CSS | Parse PostCSS de chaque fichier `.css` | **33/33 réussis**, aucune erreur |
| Références locales PWA | Audit des entrées du Service Worker | **158/158 présentes**, aucun doublon |
| Littéraux `\n` V40 | Recherche dans les nouveaux modules et tests V40 | Aucun littéral `\n` détecté |
| Configurations et règles | SHA-256 contre la V39 fournie | Firebase, Drive, `firestore.rules`, `storage.rules` : identiques |
| Démarrage Chromium | `chromium --headless ... --dump-dom` sur serveur local | **Non validé** : Chromium n’a pas produit de DOM dans l’environnement isolé et a expiré ; ne pas assimiler aux tests Node |
| Archive | `unzip -t Jacopo-OS-Portal-V40.zip` | **OK** — archive finale : 201 fichiers, aucun enregistrement ZIP corrompu |
| Intégrité des fichiers | Comparaison V39 / V40 | 6 fichiers ajoutés (inventaire inclus), 14 modifiés, 181 inchangés, aucun supprimé |

## Résultat de test manuel simulé et limites techniques

Le module `v40Unlock()` réel de `app.js` a été exécuté dans un petit contexte DOM simulé : la mauvaise valeur ne déverrouille pas, le bon mot de passe avec un vérificateur PBKDF2 généré via WebCrypto déverrouille, l’overlay devient non-interactif pendant sa fermeture, et deux appels concurrents ne déclenchent qu’une seule vérification. Le code du formulaire natif unique et l’absence de second gestionnaire clavier sont également contrôlés statiquement.

Le dépôt à la corbeille est testé sur le moteur de transaction partagé : retrait immédiat, confirmation Drive et Firestore, rétablissement après échec Firestore et refus sans jeton Drive. Le mapping de chaque application est lu depuis le catalogue et les SVG sont réellement ouverts et vérifiés comme SVG.

**Ce qui n’a pas été certifié graphiquement :** Chromium a été lancé en mode headless depuis le serveur local mais n’a pas produit le DOM avant expiration dans cet environnement. Il n’y a donc pas de capture, de validation visuelle interactive, ni de preuve de fonctionnement sur le Mac de Gabriel dans ce rapport.

## Limites non simulables ici

- Connexion réelle à Google/Firebase, re-authentification popup, création/suppression Drive et synchro Firestore sur le projet distant.
- Isolation réelle des comptes à tester avec deux comptes distincts.
- Navigateurs tiers bloquant les iframes : les politiques CSP/X-Frame-Options sont imposées par chaque site et peuvent changer.
- Bouton « Ouvrir dans Chrome » : un site web ne peut ouvrir que le navigateur par défaut, pas imposer Chrome à tous les systèmes.
- Qualité visuelle sur l’écran exact de Gabriel, sur macOS/Chrome et autres dimensions. Un contrôle headless n’équivaut pas à une validation sur son appareil.

## Tests prioritaires après déploiement

1. Définir un nouveau mot de passe, verrouiller, vérifier l’ouverture au clic et avec Entrée, puis essayer un mauvais mot de passe.
2. Changer le mot de passe, le retirer, recharger avec l’option de verrouillage au démarrage puis vérifier le bouton de reprise sans mot de passe.
3. Vérifier une ancienne installation avec un hash PBKDF2 V8 ; si le hash est réellement corrompu, tester « Récupérer l’accès avec Google » avec le même compte Firebase.
4. Glisser un fichier local Jacopo OS du bureau sur la Corbeille du Dock ; il doit disparaître immédiatement et rester supprimé après retour de Firestore. Couper temporairement la connexion pour vérifier le rollback visuel.
5. Déposer un fichier image/audio/texte sur Photos, Musique, Notes et Navigateur depuis le Dock, puis relâcher à côté du Dock pour vérifier l’annulation.
6. Vérifier les SVG dans le bureau, Dock, Launchpad, Spotlight, Shop, fenêtres et Stage Manager ; vérifier également que la Corbeille possède son SVG.
7. Ouvrir le Navigateur, saisir `google.com` et lancer une recherche. Aucune iframe Google ne doit être créée ; Google et DuckDuckGo doivent s’ouvrir dans le navigateur par défaut. Faire une recherche simple et cliquer un résultat Wikipédia.
8. Avec deux comptes Google distincts, vérifier isolation Firestore, compte Drive correspondant et création/déplacement d’un fichier dans le Drive autorisé.
9. Tester le mode clair, le mode sombre, contraste élevé, réduction des animations, fenêtres redimensionnées et Dock fixe en bas.
