import { RECIPES } from '@/constants'
import { standardDrinks } from '@/helpers/calc'

export const SECTIONS = [
  { id: 'strong', title: 'Avec alcool', recipes: RECIPES.filter((r) => standardDrinks(r) > 0) },
  { id: 'soft', title: 'Sans alcool', recipes: RECIPES.filter((r) => standardDrinks(r) === 0) },
]
