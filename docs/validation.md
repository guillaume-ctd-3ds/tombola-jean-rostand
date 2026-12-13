# Rapport de validation · 1.2.0 · 13 décembre 2026

## Livraison

L’application conserve le décor, les sons et les animations. Elle utilise une seule roue et une autorisation par paiement physique. Les recettes sont théoriques. Les anciennes archives ZIP sont conservées séparément.

| Fichiers | Évolution |
| --- | --- |
| index.html, css/main.css, manifest.json | Écran unique agrandi, prix, paiement et compteurs |
| js/lottery.js, js/storage.js | Réserve, paiement, journal, montants, reprise et migration |
| js/app.js, js/wheel.js | Rotation unique, résultats, arrêt et bilan |
| js/admin.js, js/export.js | Réglages, simulation, statistiques, archives et exports |
| sw.js | Cache 1.2.0 |
| tests/core.js, tests/statistics.js, tests/ui.js | Moteur, réserves et parcours navigateur |
| README.md, docs/*.md, CHANGELOG.md, LICENSE | Documentation et numéro de version |

## Tests automatisés

| Contrôle | Résultat |
| --- | --- |
| Analyse Acorn en syntaxe ES5 des scripts du navigateur et du service worker | Conforme |
| node tests/core.js | 8 groupes réussis |
| node tests/statistics.js | 10 000 réserves conformes |
| Chromium et WebKit modernes sous Linux | Parcours hors connexion réussis |
| Safari 12 sur iPad mini 2 | Recette 1.2.0 à effectuer |

Le moteur est vérifié sur le rejet des valeurs excédentaires, les choix de Fisher-Yates à trois éléments, l’absence de Web Crypto, les proportions et angles de 0 à 100 %, les doubles actions, la reprise, les erreurs de stockage, les conflits, les réglages verrouillés, les sauvegardes et les exports. Une réserve contrôlée avec le dernier gain en position 50 donne 50 tours, 10 gains, 40 pertes et 100 € théoriques. Une autre avec un seul gain au premier tour bloque les deux tours restants, y compris en mode rapide.

Playwright contrôle la roue unique, l’absence de saisie, le paysage 1024 × 768 et les largeurs de 390 et 768 pixels en portrait. Le scénario valide hors connexion le rechargement après paiement, la sauvegarde pendant la rotation, les doubles clics, les deux résultats, la restauration JSON, l’isolation de la démonstration, l’archive et la migration d’une session 1.1.0 simulée, la suspension, le CSV et la clôture automatique. Les durées sont raccourcies et certaines réserves imposées uniquement dans les profils temporaires de test.

## Simulation des réserves

Chaque réserve de 50 résultats contient exactement 10 gains et 40 pertes. Les 500 000 positions examinées sont des résultats préparés. Le parcours payant s’arrête au dernier gain, même si des pertes restent dans la réserve. Il ne garantit donc pas les 100 € de recettes.

| Positions | Nombre de gains par position sur 10 000 réserves |
| --- | --- |
| 1 à 10 | 1935, 1998, 1960, 2013, 1936, 1995, 2016, 2023, 2000, 2016 |
| 11 à 20 | 2035, 2009, 1985, 2009, 2057, 2043, 2013, 2047, 2090, 2050 |
| 21 à 30 | 2013, 1997, 1972, 1950, 1977, 1969, 1992, 1993, 2027, 2059 |
| 31 à 40 | 1993, 2017, 1952, 1993, 1982, 1959, 1987, 1925, 1944, 2019 |
| 41 à 50 | 1971, 1988, 2014, 2038, 1983, 2052, 1977, 1963, 2076, 1988 |

Les dix premières positions atteignent 19,892 % en moyenne et les quarante suivantes 20,027 %. Les fréquences par position vont de 19,25 % à 20,90 %. Pour une position donnée, l’espérance est de 2 000 gains et l’écart-type de 40. Le maximum observé est de 2,25 écarts-types pour un seuil d’alerte fixé à cinq. Cette série ne montre pas d’avantage manifeste pour les premières positions. Les chiffres varient à chaque exécution.

## Limites

Les tests sous WebKit moderne ne valident pas Safari 12. Les premiers essais matériels de la 1.1.0 ne couvrent pas les nouveaux écrans. Vérifier la fluidité, le tactile, le son, les téléchargements et le cache après redémarrage avec la [recette sur appareil](installation-ipad.md). Consulter la [procédure de migration](../README.md) avant déploiement.
