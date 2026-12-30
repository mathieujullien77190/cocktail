import Glass from '@/components/ui/Glass'
import { MAX_STARS } from '@/constants'
import { ingredientOf, standardDrinks } from '@/helpers/calc'
import { decimal } from '@/helpers/format'
import { layersOf } from '@/helpers/layers'
import { waitText } from '@/helpers/wait'
import type { DrinkProps } from './types'

export const Drink = ({ recipe, score, wait, blocked, refused, onOrder }: DrinkProps) => {
  const drinks = standardDrinks(recipe)
  return (
    <article className={`card drink${drinks > 0 ? '' : ' soft'}${recipe.extra ? ' extra' : ''}${refused ? ' refused' : ''}`} id={recipe.id}>
      <header>
        <Glass shape={recipe.shape} layers={layersOf(recipe)} id={recipe.id} />
        <div>
          <h3>{recipe.name}</h3>
          <p className="muted">{recipe.lines.map((l) => ingredientOf(l.id).name.replace(/, pour.*/, '')).join(', ')}</p>
          {score && <p>★ {decimal(score.average)} sur {MAX_STARS} <span className="muted">({score.count} note{score.count > 1 ? 's' : ''})</span></p>}
          <p>{drinks > 0 ? `${decimal(drinks)} verres standard d’alcool` : <strong className="soft-tag">Sans alcool</strong>}</p>
        </div>
      </header>
      {wait !== undefined && <p className="muted">Attente estimée {waitText(wait)}</p>}
      <button type="button" className="action main" disabled={Boolean(refused ?? blocked)} onClick={onOrder}>{refused ?? blocked ?? 'Commander'}</button>
    </article>
  )
}
