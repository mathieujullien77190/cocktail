import type { Layer } from '@/components/ui/Glass/types'
import { COLOURS } from '@/constants'
import type { Recipe } from '@/types'

/** Les liquides seulement. */
export const layersOf = (recipe: Recipe): Layer[] => {
  const liquid = recipe.lines.filter((l) => COLOURS[l.id]).map((l) => ({ colour: COLOURS[l.id], cl: l.amount }))
  const total = liquid.reduce((sum, l) => sum + l.cl, 0)
  return liquid.map(({ colour, cl }) => ({ colour, share: cl / total }))
}
