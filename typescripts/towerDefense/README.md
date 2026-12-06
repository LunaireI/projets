# Tower Defense

Jeu de tower defense dans le navigateur : des ennemis suivent un chemin, vous placez des tours sur le plateau pour les arrêter avant qu'ils n'atteignent la sortie. Réalisé en TypeScript avec un `<canvas>` et [Vite](https://vite.dev).

## Développement : 

Ce projet a été réalisé en vibe coding : une programmation assistée par intelligence artificielle, menée de façon itérative, partie par partie. Chaque fonctionnalité (déplacement des ennemis, tours, niveaux et vagues, écran d'accueil, classement, interface) a été décrite en langage naturel, puis générée avec l'aide d'une IA(GPT-6 Luna), puis testée dans le navigateur et ajustée avant de passer à la l'étape suivante.

## Contenu du dossier

| Élément | Rôle |
|---|---|
| `index.html` | Page du jeu : écran d'accueil, classement, interface de jeu et styles |
| `package.json` | Dépendances et script de lancement |
| [`src/`](src/) | Code TypeScript et données du jeu |

## Installation et lancement

Les dépendances (`node_modules/`) sont versionnées dans le dépôt GitHub : après avoir récupéré le projet, il suffit de lancer le serveur de développement.

```bash
cd typescript/towerdefense
npm run dev
```

Ouvrez l'adresse affichée par Vite (en général <http://localhost:5173>).

Si le dossier `node_modules/` est absent, installez d'abord les dépendances :

```bash
npm install
```

## Comment jouer

1. **Choisissez un nom de joueur** sur l'écran d'accueil et cliquez sur *Jouer*. Votre progression (niveau, or, score) est enregistrée dans le navigateur sous ce nom, et le **classement** des 10 meilleurs joueurs s'affiche sur l'écran d'accueil.
2. **Placez des tours** en cliquant sur une case du plateau. Le nombre de tours est limité par niveau.
3. **Regardez les ennemis** suivre le chemin de gauche à droite : chaque tour attaque automatiquement les ennemis passant dans les cases voisines.
4. **Passez au niveau suivant** avec le bouton *Lancer la vague* quand le plateau est vide.

### Boutons

| Bouton | Effet |
|---|---|
| Grille | Affiche ou masque la grille du plateau (8 × 6 cases de 100 px) |
| Pause | Met le jeu en pause ou le reprend |
| Lancer la vague | Passe au niveau suivant quand aucun ennemi n'est présent |

### Informations affichées

- **Ennemis restant** : nombre d'ennemis présents sur le plateau.
- **Or** : or disponible.
- **Vies** : vies restantes ; des ennemis qui atteignent la sortie en font perdre.
- **Level** : niveau en cours.

## Les ennemis

| Type | Points de vie | Vitesse | Or | Aspect |
|---|---|---|---|---|
| Standard | 20 | 100 | 10 | Rouge, taille moyenne |
| Rapide | 10 | 180 | 15 | Jaune, petit |
| Tank | 60 | 55 | 25 | Violet, gros |

Une barre verte au-dessus de chaque ennemi indique ses points de vie.

## Les tours

Une tour attaque toutes les secondes l'ennemi **le plus avancé** parmi ceux présents dans les **8 cases voisines** de la sienne (sans compter sa propre case) et lui inflige 10 points de dégâts.

## Les niveaux

| Niveau | Tours max | Or de départ | Vagues |
|---|---|---|---|
| 1 | 2 | 100 | 1 vague de 5 ennemis (standard, rapide, tank en alternance) |
| 2 | 3 | 150 | 4 vagues : 5 standard, 8 standard/rapide, 10 rapide/tank, puis 1 tank |

Entre deux vagues d'un même niveau, une pause de 2 secondes est observée une fois les ennemis éliminés.

## Personnaliser le jeu

Tout se règle dans les fichiers JSON de [`src/data/`](src/data/), sans toucher au code :

- ajouter un type d'ennemi dans `ennemies.json` (puis l'utiliser dans `level.json`) ;
- modifier le nombre d'ennemis, les vies, l'or ou les vagues d'un niveau dans `level.json` ;
- changer le profil de départ dans `player.json`.

Le tracé du chemin se modifie dans `src/main.ts` (tableau `chemin`).
