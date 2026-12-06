# Code source

| Fichier | Rôle |
|---|---|
| `main.ts` | Point d'entrée : crée le canvas, gère l'écran d'accueil, le classement, les clics, les boutons, la boucle de jeu et le dessin |
| `class.ts` | Classes du jeu : `ElementGraphique`, `Ennemi`, `Tour`, `Level` |
| `type.ts` | Types TypeScript partagés (`Point`, configuration de niveau et de vague, caractéristiques d'ennemi) |
| [`data/`](data/) | Données du jeu au format JSON |

## Architecture

- **`ElementGraphique`** : position et déplacement de base, dont héritent `Ennemi` et `Tour`.
- **`Ennemi`** : suit le chemin point par point à sa vitesse, affiche sa barre de vie.
- **`Tour`** : cherche les ennemis dans les cases voisines et les attaque à intervalle régulier.
- **`Level`** : regroupe les ennemis, les tours, l'or et les vies d'un niveau, et gère l'enchaînement des vagues.
- **Boucle de jeu** : `requestAnimationFrame` appelle `update(dt)` puis `draw()` à chaque image, avec `dt` le temps écoulé en secondes.
- **Sauvegarde** : les profils des joueurs sont stockés dans le `localStorage` du navigateur (clé `tower-defense-joueurs`).

## Plateau

Canvas de 800 × 600 pixels découpé en 8 colonnes × 6 lignes (cases de 100 × 100 px). Le chemin des ennemis est le tableau `chemin` de `main.ts`.
