import { AT_HOME, INGREDIENTS, MAX_GLASSES, RECIPES, START_EACH } from '../constants/index.ts'
import type { Buy, Counts, Ingredient, Line, Recipe } from '../types/index.ts'

const byId = new Map(INGREDIENTS.map((i) => [i.id, i]))

export const ingredientOf = (id: string): Ingredient => {
  const found = byId.get(id)
  if (!found) throw new Error(`Ingrédient inconnu : ${id}`)
  return found
}

/** Le même calcul en flottants donne parfois 2,0000001 paquets. */
const EPSILON = 1e-6

/** Verres qu'on peut remplir avec une quantité donnée. */
export const glassesFrom = (line: Line, quantity: number): number => Math.floor(quantity / line.amount + EPSILON)

/** Le plus de verres possible : `max` de la recette, et sans racheter ce qui est marqué `homeOnly`. */
export const limitOf = (recipe: Recipe): number =>
  Math.min(MAX_GLASSES, recipe.max?.glasses ?? MAX_GLASSES, ...recipe.lines.filter((l) => ingredientOf(l.id).homeOnly).map((l) => glassesFrom(l, AT_HOME[l.id] ?? 0)))

/** Un cocktail ajouté depuis la dernière visite prend le nombre des autres, s'ils ont tous le même. Aucun ne dépasse sa limite. */
export const withNew = (kept: Counts): Counts => {
  const known = RECIPES.flatMap((r) => kept[r.id] ?? [])
  const start = known.length > 0 && known.every((n) => n === known[0]) ? known[0] : START_EACH
  return Object.fromEntries(RECIPES.map((r) => [r.id, Math.min(kept[r.id] ?? start, limitOf(r))]))
}

export const needOf = (id: string, glasses: Counts): number =>
  RECIPES.reduce((sum, r) => sum + (glasses[r.id] ?? 0) * r.lines.filter((l) => l.id === id).reduce((n, l) => n + l.amount, 0), 0)

/** Courses : besoin, moins la réserve, arrondi au paquet entier. */
export const shoppingOf = (glasses: Counts, stock: Counts): Buy[] =>
  INGREDIENTS.flatMap((ingredient) => {
    const need = needOf(ingredient.id, glasses)
    if (need < EPSILON) return []
    const have = stock[ingredient.id] ?? 0
    const missing = Math.max(0, need - have)
    const packs = ingredient.pack ? Math.ceil(Math.max(0, missing / ingredient.pack.size - EPSILON)) : 0
    return [{ ingredient, need, stock: have, missing, packs, cost: packs * (ingredient.pack?.price ?? 0) }]
  })

export const totalOf = (list: Buy[]): number => list.reduce((sum, b) => sum + b.cost, 0)

/** Prix de ce qui va vraiment dans un verre ; `partial` : il manque un prix. */
export const costOf = (recipe: Recipe): { price: number; partial: boolean } => {
  const packs = recipe.lines.map((l) => ({ l, pack: ingredientOf(l.id).pack }))
  return { price: packs.reduce((sum, { l, pack }) => sum + (pack ? (l.amount / pack.size) * pack.price : 0), 0), partial: packs.some((p) => !p.pack) }
}

export const iceOf = ({ ice }: Recipe): number => ice.shaker + ice.glass

/** Glaçons à prévoir pour toute la soirée. */
export const totalIce = (glasses: Counts): number => RECIPES.reduce((sum, r) => sum + (glasses[r.id] ?? 0) * iceOf(r), 0)

/** Densité de l'alcool, et grammes d'alcool pur dans un verre standard français. */
const DENSITY = 0.789
const STANDARD = 10

/** Grammes d'alcool pur dans un verre. */
export const alcoholOf = (recipe: Recipe): number => recipe.lines.reduce((sum, l) => sum + (l.amount * 10 * (ingredientOf(l.id).proof ?? 0) * DENSITY) / 100, 0)

export const standardDrinks = (recipe: Recipe): number => alcoholOf(recipe) / STANDARD
