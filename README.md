# La roue de Noël · École Jean Rostand · 1.2.0

Application statique en français pour une kermesse. Une seule roue, un cadeau commun et un paiement physique de 2 € par participation. Aucun paiement électronique ni identifiant de participant.

La réserve initiale de 50 résultats contient exactement 10 gains et 40 pertes, mélangés avec Fisher-Yates et Web Crypto. La chance de gagner commence à 20 % puis suit la proportion de cadeaux restants parmi les tours restants. La roue représente cette proportion.

**Le dixième gain arrête immédiatement les ventes.** Les 100 € représentent le maximum théorique pour 50 tours. Si le dernier gain sort au 43ᵉ tour, la session s’arrête à 86 € et les sept résultats restants ne sont pas facturés.

## Utilisation

1. Dans les réglages, tester en mode démonstration. Le bandeau jaune doit être visible. Les historiques et les montants des deux modes sont indépendants.
2. Revenir au réel. Vérifier le prix, le nombre de participations, le nombre de gains et le stock physique. Enregistrer et exporter une sauvegarde JSON.
3. Encaisser en main propre, toucher « Paiement reçu », puis laisser l’enfant toucher « Tourner la roue ». Après le résultat, remettre le cadeau en cas de gain et toucher « Participant suivant ».
4. À la fin, exporter le CSV et le JSON. Les recettes affichées sont calculées à partir des tours enregistrés. Compter la caisse séparément.

Voir le [guide utilisateur](docs/guide-utilisateur.md) pour le mode rapide, l’historique, les sauvegardes et la clôture.

## Mise à jour depuis la version 1.1.0

Terminer la session précédente et exporter son JSON et son CSV avant de remplacer les fichiers. Garder la même adresse HTTPS et le même point d’entrée. Ne pas effacer les données du site. Fermer tous les onglets et l’application autonome, puis rouvrir en ligne. Une seconde ouverture peut être nécessaire pour activer le nouveau cache.

À la détection de la session précédente, télécharger ou copier son archive. Choisir la reprise des réglages compatibles ou les valeurs initiales et confirmer. Les archives restent dans les anciennes clés du navigateur et sont accessibles depuis les sauvegardes du mode concerné. Les anciens résultats ne créent aucune recette. Vérifier les effectifs repris et les paramètres avant le premier paiement.

## Lancement local

Depuis la racine du dossier extrait, servir les fichiers avec Python 3.

```sh
python3 -m http.server 8413 --bind 127.0.0.1
```

Ouvrir http://127.0.0.1:8413/ sur cet ordinateur. Le double-clic sur index.html ne prépare pas le cache.

## GitHub Pages et iPad

Après autorisation de publication, placer index.html, manifest.json, sw.js, .nojekyll et les dossiers assets, css et js à la racine de la branche choisie. Dans les paramètres Pages, sélectionner cette branche et sa racine. Ne pas publier de sauvegardes de session. Ouvrir https://VOTRE-COMPTE.github.io/tombola-jean-rostand/ avec la barre finale.

Dans Safari, choisir Partager puis Sur l’écran d’accueil. Ouvrir depuis l’icône, attendre « Disponible hors connexion » et effectuer la [recette sur iPad](docs/installation-ipad.md). iOS peut purger des données locales. Conserver des copies externes et utiliser une seule fenêtre sur un seul appareil.

## Tests

Avec Node.js 22 et les bibliothèques système des navigateurs, installer les outils de développement. L’application fonctionne sans ces outils.

```sh
npm install --no-save --no-package-lock acorn playwright
npx playwright install chromium webkit
node tests/core.js
node tests/statistics.js
# Laisser le serveur local ci-dessus ouvert dans un autre terminal.
node tests/ui.js
```

Les tests d’interface utilisent des profils temporaires. Voir le [rapport de validation](docs/validation.md), les [choix techniques](docs/architecture.md) et le [journal des versions](CHANGELOG.md). Les essais physiques de la 1.1.0 doivent être renouvelés sur la 1.2.0.
