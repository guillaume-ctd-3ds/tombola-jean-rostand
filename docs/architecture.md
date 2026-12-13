# Architecture 1.2.0

## Réserve et roue

js/lottery.js crée une réserve de longueur total avec prizes valeurs vraies. Fisher-Yates choisit à chaque indice décroissant i un partenaire uniforme parmi 0 à i. Les entiers de 32 bits proviennent de Web Crypto. Pour n possibilités, les valeurs à partir de 2³² − (2³² modulo n) sont rejetées avant réduction modulo n. Aucun tirage de cadeau distinct.

La réserve est préparée à la première autorisation ou au premier lancement rapide. Le nombre de lignes du journal sert de position. La fraction angulaire gagnante avant lancement est le nombre de gains restants divisé par le nombre de tours restants. js/wheel.js répartit ces fractions sur le disque Canvas de 800 × 800. Pour un secteur correspondant au résultat, le centre à une fraction c de tour depuis midi revient au pointeur après une rotation de 2π(7 − c). Le numéro interne choisit uniquement le secteur visuel. Le temps normalisé t suit la courbe 3t² − 2t³. requestAnimationFrame suspend les rotations en arrière-plan.

## Transactions

Le schéma 3 utilise rostand.v3.reel et rostand.v3.demo. La préférence rostand.mode facilite le retour à l’application autonome. js/storage.js travaille sur une copie, valide la cohérence, vérifie le dernier état connu puis écrit et relit le document complet.

- L’autorisation enregistre la réserve et paid. Aucune ligne ni recette avant le lancement.
- Le lancement consomme paid, ajoute la ligne numérotée, calcule le cumul et fixe pending dans la même écriture avant animation. En mode rapide, le lancement vaut autorisation.
- La reprise affiche la dernière ligne lorsque pending est vrai. Participant suivant efface uniquement cette attente.
- Une fois tous les gains utilisés, le moteur refuse autorisation et lancement. Les pertes futures restent inutilisées. À pleine capacité, closed passe automatiquement à vrai. La clôture manuelle ne consomme aucun résultat.

Le prix est stocké en centimes entiers. Chaque ligne conserve id, date en millisecondes, amount, result et revenue. La validation recoupe chaque ligne avec son rang, le prix et la réserve. Le prix, le cadeau, la capacité et la répartition restent verrouillés. Toute sauvegarde porte son mode et la restauration exige le mode correspondant.

Les clés v2 restent en place comme archives. La migration reprend les réglages compatibles, la capacité hors exclusions et le nombre de lots configurés. Le titre standard est actualisé. Les anciens résultats, montants, numéros, cadeaux individuels et transactions en attente ne sont pas repris.

## Exploitation

js/app.js orchestre la roue et les états de l’écran. js/effects.js synthétise les sons après interaction et limite les confettis à 75 particules. js/admin.js regroupe réglages, suivi et simulation. js/export.js produit le CSV UTF-8 avec BOM, séparateur point-virgule et guillemets doublés. Le JSON encapsule l’état UTF-8 en Base64 pour éviter la lecture directe des prochains résultats lors de la copie. Cet encodage est réversible. L’organisateur doit garder le contrôle du stockage et des sauvegardes.

sw.js précharge les ressources dans un cache nommé par portée et version. L’indicateur repose sur la vérification des entrées par le contrôleur. Aucun appel à skipWaiting. La nouvelle version attend la fermeture des clients actifs. Une mise à jour peut s’activer entre deux ouvertures.

Les événements de stockage et les vérifications avant écriture limitent les conflits sans verrou atomique entre fenêtres. Une seule instance par origine doit être utilisée. Le plafond de 10 000 tours est technique. Les grandes réserves augmentent les coûts de sauvegarde et les proportions extrêmes rendent les secteurs étroits difficiles à lire.
