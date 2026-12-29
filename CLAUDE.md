# Cocktails

Page des cocktails de l'utilisateur : recettes, quantités, courses, prix. React, TypeScript, Vite, sans serveur. En ligne : https://mathieujullien77190.github.io/cocktail/

| Commande | Rôle |
|---|---|
| `npm run dev` | Site local, port 5180 |
| `npm run check`, `npm run build` | **Après tout changement** : recettes et calculs, puis types et construction |

Chaque push sur `main` met le site en ligne (`.github/workflows/pages.yml`). La branche `gh-pages` ne sert plus.

| Chemin | Rôle |
|---|---|
| `src/constants/recipes.ts` | Recettes, pour **un** verre. `text` : mesure du livre quand la quantité est estimée ; `garnish` : décoration |
| `src/constants/ingredients.ts` | Produits : prix, contenu, rayon (`aisle`), disponibilité (`status`), date de lecture (`READ_ON`) |
| `src/constants/index.ts` | Réglages : verres au départ (`START_EACH`), bouteilles déjà chez l'utilisateur (`AT_HOME`), clés de stockage, couleurs des liquides |
| `src/helpers/calc.ts` | Besoins, paquets entiers, prix, verres standard d'alcool |
| `src/components/` | Un dossier par composant, avec `index.ts` ; pièces partagées dans `ui/` |
| `public/sw.js` | Garde la page pour un magasin sans réseau. Changer `CACHE` si son format change |
| `scripts/check.mjs` | Contrôles : à compléter avec toute nouvelle règle de calcul |

## Règles

- Interface, commentaires et textes en français ; code en anglais.
- Commits en anglais, Conventional Commits, au nom de l'utilisateur, sans mention d'assistant.
- `README.md` : l'adresse du site, rien d'autre, à sa demande.
- Dépôt et site publics : aucune donnée personnelle, ni le magasin de l'utilisateur.
- Pas de dépendance de plus que React sans raison.

### Recettes et produits

- Une recette suit le livre. Ce qui vient de nous (mesure estimée, produit remplacé) est dit dans la page : `text`, `note`, `status`, `about` (signe ≈).
- Un prix se lit sur la page du produit, jamais de tête. En reprendre un : corriger aussi `READ_ON`.
- « Trouvé » veut dire vendu sur carrefour.fr avec le magasin de l'utilisateur choisi, sauf note « pas vérifié en magasin ». Ne jamais nommer ce magasin, et garder la phrase qui dit que prix et stock changent.
- Un ingrédient que plus aucune recette n'utilise se retire (`npm run check` le signale).
- À sa demande : jus en bouteille plutôt que fruits à presser, plus simple en soirée ; pas de cocktail trop cher ni d'ingrédient introuvable en supermarché.
- Caipirinha, Daiquiri, Planteur, Vodka Sunrise, French 75 : proportions classiques, choisies avec lui parce qu'elles servent des produits déjà dans la liste.
- `barbotage` : baby = 2 cl, maxi = 4 cl, champagne ≈ 8 cl, supposés.
- Ne jamais retirer les avertissements : œuf cru, champagne jamais dans le shaker, alcool (femme enceinte, mineurs, volant). En bas de chaque recette, discrets : fond jaune très pâle, bordure de 1 px, sans icône, à sa demande (`ui/Warning`) ; celui de l'alcool se met tout seul.
- Glaçons (`ice`) : combien par verre, au shaker et dans le verre, estimés. Jamais dans les courses, à sa demande : il les fait.

### Affichage

- Fond blanc, thème clair seulement. Deux sections : avec alcool en gris très clair, sans alcool en bleu.
- 8 verres de chaque au départ ; « De chaque » va de 0 à 12, de 2 en 2, et le choix reste allumé.
- Pas de section « Déjà chez toi » : ses bouteilles comptent par `AT_HOME`.
- Téléphone, sous 700 px : deux vues, Recettes d'abord, puis Courses, à sa demande. Grandes lignes à toucher, sans défilement de côté.
- Verres et coches restent dans le navigateur (`STORAGE`). Une coche garde le nombre de paquets pris : s'il en faut plus, la ligne se décoche. Changer la forme d'une donnée : changer sa clé.

Ajouter, remplacer ou retirer un cocktail : skill `ajouter-cocktail`, à tenir à jour avec ses nouvelles demandes.
