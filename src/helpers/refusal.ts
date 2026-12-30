import { MILK_ONLY, SOFT_ONLY } from '../constants/party.ts'
import { MILK } from '../constants/recipes.ts'
import type { Recipe } from '../types/index.ts'
import { standardDrinks } from './calc.ts'

export const onlyMilk = (name: string): boolean => MILK_ONLY.includes(name)

/** Ce pseudo n'a pas droit à ce verre : bouton en gris, sans dire pourquoi. */
export const isForbidden = (name: string, recipe: Recipe): boolean =>
  onlyMilk(name) !== (recipe.id === MILK.id) || (SOFT_ONLY.includes(name) && standardDrinks(recipe) > 0)
