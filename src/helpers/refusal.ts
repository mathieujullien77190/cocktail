import { MILK_ONLY, SOFT_ONLY } from '../constants/party.ts'
import type { Recipe } from '../types/index.ts'
import { standardDrinks } from './calc.ts'

/** Pourquoi ce pseudo ne peut pas avoir ce cocktail ; rien s'il peut. */
export const refusalOf = (name: string, recipe: Recipe): string | undefined => {
  if (MILK_ONLY.includes(name)) return 'Que du lait !'
  return SOFT_ONLY.includes(name) && standardDrinks(recipe) > 0 ? 'Sans alcool seulement' : undefined
}
