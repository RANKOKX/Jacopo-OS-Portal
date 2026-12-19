# Jacopo OS Portal — V2

Un bureau web personnel statique, en français, construit en HTML/CSS/JavaScript vanilla et Firebase Web SDK modulaire. Le projet est conçu pour GitHub Pages : aucun serveur applicatif et aucune étape de compilation.

## Architecture

- `index.html` : écrans de démarrage et de connexion, barre de menu, bureau, Dock et panneaux globaux.
- `styles.css` : interface vitrée, fenêtres, icônes de bureau déplaçables, explorateur et navigateur multi-onglets.
- `app.js` : authentification, revendication du propriétaire, applications, Firestore, Storage et interactions.
- `firebase-config.js` : configuration publique Firebase à compléter (valeurs `À REMPLIR`).
- `firestore.rules` et `storage.rules` : contrôle d'accès fondé sur le document unique `system/owner`.
- `README.md` : installation, sécurité, publication et vérifications.

Les métadonnées sont stockées sous `users/{uid}/items`, les préférences sous `users/{uid}/settings/preferences` et les favoris sous `users/{uid}/bookmarks`. Les binaires sont stockés sous `users/{uid}/...` dans Firebase Storage. Les collections sont suivies avec `onSnapshot`.

## Fonctionnalités V2

- Authentification Google par popup et revendication initiale du propriétaire ; les autres comptes sont refusés.
- Bureau avec sélection simple, ouverture au double-clic, menu contextuel et glisser-déposer des raccourcis et fichiers. Les positions des applications sont sauvegardées dans `settings/preferences.desktopPositions`, celles des fichiers dans `items.desktopPosition` ; les snapshots Firestore les répercutent sur les autres appareils.
- Dock avec indicateurs d'applications ouvertes ; fenêtres déplaçables, redimensionnables, minimisables, maximisables et fermables.
- Explorateur : navigation par dossiers et fil d'Ariane, recherche, tri par nom/date/type, affichage grille/liste, création, renommage, déplacement, import Storage, téléchargement, corbeille et restauration.
- Bloc-notes : plusieurs notes, compteur de mots/caractères et sauvegarde automatique différée. Les fichiers texte importés jusqu'à 700 Ko sont aussi indexés dans Firestore pour être ouverts et modifiés dans le Bloc-notes.
- Photos : import, galerie, visionneuse, navigation, zoom, téléchargement, suppression via corbeille et fond d'écran personnel.
- Musique : bibliothèque audio, lecture, pause, précédent/suivant, volume, progression, aléatoire et répétition. La lecture continue lorsque la fenêtre est minimisée.
- Navigateur multi-onglets : création/fermeture/sélection des onglets, URL et titre par onglet (titre de page accessible, sinon domaine), historique retour/avance indépendant, rechargement, accueil, favoris synchronisés et ouverture dans le navigateur externe.
- Réglages : profil, déconnexion, thème, fonds d'écran, taille du Dock, sons, état Firebase et export JSON.
- Menus de la barre supérieure, recherche globale, notifications et raccourcis clavier.
- Données d'accueil créées uniquement au premier lancement lorsque la collection d'éléments est vide.

## Limites honnêtes et points à tester

1. **Navigateur / Chrome** : une page web ne peut pas embarquer le vrai Chrome, réutiliser sa session, ni contourner les en-têtes `X-Frame-Options` / `Content-Security-Policy`. Le navigateur intégré utilise une iframe sandboxée. Le bouton externe ouvre l'URL dans le navigateur par défaut du système ; une page web ne peut pas forcer l'application Chrome. Un site peut bloquer l'iframe sans fournir de signal fiable à la page : le bandeau d'ouverture externe reste donc visible en permanence, plutôt que de prétendre détecter automatiquement tous les blocages.
2. **Onglets** : les URL, titres dérivés du domaine et historiques sont conservés par onglet pendant la session de la page. Les onglets ne sont pas persistés dans Firestore et leur contenu iframe peut être rechargé lorsqu'on change d'onglet.
3. **Storage** : les transferts nécessitent l'activation de Firebase Storage, un bucket valide, les règles publiées et une configuration de facturation conforme aux exigences Firebase du moment. Sans Storage, les notes et réglages Firestore peuvent fonctionner, mais l'envoi de binaires n'est pas disponible.
4. **Fichiers texte** : le contenu texte est également conservé dans Firestore uniquement pour les fichiers importés d'au plus 700 Ko afin de permettre l'édition dans le Bloc-notes. Les fichiers plus volumineux restent téléchargeables depuis Storage mais ne sont pas chargés dans l'éditeur.
5. **Propriété** : la première création valide de `system/owner` gagne. Effectuez la première connexion avec le compte Google souhaité comme propriétaire. Le document est ensuite immuable via les règles. Une revendication par le mauvais compte nécessite une intervention administrative contrôlée dans Firebase Console.
6. **Conflits de notes** : un snapshot distant ne remplace pas le texte actuellement en cours de saisie. Les changements distants sont visibles dans la liste et au prochain affichage/sélection. Ce n'est pas un éditeur collaboratif caractère par caractère : deux modifications simultanées peuvent encore aboutir à une dernière sauvegarde gagnante.
7. **Corbeille** : déplacer un élément dans la corbeille conserve son binaire. La suppression définitive supprime le document Firestore et tente de supprimer le binaire Storage associé.
8. **Synchronisation des positions** : les positions sont enregistrées après le relâchement du pointeur. Si deux appareils déplacent simultanément la même icône, la dernière écriture Firestore reçue gagne.
9. **Vérification** : la syntaxe JavaScript est contrôlée avec `node --check`. La connexion Google, les règles, les transferts et la synchronisation multi-appareils doivent être testés sur le vrai projet Firebase après configuration ; ils ne peuvent pas être certifiés hors de ce projet.
10. **Responsive** : la conception reste prioritairement destinée aux ordinateurs. La mise en page s'adapte aux écrans étroits sans constituer une application mobile complète.

---

# Installation Firebase et GitHub Pages

## 1. Créer le projet Firebase

1. Ouvrez [Firebase Console](https://console.firebase.google.com/).
2. Cliquez sur **Ajouter un projet** et choisissez un identifiant, par exemple `jacopo-os-portal`.
3. Suivez l'assistant. Google Analytics est facultatif pour ce projet.
4. Dans **Paramètres du projet > Général > Vos applications**, cliquez sur l'icône Web `</>`.
5. Donnez un nom à l'application, par exemple `Jacopo OS Portal`, puis enregistrez-la.
6. Firebase affiche un objet de configuration Web. Copiez les valeurs `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId` et `appId`.

## 2. Compléter la configuration du site

Ouvrez `firebase-config.js` et remplacez chaque valeur `À REMPLIR` par la valeur correspondante de l'application Web Firebase. Exemple de forme (valeurs fictives, ne pas recopier) :

```js
export const firebaseConfig = {
  apiKey: "AIza...valeur-publique-du-projet",
  authDomain: "mon-projet.firebaseapp.com",
  projectId: "mon-projet",
  storageBucket: "mon-projet.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

Ces champs sont la configuration publique du client Firebase, pas des mots de passe. Ne placez jamais de clé privée de compte de service, de secret serveur ou de mot de passe dans le dépôt.

## 3. Activer Google Authentication

1. Firebase Console > **Authentication** > **Commencer**.
2. Ouvrez **Sign-in method** / **Mode de connexion**.
3. Activez **Google**, choisissez l'adresse d'assistance du projet et enregistrez.
4. Dans **Authentication > Settings > Authorized domains**, ajoutez le domaine exact de publication GitHub Pages, par exemple `VOTRE-UTILISATEUR.github.io` (sans `https://`, sans chemin `/Jacopo-OS-Portal`).
5. Pour les tests locaux, ajoutez également `localhost` si nécessaire.

## 4. Créer Firestore

1. Firebase Console > **Firestore Database** > **Créer une base de données**.
2. Choisissez le mode de production.
3. Sélectionnez une région proche de votre utilisation ; le choix de région ne pourra pas être modifié simplement après création.
4. Une fois la base créée, ouvrez l'onglet **Règles**.
5. Remplacez les règles présentes par le contenu complet de `firestore.rules`, puis cliquez sur **Publier**.

Aucune collection n'a besoin d'être créée manuellement. Le site crée `system/owner`, `users/{uid}/items`, `users/{uid}/settings/preferences` et `users/{uid}/bookmarks` au fil de son initialisation et de son utilisation.

## 5. Activer Firebase Storage

1. Firebase Console > **Storage** > **Commencer**.
2. Suivez l'assistant et choisissez la région proposée/appropriée.
3. Ouvrez **Storage > Règles**.
4. Remplacez les règles par le contenu complet de `storage.rules`, puis cliquez sur **Publier**.
5. Vérifiez que `storageBucket` dans `firebase-config.js` correspond exactement au bucket affiché dans Firebase.

Les règles de ce projet limitent chaque objet à moins de 100 Mio. Ajustez cette limite dans `storage.rules` si votre usage le nécessite, en gardant à l'esprit les limites et coûts du service.

## 6. Première connexion : revendiquer le propriétaire

1. Publiez le site ou testez-le sur un domaine autorisé.
2. Ouvrez le portail dans une fenêtre privée ou déconnectez tout compte Google qui ne doit pas être propriétaire.
3. Cliquez sur **Continuer avec Google** et choisissez le compte qui doit être l'unique propriétaire.
4. Au premier accès, le portail tente de créer `system/owner` avec le champ `uid` de ce compte. La règle Firestore n'autorise cette création que si le document n'existe pas déjà.
5. Dans Firebase Console > Firestore > Données, vérifiez que `system/owner.uid` correspond à l'UID affiché dans Authentication > Users.
6. Le portail initialise ensuite les dossiers, la note de bienvenue et les réglages par défaut.
7. Testez une connexion avec un autre compte Google : il doit être refusé et ne doit pas pouvoir lire les données.

**Important :** ne laissez pas une autre personne effectuer la première connexion avant vous. Si le mauvais compte revendique le portail, ne supprimez pas simplement le document à l'aveugle. Vérifiez les données, puis faites une procédure de transfert contrôlée depuis la console Firebase en adaptant temporairement les règles si nécessaire. Les règles livrées interdisent intentionnellement toute modification/suppression du propriétaire par le client.

## 7. Publier sur GitHub Pages

1. Créez un dépôt GitHub nommé exactement `Jacopo-OS-Portal`.
2. Placez les sept fichiers à la racine du dépôt :
   - `index.html`
   - `styles.css`
   - `app.js`
   - `firebase-config.js`
   - `firestore.rules`
   - `storage.rules`
   - `README.md`
3. Faites un commit et poussez les fichiers sur la branche `main`.
4. GitHub > dépôt > **Settings > Pages**.
5. Dans **Build and deployment**, choisissez **Deploy from a branch**.
6. Choisissez `main` et le dossier `/ (root)`, puis cliquez **Save**.
7. Attendez la publication. L'adresse sera généralement `https://VOTRE-UTILISATEUR.github.io/Jacopo-OS-Portal/`.
8. Ajoutez `VOTRE-UTILISATEUR.github.io` dans les domaines autorisés Firebase Authentication (étape 3).
9. Rechargez le site. Les modules JavaScript Firebase doivent être servis en HTTPS par GitHub Pages.

## 8. Checklist de vérification

- [ ] Les six champs de `firebase-config.js` sont remplis avec le même projet Firebase.
- [ ] Google Authentication est activé.
- [ ] Le domaine `VOTRE-UTILISATEUR.github.io` est autorisé.
- [ ] Firestore est créé et `firestore.rules` est publié.
- [ ] Storage est activé, le bucket correspond à la configuration et `storage.rules` est publié.
- [ ] La première connexion est faite avec le compte propriétaire prévu.
- [ ] `system/owner.uid` correspond à l'UID du propriétaire.
- [ ] Les dossiers et la note de bienvenue apparaissent au premier lancement.
- [ ] Une note créée/modifiée sur un premier navigateur apparaît sur un second navigateur connecté au même compte.
- [ ] Un dossier peut être créé, renommé, déplacé sur le bureau, placé dans la corbeille puis restauré.
- [ ] Une icône du bureau peut être sélectionnée, déplacée à la souris, puis retrouver la même position après rechargement et sur un second appareil.
- [ ] Le navigateur peut ouvrir plusieurs onglets, conserver un historique distinct par onglet, fermer un onglet et charger un favori.
- [ ] L’explorateur passe de la grille à la liste et trie par nom, date et type.
- [ ] Un fichier image et un fichier audio peuvent être envoyés, affichés/lus et téléchargés.
- [ ] Un autre compte Google ne peut pas accéder au bureau privé.
- [ ] Un site autorisant les iframes s'affiche ; un site qui les bloque peut être ouvert dans un nouvel onglet.
- [ ] L'export JSON fonctionne et n'est pas présenté comme une sauvegarde des binaires.

## Dépannage

- **`auth/unauthorized-domain`** : ajoutez le domaine GitHub Pages exact dans Authentication > Settings > Authorized domains.
- **`permission-denied`** : vérifiez `system/owner`, les règles Firestore publiées et que vous êtes connecté au compte propriétaire.
- **Erreur Storage** : vérifiez l'activation du bucket, `storageBucket`, les règles Storage et la taille du fichier.
- **Page blanche / import bloqué** : ouvrez la console développeur, vérifiez les erreurs de module et assurez-vous que les fichiers sont à la racine et servis en HTTPS.
- **Pas de synchronisation** : vérifiez que les deux appareils utilisent le même compte Google et le même projet Firebase.
