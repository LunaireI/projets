# Projets TypeScript

| Dossier | Description | Lancement |
|---|---|---|
| [`2048/`](2048/) | 2048 jouable dans le terminal | `node --experimental-strip-types main.ts` |
| [`towerdefense/`](towerdefense/) | Tower Defense dans le navigateur (canvas + Vite) | `npm run dev` |

## Prérequis

- [Node.js](https://nodejs.org) récent (version 22 recommandée) et `npm`.
- **2048** : aucune installation nécessaire pour jouer ; `@types/node` (types Node.js pour l'éditeur) est facultatif.
- **Tower Defense** : les dépendances (`node_modules/`) sont déjà présentes dans le dépôt GitHub. Si elles manquent, lancez `npm install` dans le dossier du projet.

## Lancement

```bash
# 2048 (dans un terminal)
cd typescript/2048
node --experimental-strip-types main.ts

# Tower Defense (dans le navigateur)
cd typescript/towerdefense
npm run dev
```

Pour Tower Defense, Vite affiche une adresse locale (en général <http://localhost:5173>) à ouvrir dans le navigateur.
