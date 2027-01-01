# Calisthénie — planning et suivi

Application web (PWA) en français pour planifier et suivre son entraînement de calisthénie.
Elle s'adapte à tes performances avec des règles simples (sans IA, sans clé d'API).

## Fonctions
- **Planning** de la semaine par catégorie (pousser, abdos, jambes, dos, bras, grip).
- **Figures dans la semaine** : chaque jour, Équilibre (20 min) ou Force (30 min), avec repos et avertissements.
- **Fiches d'exercices** : séries, reps, repos, niveau, étapes, versions plus facile / plus difficile.
- **Suivi rapide** : « J'ai tout fait », « J'ai fait moins », « Trop dur », saisie détaillée, case douleur.
- **Adaptation** par double palier + règles de prudence en cas de douleur, toujours expliquées.
- **Saisie vocale** (micro du clavier ou bouton micro fr-FR), avec confirmation obligatoire.
- **Historique** et graphiques par exercice.
- **Sauvegarde** : export / import d'un fichier JSON.

## Le vérificateur
Ouvre Réglages → « Vérifier l'app », ou `tests.html` (ex. https://math-pixel898.github.io/Calistenie-planning/tests.html) : la page simule plusieurs semaines de séances fictives et montre ce que l'app propose. Tes vraies données ne sont pas touchées.

## Les fichiers
| Fichier | Rôle |
|---|---|
| `programme.js` | **tes exercices, séances, planning et règles** — le seul fichier à modifier |
| `app.js` | le fonctionnement de l'app (commenté) |
| `illustrations.js` | les petites animations des exercices et les recherches YouTube |
| `figures-programme.js` | **les figures** (48, classées facile / moyen / dur / très dur), leurs étapes, conseils et sources |
| `figures-muscles.js` | **les muscles à contracter** pour chaque figure et chaque étape, et comment les contracter |
| `figures-dessins.js` | les dessins animés des figures |
| `figures.js` | le fonctionnement de l'onglet Figures (tri, étapes, chrono) |
| `semaine-figures.js` | la case Figures de chaque jour (équilibre ou force, repos, avertissements) |
| `chrono-figures.js` | le chrono de la séance de figures (20 ou 30 min), qui reste en haut de l'écran |
| `tests.html`, `tests.js` | le vérificateur : il contrôle les règles et appuie sur les boutons |
| `index.html`, `style.css` | la page et son apparence (mode sombre automatique) |
| `manifest.json`, `sw.js`, `icones/` | installation sur l'écran d'accueil et mode hors connexion |

## Tes données
Elles restent **dans le navigateur de ton téléphone** (localStorage), jamais sur GitHub.
Exporte une sauvegarde régulièrement (Réglages → Exporter).

⚠️ Cette app ne remplace pas un avis médical. Après une pause, reprends progressivement.
