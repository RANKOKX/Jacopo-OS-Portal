# Jacopo OS Portal V30 — checklist de livraison et d’auto-contrôle

## Résumé

- Version : `30.0.0`
- Base : archive V29 fournie (`jacopo-os-portal-v29-current.zip`)
- Fichiers V29 : 138
- Fichiers V30 : 143
- Ajouts : 5
- Modifications : 9
- Fichiers supprimés : 0
- Fichiers V29 inchangés : 129
- Cache Service Worker : `jacopo-os-v30-shell`
- Ressources actives : `v=30.0`

## Nouveautés fonctionnelles

Quatre fonctions de dates et jours ouvrés sont ajoutées au moteur du Tableur :

| Jacopo | Excel |
|---|---|
| `FIN.MOIS` | `EOMONTH` |
| `MOIS.DECALER` | `EDATE` |
| `NB.JOURS.OUVRES` | `NETWORKDAYS` |
| `JOUR.OUVRE` | `WORKDAY` |

L’intégration couvre l’évaluation des formules, les références de cellules, les cellules contenant des formules, les plages de jours fériés, les formules imbriquées, le Guide formules, la conversion XLSX et l’affichage des dates sérielles avec le format de cellule Date.

## Fichiers ajoutés

```text
V30_CHECKLIST.md
V30_FILE_MANIFEST.txt
assets/v30-golden-gate.css
assets/v30-workspace.js
tests/v30-workspace.test.mjs
```

## Fichiers modifiés

```text
README.md
THIRD_PARTY_NOTICES.md
app.js
assets/v29-workspace.js
hig-review.md
index.html
manifest.webmanifest
privacy.html
service-worker.js
```

`assets/v29-workspace.js` ne change que le paramètre de cache de sa dépendance V28, de `v=29.0` vers `v=30.0`, pour que les modules chargés par le shell utilisent tous la même version d’URL.

## Préservation

Comparaison SHA-256 avec l’archive V29 source :

- `firebase-config.js` : identique octet par octet.
- `google-drive-config.js` : identique octet par octet.
- `firestore.rules` : identique octet par octet.
- `storage.rules` : identique octet par octet.

Tous les 138 fichiers V29 sont présents dans V30. Aucun fichier n’est supprimé. Les fonds et crédits, les applications, le Shop, le Pack, les widgets, le mot de passe local, la confidentialité et les fichiers PWA sont conservés.

Aucun nouveau service payant, plan Firebase Blaze, scope Google Drive, permission OAuth, paquet externe, CDN, police ou API distante n’est ajouté. Le scope Drive reste `drive.file`. Le Dock reste fixé en bas.

## Tests automatisés

Commande exécutée depuis le projet extrait :

```sh
node --experimental-default-type=module --test tests/*.test.mjs
```

Résultat :

- 401 tests réussis.
- 0 test échoué.
- 0 test ignoré.
- 0 test annulé.
- 371 tests historiques V13–V29.
- 30 tests V30.

Les tests V30 couvrent notamment :

- `FIN.MOIS` : fin de mois, année bissextile et décalage négatif/positif.
- `MOIS.DECALER` : conservation du jour, ajustement à la fin du mois et changement d’année.
- `NB.JOURS.OUVRES` : calcul inclusif, week-ends, jours fériés, plage de cellules calculées et intervalle inversé.
- `JOUR.OUVRE` : décalages positifs/négatifs, week-ends, jours fériés, zéro jour et dépassements.
- noms anglais, imbrication, fonctions historiques, cellules calculées et références absolues.
- propagation des erreurs, références cycliques, limites de plage et arguments invalides.
- conversion des noms français vers les fonctions Excel sans modifier les textes entre guillemets.
- formatage des dates sérielles UTC et rejet des séries hors limites.

## Contrôles statiques

| Contrôle | Résultat |
|---|---:|
| `node --check` sur les scripts `.js` et `.mjs` | 43/43 |
| Analyse CSS avec tinycss2 | 23 fichiers, 0 erreur |
| Identifiants dans `index.html` | 58, 0 doublon |
| Références locales `index.html` | 34, 0 cible manquante |
| Références locales `privacy.html` | 10, 0 cible manquante |
| Imports relatifs statiques inspectés | 37, 0 cible manquante |
| Ressources Service Worker | 89, 0 doublon, 0 cible manquante |
| Requêtes HTTP HEAD locales du shell | 89/89 réponses 200 |
| Manifeste PWA | JSON valide |
| Déclarations de fonctions nommées | Aucun doublon dans un même fichier |
| `eval()` / `new Function()` dans le nouveau moteur | Aucun |
| Séquence littérale backslash-n dans les 3 nouveaux fichiers de code/style/tests | Aucune |
| SHA-256 dans le manifeste final | 142/142 vérifiées (manifeste exclu) |
| Entrées ZIP | 143 fichiers, CRC valide |

## Limites fonctionnelles

- Les dates sont des numéros de série basés sur l’époque Jacopo/Excel `1899-12-30`, avec arithmétique UTC.
- Numéros de série acceptés : `0` à `2 958 465`.
- Les dates texte ISO ne sont pas analysées par les quatre fonctions.
- `MOIS.DECALER` et `FIN.MOIS` tronquent les mois vers zéro.
- `NB.JOURS.OUVRES` compte du lundi au vendredi de façon inclusive.
- `JOUR.OUVRE` utilise un week-end fixe samedi/dimanche ; aucun mode week-end personnalisé.
- Les jours fériés se donnent dans une cellule ou une plage ; les valeurs textuelles non numériques sont ignorées et les erreurs sont propagées.
- `JOUR.OUVRE(...;0)` renvoie la date de départ inchangée, même si elle tombe un week-end.
- `NB.JOURS.OUVRES` et `JOUR.OUVRE` limitent le parcours à 1 000 000 de jours.
- Plages limitées à 250 000 cellules et profondeur de formule à 64.
- Références non contiguës, noms de plage, références inter-feuilles ou externes, macros, tableaux dynamiques et toute la grammaire Excel ne sont pas pris en charge.
- Le calendrier sériel ne reproduit pas le jour bissextile fictif d’Excel 1900.
- L’ouverture et le recalcul d’un vrai fichier XLSX dans Excel/LibreOffice doivent être testés séparément.

## Limites des validations de navigateur et de production

Une tentative Chromium headless a été lancée sur le serveur local, mais n’a pas rendu de DOM exploitable avant le délai de l’environnement (erreurs DBus/zygote et processus bloqué). Aucune validation visuelle complète n’est revendiquée.

Les tests suivants restent à effectuer après publication :

1. Authentification Google/Firebase réelle.
2. Isolation Firestore entre deux comptes distincts.
3. Création, lecture et sauvegarde Google Drive avec le scope `drive.file`.
4. Ouverture/recalcul des exports XLSX dans Excel et LibreOffice.
5. Contrôle visuel Safari, Chrome et Firefox, en modes clair/sombre et contraste forcé.
6. Mise à jour du Service Worker sur le vrai GitHub Pages et démarrage hors ligne du shell.
7. Mesures de performance et de fluidité sur appareils réels.

## Conclusion

L’archive V30 est complète, tous les fichiers V29 sont préservés, les fichiers de configuration et règles sensibles sont identiques, les 401 tests passent, les 43 scripts sont syntaxiquement valides, les 23 feuilles CSS sont analysées sans erreur et les 89 ressources du shell répondent HTTP 200 en local. Les tests navigateur visuels et les validations OAuth/cloud/XLSX en production restent distincts et ne sont pas revendiqués comme effectués.
