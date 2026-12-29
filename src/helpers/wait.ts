import { SLACK } from '../constants/party.ts'
import type { Order, Recipe } from '../types/index.ts'
import { recipeOf } from './stats.ts'

/** Pour un cocktail retiré de la carte. */
const USUAL = 3
const prepOf = (o: Order): number => recipeOf(o.cocktail)?.prep ?? USUAL
const total = (orders: Order[]): number => orders.reduce((sum, o) => sum + prepOf(o), 0)

/** Minutes avant d'avoir ce cocktail si on le commande maintenant : un verre à la fois, marge comprise. */
export const waitFor = (recipe: Recipe, queue: Order[]): number => Math.ceil((total(queue) + recipe.prep) * SLACK)

/** Minutes avant cette commande déjà passée. Prise : seulement sa préparation. */
export const waitOf = (order: Order, queue: Order[]): number => {
  const ahead = order.status === 'taken' ? [] : queue.filter((o) => o.id !== order.id && (o.status === 'taken' || o.at < order.at))
  return Math.ceil((total(ahead) + prepOf(order)) * SLACK)
}
