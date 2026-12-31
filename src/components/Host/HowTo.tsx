import { useState } from 'react'
import { scenesOf } from '@/components/Movie/script'
import Glass from '@/components/ui/Glass'
import Warning from '@/components/ui/Warning'
import { LOOKS } from '@/constants/looks'
import { ingredientOf } from '@/helpers/calc'
import { BATCHES, isBatched, lineText } from '@/helpers/batch'
import { decimal, iceText } from '@/helpers/format'
import type { HowToProps } from './types'

/** La recette en entier : verre, glaçons, quantités, étapes, déco, avertissement. Au shaker ou au blender, pour un à quatre verres à la fois, à sa demande. */
export const HowTo = ({ recipe, id }: HowToProps) => {
  const [times, setTimes] = useState(1)
  const batched = isBatched(recipe)
  const mixed = batched ? scenesOf(recipe).filter((s) => s.into === 'tin' && s.id) : []
  const volume = times * mixed.reduce((sum, s) => sum + s.amount!, 0)
  const { shaker, glass } = recipe.ice
  return (
    <>
      {batched && (
        <p className="buttons batch" role="group" aria-label="Combien à la fois">
          {BATCHES.map((n) => <button type="button" className="action" key={n} aria-pressed={n === times} onClick={() => setTimes(n)}>{n}</button>)}
        </p>
      )}
      <div className="serve">
        <Glass shape={recipe.shape} look={LOOKS[recipe.id]} id={id} />
        <p>{recipe.glass}. Glaçons : {iceText({ shaker: shaker * times, glass }, times > 1)}.</p>
      </div>
      <ul>{recipe.lines.map((l) => <li key={l.id}>{lineText(l, times, !l.garnish && !mixed.some((s) => s.id === l.id))} · {ingredientOf(l.id).name}</li>)}</ul>
      {times > 1 && <p className="muted">{decimal(volume)} cl en tout dans le {recipe.method.toLowerCase()}{shaker > 0 && ', sans la glace'}. Si ça ne tient pas, fais-le en plusieurs fois.</p>}
      <ol>{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {recipe.garnish && <p>Déco : {recipe.garnish}</p>}
      {recipe.warning && <Warning {...recipe.warning} />}
    </>
  )
}
