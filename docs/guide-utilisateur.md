# Guide de la roue de Noël

## Préparer le stand

Dans l’engrenage, choisir Mode démonstration. Vérifier le bandeau jaune. Tester les deux issues et la remise à zéro. « Simuler jusqu’au dernier gain » termine la démonstration en respectant l’arrêt des ventes. Les montants simulés restent séparés du réel.

Revenir au réel. Dans Participations et cadeau, régler le prix en euros, le nombre maximal de tours, le nombre de gains et éventuellement le nom du cadeau commun. Prévoir un cadeau par gain. La chance initiale et le maximum théorique se recalculent pendant la saisie. Dans Affichage et son, régler l’école, le titre, le thème, la durée de rotation, le volume, les confettis, les compteurs et la probabilité publique.

Enregistrer avant de changer de mode, d’exporter ou de simuler. Fermer abandonne les modifications du formulaire. Le premier paiement validé verrouille prix, capacité, gains et cadeau. En mode rapide, le verrouillage intervient au premier lancement.

## Accueillir un enfant

1. Vérifier que les ventes restent ouvertes et qu’aucun tour n’est déjà autorisé.
2. Recevoir le paiement physique puis toucher « Paiement reçu ». Une coche indique que le tour est autorisé. Le bouton principal devient actif.
3. Laisser l’enfant toucher « Tourner la roue ». Une seule rotation est possible. Le journal et les recettes sont enregistrés avant le mouvement.
4. Si l’enfant gagne, remettre le cadeau. Toucher « Participant suivant » après lecture du résultat.
5. Au dernier cadeau, cesser les encaissements même si des tours restent prévus. La session est suspendue et peut être clôturée après confirmation. Le dernier tour prévu entraîne une clôture automatique.

Le mode rapide désactive « Exiger Paiement reçu avant chaque tour ». L’organisateur doit toujours encaisser lui-même avant de laisser tourner. Chaque lancement est alors comptabilisé au prix configuré. Cette option ne permet pas de continuer après épuisement des cadeaux.

## Suivi et interruptions

L’administration affiche l’avancement, les résultats et les recettes théoriques. Un tour autorisé mais pas encore lancé n’entre pas dans le cumul. Chaque gain compte comme un cadeau distribué. Vérifier séparément le stock et la caisse. L’historique attribue un numéro interne à chaque tour et propose les filtres gagnants et perdants. Le cumul de chaque ligne reste celui de la session entière.

Après interruption, rouvrir depuis le point d’entrée habituel et vérifier le mode. Si le paiement a été validé, le tour reste disponible sans nouvel encaissement. Si la rotation avait commencé, le résultat est réaffiché. Ne pas faire payer deux fois. En cas d’erreur de sauvegarde, suspendre l’encaissement, vérifier l’espace disponible et fermer les autres fenêtres sans supprimer les données.

Pour arrêter plus tôt, terminer le tour autorisé puis choisir « Clôturer la session ». Lire les effectifs restants avant confirmation. Les tours non effectués ne produisent aucune recette.

## Archives et prochaine fête

Exporter régulièrement le JSON hors du navigateur. Le CSV s’ouvre avec un séparateur point-virgule et des montants en euros à virgule décimale. Les heures CSV sont en UTC. Sur Safari ancien, utiliser Sélectionner puis Copier et conserver le texte complet dans Notes.

Pour restaurer, choisir un fichier ou coller le JSON 1.2.0 dans son mode d’origine et confirmer. L’état remplacé devient la copie précédente. Une sauvegarde ancienne peut rétablir un tour déjà payé ou perdre des tours récents. Comparer l’historique avec les opérations physiques avant de reprendre. Les archives 1.1.0 restent réservées à la version précédente.

Pour une nouvelle fête, conserver les exports, réinitialiser la session concernée avec confirmation, puis choisir le thème et les règles. Une réinitialisation remet les valeurs initiales. Conserver les sauvegardes sous le contrôle de l’organisateur.
