import { UNLOCK } from '../constants/party.ts'
import type { Order, Recipe } from '../types/index.ts'
import { recipeOf } from './stats.ts'

/** Cocktails différents déjà servis à quelqu'un, sans compter celui à débloquer. */
export const tastedBy = (orders: Order[]): number =>
  new Set(orders.filter((o) => o.status === 'served' && recipeOf(o.cocktail) && !recipeOf(o.cocktail)!.bonus).map((o) => o.cocktail)).size

/** Ce qu'il manque pour le cocktail à débloquer ; rien s'il est ouvert. */
export const lockOf = (recipe: Recipe, orders: Order[]): string | undefined => {
  const tasted = tastedBy(orders)
  return recipe.bonus && tasted < UNLOCK ? `Il faut avoir bu ${UNLOCK} cocktails différents, avec ou sans alcool. Tu en es à ${tasted}.` : undefined
}

/** Le cocktail à débloquer ne se prend qu'une fois par personne ; une commande annulée ne compte pas. */
export const alreadyHad = (recipe: Recipe, orders: Order[]): string | undefined =>
  recipe.bonus && orders.some((o) => o.cocktail === recipe.id && o.status !== 'cancelled') ? 'Une seule fois par personne' : undefined
