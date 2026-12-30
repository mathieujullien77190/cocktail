import { RECIPES, START_GLASSES } from '../constants/index.ts'
import type { Order, Recipe } from '../types/index.ts'

export type Left = { recipe: Recipe; planned: number; left: number }

/** Verres qu'il reste en théorie : ceux prévus, moins ceux commandés et pas annulés. */
export const leftOf = (orders: Order[]): Left[] =>
  RECIPES.map((recipe) => {
    const planned = START_GLASSES[recipe.id]
    return { recipe, planned, left: Math.max(0, planned - orders.filter((o) => o.cocktail === recipe.id && o.status !== 'cancelled').length) }
  })
