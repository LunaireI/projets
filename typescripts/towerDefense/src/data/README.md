# Données du jeu

| Fichier | Contenu |
|---|---|
| `ennemies.json` | Types d'ennemis : `pv`, `speed` (vitesse en pixels par seconde), `gold` (récompense), `couleur`, `rayon` |
| `level.json` | Niveaux : `index`, `vies`, `toursMax`, `orInitial` et soit un nombre d'ennemis simple, soit une liste de `vagues` |
| `player.json` | Profil de départ des joueurs (`name`, `gold`, `level`, `score`) ; le profil `dev` sert de modèle pour les nouveaux joueurs et n'apparaît pas au classement |
| `tours.json` | Types de tours : `archer`, `canon`, `givre` (coût, puissance, délai de tir, portée en cases, couleur, rayon, ralentissement pour le givre) |

## Format d'un niveau

Niveau simple (une seule vague) :

```json
{
  "index": 1,
  "vies": 20,
  "toursMax": 2,
  "orInitial": 100,
  "nombreEnnemis": 5,
  "delaiApparition": 1,
  "typesEnnemis": ["standard", "rapide", "tank"]
}
```

Niveau à plusieurs vagues :

```json
{
  "index": 2,
  "vies": 20,
  "toursMax": 3,
  "orInitial": 150,
  "vagues": [
    { "nombreEnnemis": 5, "delaiApparition": 1.2, "typesEnnemis": ["standard"] },
    { "nombreEnnemis": 1, "delaiApparition": 0, "typesEnnemis": ["tank"] }
  ]
}
```

- `delaiApparition` : secondes entre deux ennemis d'une même vague.
- `typesEnnemis` : types utilisés en alternance, à choisir parmi les clés de `ennemies.json`.

Pour ajouter un niveau, déclarez-le dans `level.json` puis ajoutez un `new Level(...)` dans le tableau `Levels` de `main.ts`.
