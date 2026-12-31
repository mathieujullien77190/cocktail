import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { isFilmed } from '@/components/Movie'
import { glassAt, scenesOf } from '@/components/Movie/script'
import { Stage } from '@/components/Movie/Stage'
import { MILK, RECIPES } from '@/constants'
import { LOOKS } from '@/constants/looks'

describe('films des recettes', () => {
  it('existent pour chaque cocktail, pas pour le biberon', () => {
    expect(RECIPES.filter((r) => !isFilmed(r.id))).toEqual([])
    expect(isFilmed(MILK.id)).toBe(false)
  })
  it.each(RECIPES.map((r) => [r.id, r] as const))('%s : tout y est une fois, dans un ordre qui se tient', (_, recipe) => {
    const scenes = scenesOf(recipe)
    const at = (test: (s: (typeof scenes)[number]) => boolean) => scenes.findIndex(test)
    expect(scenes.flatMap((s) => s.id ?? []).sort()).toEqual(recipe.lines.map((l) => l.id).sort())
    // La glace annoncée par la recette se voit, et seulement elle.
    expect(scenes.filter((s) => s.kind === 'ice' && s.into === 'tin')).toHaveLength(recipe.ice.shaker > 0 ? 1 : 0)
    expect(scenes.filter((s) => s.kind === 'ice' && s.into === 'glass')).toHaveLength(recipe.ice.glass > 0 ? 1 : 0)
    // Jamais de champagne dans le shaker : la pression le ferait s'ouvrir.
    const champagne = scenes.filter((s) => s.id === 'champagne')
    expect(champagne.every((s) => s.into === 'glass')).toBe(true)
    if (champagne.length > 0) expect(at((s) => s.id === 'champagne')).toBeGreaterThan(at((s) => s.kind === 'serve'))
    // Le verre finit plein, aux couleurs de la carte.
    expect(glassAt(recipe, scenes, scenes.length - 1, 1)).toEqual({ level: 1, fill: LOOKS[recipe.id].fill, ready: true })
  })
  it.each(RECIPES.map((r) => [r.id, r] as const))('%s : chaque image se dessine', (_, recipe) => {
    const scenes = scenesOf(recipe)
    for (const index of scenes.keys()) for (const part of [0, 0.3, 0.6, 0.9, 1]) {
      expect(renderToStaticMarkup(<Stage recipe={recipe} scenes={scenes} index={index} part={part} />)).not.toMatch(/NaN|undefined/)
    }
  })
})
