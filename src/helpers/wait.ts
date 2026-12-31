import { SLACK } from '../constants/party.ts'
import type { Order, Recipe } from '../types/index.ts'
import { minutesText } from './format.ts'
import { recipeOf } from './stats.ts'

/** Pour un cocktail retiré de la carte. */
const USUAL = 3
const prepOf = (o: Order): number => recipeOf(o.cocktail)?.prep ?? USUAL
/** `people` : combien de personnes différentes passent devant. */
export type Wait = { minutes: number; people: number }

/** Minutes pour le verre lui-même, marge comprise. */
const ownOf = (recipe?: Recipe): number => recipe?.announced ?? (recipe?.prep ?? USUAL) * SLACK

/** Un verre à la fois, marge comprise. */
const after = (ahead: Order[], own: number): Wait => ({
  minutes: Math.ceil(ahead.reduce((sum, o) => sum + prepOf(o), 0) * SLACK + own),
  people: new Set(ahead.map((o) => o.name)).size,
})

/** Avant d'avoir ce cocktail, si on le commande maintenant. */
export const waitFor = (recipe: Recipe, queue: Order[]): Wait => after(queue, ownOf(recipe))

export const waitText = ({ minutes, people }: Wait): string => `≈ ${minutesText(minutes)}${people > 0 ? ` / ${people} pers.` : ''}`

/** Avant cette commande déjà passée. Prise : seulement sa préparation. */
export const waitOf = (order: Order, queue: Order[]): Wait => {
  const ahead = order.status === 'taken' ? [] : queue.filter((o) => o.id !== order.id && (o.status === 'taken' || o.at < order.at))
  return after(ahead, ownOf(recipeOf(order.cocktail)))
}
