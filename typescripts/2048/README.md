# 2048

Version console du jeu 2048 : faites glisser les tuiles sur une grille 4 × 4 et fusionnez les nombres identiques pour former des valeurs de plus en plus grandes. Le jeu se joue au clavier directement dans le terminal.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `main.ts` | Le jeu complet : grille, apparition des tuiles, déplacements, fusions et affichage |
| `package.json` | Configuration Node.js : `"type": "module"` permet d'utiliser `import` dans `main.ts` |
| `package-lock.json` | Versions exactes des paquets installés (`@types/node`) |

## Prérequis

[Node.js](https://nodejs.org) 22.6 ou plus récent. Le jeu n'utilise aucun paquet externe : il ne demande aucune installation pour fonctionner.

Le paquet `@types/node` (référencé dans `package-lock.json`) sert uniquement à l'éditeur : il fournit l'autocomplétion et la vérification de types pour `process` et `readline`. Il s'installe avec `npm install --save-dev @types/node`.

## Lancer le jeu

Depuis un terminal interactif :

```bash
cd typescript/2048
node --experimental-strip-types main.ts
```

Avec Node.js 23.6 ou plus récent, l'option n'est plus nécessaire : `node main.ts`.

Autre possibilité, sans option particulière :

```bash
npx tsx main.ts
```

Le jeu doit être lancé dans un vrai terminal : la lecture des touches ne fonctionne pas si l'entrée est redirigée ou dans une console d'éditeur qui ne simule pas un terminal.

## Commandes

| Touche | Action |
|---|---|
| ↑ | Déplacer les tuiles vers le haut |
| ↓ | Déplacer les tuiles vers le bas |
| ← | Déplacer les tuiles vers la gauche |
| → | Déplacer les tuiles vers la droite |
| Ctrl + C | Quitter le jeu |

## Règles

- La grille fait 4 × 4 cases. Au départ, deux tuiles apparaissent sur des cases vides tirées au hasard.
- À chaque coup, toutes les tuiles glissent dans la direction choisie jusqu'au bord ou jusqu'à une autre tuile.
- Deux tuiles de même valeur qui se rencontrent fusionnent en une seule, de valeur double : 2 + 2 = 4, 4 + 4 = 8, etc. Une tuile ne fusionne qu'une fois par coup.
- Après chaque coup, une nouvelle tuile apparaît sur une case vide : un **2** dans 9 cas sur 10, un **4** dans 1 cas sur 10.

## Affichage

La grille s'affiche sous forme de tableau dans le terminal (`console.table`) et se rafraîchit après chaque coup. Les cases vides sont représentées par un `0`.

## Organisation du code

| Élément | Rôle |
|---|---|
| `NB_LIG`, `NB_COl` | Dimensions de la grille |
| `grille` | Tableau à deux dimensions contenant les valeurs |
| `generateTile()` | Tire au hasard une case vide |
| `placeTile()` | Place une ou deux tuiles (2 ou 4) sur la grille |
| `jouerCoup(coup)` | Déplace et fusionne les tuiles pour une direction donnée (`[-1, 0]` haut, `[1, 0]` bas, `[0, -1]` gauche, `[0, 1]` droite) |
| `afficherGrille()` | Efface le terminal et affiche la grille |
| `main()` | Initialise la partie et écoute les touches du clavier |

## Personnaliser

Changez `NB_LIG` et `NB_COl` en haut de `main.ts` pour modifier la taille de la grille, et la probabilité `Math.random() * 10` dans `placeTile()` pour modifier la fréquence des tuiles 4.
