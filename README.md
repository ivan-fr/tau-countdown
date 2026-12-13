# Tau Live

[![Tests](https://github.com/ivan-fr/tau-countdown/actions/workflows/test.yml/badge.svg)](https://github.com/ivan-fr/tau-countdown/actions/workflows/test.yml)

**[Ouvrir l’horloge et le compte à rebours](https://ivan-fr.github.io/tau-countdown/)**

L’horloge affiche l’année Tau et cinq groupes de trois chiffres. Les tranches rapides pTau et fTau peuvent être figées indépendamment de la session.

Dans l’en-tête, l’heure UTC et son équivalent Tau sont synchronisés à la seconde. Sur cette ligne uniquement, **1 Tau = 1 jour UTC = 86 400 s**. La fraction du jour écoulée depuis minuit est tronquée au nTau. Par exemple, **12:46:54 UTC** correspond à **532 mTau · 569 µTau · 444 nTau UTC**. Sous l’année, le cadran de l’Instant Tau rappelle son échelle annuelle, **1 Tau = 1 an · 365,2422 jours**.

## [ENIGMA](https://ivan-fr.github.io/tau-countdown/enigma/)

An English, Tau-only countdown to midnight in Paris on January 1, 2027 (23:00 UTC on December 31). The code rain shifts from gold and violet to red from midnight on December 12, 2026 to midnight on January 1, 2027, Paris time. The color follows the remaining time and survives reloads without storing visitor data. Sound is opt-in. The animation can be paused independently of the countdown. At the deadline the five time blocks stop at zero.

## Sessions

* À l’ouverture, une durée entière entre 015 et 250 µTau inclus est tirée dans le navigateur. Les deux bornes sont réglables de 001 à 1 000 µTau. Un tirage peut donner la même durée que le précédent.
* Le mode manuel accepte une durée entière. Le cycle 7-3 alterne 007 et 003 µTau en boucle. Le bouton de lancement remplace la session actuelle.
* Par défaut chaque rechargement renouvelle le tirage. L’option de conservation enregistre le début, la durée, le mode, les bornes et un identifiant aléatoire de 32 bits dans le stockage local du navigateur. Les onglets du même profil partagent cet enregistrement pour leur prochain chargement. La désactivation l’efface. Aucun identifiant n’est envoyé par l’application.
* Le compte à rebours repose sur l’échéance absolue. À la réouverture, une session conservée et déjà terminée affiche zéro. Un cycle reprend dans l’intervalle correspondant.

## Échelle et précision

Pour le cadran et les comptes à rebours, la durée fixe de [Tau-1000](https://doi.org/10.5281/zenodo.25119601) vaut 31 556 926,08 secondes par Tau. Le site choisit comme origine le 1ᵉʳ janvier 2000 à 00:00 UTC pour le début de l’année Tau 2000. Le temps écoulé suit l’horloge Unix du navigateur, sans comptage distinct des secondes intercalaires. Ce calendrier peut décaler le changement d’année par rapport au calendrier civil.

Un µTau vaut 31,55692608 secondes. Un nTau dure environ 31,56 ms, un pTau 31,56 µs et un fTau 31,56 ns. Les groupes sont extraits par division entière à partir du temps fourni par le navigateur. L’affichage fonctionne par échantillonnage avec requestAnimationFrame. Sa fréquence dépend de l’écran, de la charge et de la visibilité de l’onglet. La résolution des chiffres affichés ne garantit pas la précision de l’horloge physique.

## Développement

Le site statique est servi depuis `docs/`. Aucune bibliothèque externe ni étape de compilation.

```sh
python3 -m http.server 8275 --bind 127.0.0.1 --directory docs
node --test tests/*.test.mjs
```

La CI contrôle les conversions, les tirages et les transitions, puis exécute les tests d’interface dans Chrome avec plusieurs largeurs d’écran.

Ivan Bešević · [Tau-1000](https://github.com/ivan-fr/tau-1000)
