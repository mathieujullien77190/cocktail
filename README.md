# Cocktails

Cinq cocktails (Amarillo, 1862, Summertime, Bloody Mary, Andrea's Clover Club) : on choisit le nombre de verres, la page donne les quantités, les courses, leur prix, et combien de verres fait chaque bouteille.

React, TypeScript, Vite.

| Commande | Rôle |
|---|---|
| `npm install`, puis `npm run dev` | Site local, port 5180 |
| `npm run check` | Contrôle des recettes et des calculs |
| `npm run build` | Types et construction dans `dist/` |

- `src/constants/ingredients.ts` : produits, prix, disponibilité. Lus sur carrefour.fr le 29 décembre 2026, sans magasin choisi : à reprendre quand ils changent.
- `src/constants/recipes.ts` : recettes, pour un verre.
- `src/helpers/calc.ts` : besoins, paquets, prix, alcool.

Les verres, la réserve et les cases cochées restent dans le navigateur.
