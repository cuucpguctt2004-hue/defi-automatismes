# Défi Automatismes

Petite application web d'entraînement quotidien aux **automatismes de calcul** du lycée (programme de mathématiques de la voie technologique) :

- carrés à connaître ;
- fractions (addition, soustraction, multiplication, division), y compris avec des nombres négatifs ;
- nombres négatifs (addition, soustraction, règle des signes, priorités, (−3)² et −3²) ;
- pourcentages (coefficient multiplicateur, hausses et baisses, taux d'évolution, évolutions successives, taux d'évolution moyen, indices base 100) ;
- suites arithmétiques et géométriques (terme général, calcul d'un terme, raison, suites définies par récurrence, sommes de termes, notation Σ) ;
- puissances (produit, quotient, puissance de puissance, exposant nul ou négatif) ;
- notation scientifique ;
- développement avec les identités remarquables ;
- factorisation (a² − b² et a² ± 2ab + b²).

Les questions sont **générées au hasard** à chaque séance. Les mauvaises réponses proposées dans les QCM correspondent aux erreurs les plus fréquentes, comme écrire 2x² au lieu de (2x)² = 4x². Chacune affiche une explication.

## Fonctionnalités

- **Défi du jour** : 10 questions variées, avec un chrono.
  - Les **6 premiers défis** reprennent, dans l'ordre, les jours 1 à 6 de la fiche d'entraînement de la semaine (PDF).
  - Ensuite, chaque défi propose des **questions nouvelles**, différentes de celles déjà vues récemment. Il met l'accent sur le chapitre en cours (fonction exponentielle et limites) et sur les équations du premier degré, avec quelques questions d'entretien (fractions, nombres négatifs, suites, identités remarquables…).
  - Le programme de la semaine du 6 au 11 novembre 2026 n'est plus proposé après cette semaine.
- **Révisions automatiques** : chaque question ratée revient au début des défis suivants (5 au maximum par séance), jusqu'à ce qu'elle soit réussie.
- **Entraînement par thème** : 10 questions sur un seul thème.
- **Correction immédiate** pour chaque question, et récapitulatif des erreurs à la fin.
- **Historique**, série de jours d'affilée et record de temps sans faute, enregistrés dans le navigateur (`localStorage`).
- **Activité « Les suites en Python »** (`suites.html`) : 6 étapes guidées pour calculer les termes d'une suite arithmétique ou géométrique avec un vrai programme Python, exécuté directement dans le navigateur (moteur Pyodide inclus dans le dossier `pyodide/`, sans installation ni compte).
- **Thèmes** : carrés, fractions, nombres négatifs, puissances, notation scientifique, pourcentages, développer, factoriser, suites, équations du premier degré, équations du second degré, fonction exponentielle et limites.
- **Fiche rappel** : identités remarquables, puissances, fractions, nombres négatifs, équations du premier et du second degré, exponentielle, limites, pourcentages, suites, carrés de 1 à 15.
- Fonctionne sur téléphone et sur ordinateur, en mode clair et en mode sombre, sans connexion après le premier chargement.

## Mettre l'application en ligne avec GitHub Pages

   `https://<ton-nom-utilisateur>.github.io/defi-automatismes/`.


## Personnaliser

- **Prénom affiché** : modifie la constante `PRENOM` en haut du fichier `app.js`. Laisse `""` pour afficher seulement « Salut ! ».
- **Questions** : tous les générateurs sont dans `questions.js`, avec une fonction par thème.
- **Composition du défi du jour** : fonction `defiDuJour()` dans `questions.js`.
- **Programme de la semaine** : tableau `PROGRAMME` dans `questions.js` (une fonction par jour). Pour un nouveau programme, remplace ces questions.
- **Repartir de zéro** (nouvelle semaine) : dans le navigateur, efface les données du site, ou change la clé `PROG_KEY` dans `app.js`.

## Confidentialité

Aucune donnée n'est envoyée sur Internet : l'historique reste uniquement dans le navigateur de l'appareil utilisé. Il est perdu si on efface les données du site ou si on change d'appareil.

## Structure

```
index.html    page et fiche rappel
style.css     mise en forme (clair et sombre, mobile)
questions.js  générateurs de questions et vérification des réponses
app.js        interface : défi, chrono, correction, historique
suites.html   activité « Les suites en Python »
pyodide/      moteur Python pour le navigateur (Pyodide 0.26.4, licence MPL 2.0)
```

## Modes et suivi (appli de Laura)

- **Navigation en onglets** (barre en bas, comme une appli) : 🎮 Jouer, 📚 S'entraîner, 📊 Progrès, 🏅 Badges, ⚙️ Profil (style, son, sauvegarde).

- **Contre-la-montre** : un maximum de bonnes réponses en 60 secondes, avec son record.
- **Révision avant contrôle** : elle coche les chapitres, l'appli prépare 20 questions mélangées et chronométrées.
- **Où j'en suis** : taux de réussite par thème, et un bouton pour s'entraîner sur le thème à renforcer.
- **Thème Dérivées** : dériver un monôme ou un polynôme de degré 3, nombre dérivé, tangente, variations et extremum.
- **Changer de téléphone** : un code de sauvegarde à copier puis à coller sur le nouvel appareil (aucune donnée n'est envoyée en ligne).

- **Clavier maths** : sur téléphone ou tablette, un clavier avec −, / et la virgule remplace celui du téléphone (bouton pour revenir au clavier normal). Sur ordinateur, rien ne change.
- **Coup de pouce** 💡 : un indice avant de répondre (la bonne réponse rapporte alors un peu moins d'XP).
- **Type bac** : petits problèmes en contexte (suites, placements, seuils, bénéfice, tangente, exponentielle, évolutions).
- **Cours express** : 8 mini-fiches de cours avec un exemple et un bouton « Je m'entraîne ».
- **Quêtes de la semaine** : 3 quêtes qui changent chaque lundi, +50 XP chacune.
- **Compte à rebours** jusqu'au prochain contrôle (date à régler dans l'onglet Profil).
- **Défi du prof** : un code donné en séance débloque une série choisie.

### Codes du Défi du prof (pour Assane)

On assemble des abréviations séparées par des tirets, avec un nombre de questions à la fin (10 par défaut, 30 maximum) :
`CAR` carrés · `FRAC` fractions · `NEG` nombres négatifs · `PUIS` puissances · `SCI` notation scientifique · `POUR` pourcentages · `DEV` développer · `FACT` factoriser · `SUITE` suites · `EQ` équations · `DEG2` second degré · `EXPO` exponentielle · `LIM` limites · `DER` dérivées · `BAC` type bac · `CPLX` nombres complexes.

Exemples : `EXPO-LIM-15` (15 questions d'exponentielle et de limites), `BAC-5`, `FRAC-NEG-EQ-20`.

## Côté fun (appli de Laura)

- **Points et niveaux** : chaque bonne réponse rapporte des XP (bonus pour les séries, les questions à revoir et le sans-faute). Les niveaux ont des titres, de « Stagiaire du calcul » à « Légende du bac ».
- **Séries** : 🔥 s'affiche à partir de 2 bonnes réponses d'affilée, avec des confettis à 5 et à 10.
- **Des badges** à débloquer, dont un par chapitre (Imaginaire, As des dérivées, Objectif bac…) (Sans faute, En feu, Semaine parfaite, Reine de l'expo…).
- **Résultat** : étoiles, XP gagnés, passage de niveau et nouveaux badges.
- **Thèmes de couleurs** (section « Mon style » en bas de l'accueil) : Lavande (par défaut), Pêche, Matcha, Nuit néon (mode sombre) et Océan (les couleurs d'origine).
- **Sons** (bouton 🔊/🔇 en haut) : un « ding » qui monte d'une note à chaque bonne réponse de la série, une petite fanfare à 5 et à 10 d'affilée, un « bloup » doux en cas d'erreur, et un jingle de victoire en fin de défi réussi. Les sons sont synthétisés dans le navigateur, sans fichier audio.

## Appli de Mihail (3e, français et maths)

Une deuxième appli, dans le dossier `mihail/`, à l'adresse <https://cuucpguctt2004-hue.github.io/defi-automatismes/mihail/>.

- **Défi du jour** : 5 questions de français (nature des mots, infinitif, compréhension, conjugaison) et 5 de maths (tables de multiplication, soustraction, multiplication ou division, problème).
- **Traducere** : chaque consigne peut être affichée en roumain.
- **Fiche rappel** : mots des consignes français-roumain, nature des mots (nom, verbe, adjectif, déterminant, infinitif), répondre à une question sur un texte, quelle opération choisir, soustraction posée, être/avoir/aller, tables de multiplication.
- Ses résultats sont enregistrés séparément de ceux de Laura.
