import { useState } from 'react'
import Glass from '@/components/ui/Glass'
import Popup from '@/components/ui/Popup'
import { LOOKS } from '@/constants/looks'
import { MAX_STARS } from '@/constants'
import { ingredientOf, standardDrinks } from '@/helpers/calc'
import { decimal } from '@/helpers/format'
import { waitText } from '@/helpers/wait'
import type { DrinkProps } from './types'

export const Drink = ({ recipe, score, wait, blocked, refused, forbidden, locked, onOrder }: DrinkProps) => {
  const drinks = standardDrinks(recipe)
  const [asked, setAsked] = useState(false)
  const close = () => setAsked(false)
  return (
    <>
      <article className={`card drink${drinks > 0 ? '' : ' soft'}${recipe.extra ? ' extra' : ''}${recipe.bonus ? ' bonus' : ''}${refused ? ' refused' : ''}`} id={recipe.id}>
        <header>
          <Glass shape={recipe.shape} look={LOOKS[recipe.id]} id={recipe.id} />
          <div>
            <h3>{recipe.name}</h3>
            <p className="muted">{recipe.teaser ?? recipe.lines.map((l) => ingredientOf(l.id).name.replace(/, pour.*/, '')).join(', ')}</p>
            {score && <p>★ {decimal(score.average)} sur {MAX_STARS} <span className="muted">({score.count} note{score.count > 1 ? 's' : ''})</span></p>}
            <p>{drinks > 0 ? `${decimal(drinks)} verres standard d’alcool` : <strong className="soft-tag">Sans alcool</strong>}</p>
          </div>
        </header>
        {wait !== undefined && <p className="muted">Attente estimée {waitText(wait)}</p>}
        {!onOrder && recipe.late && <p><strong>{recipe.late}</strong></p>}
        {!onOrder && refused && <p><strong>{refused}</strong></p>}
        {onOrder && <button type="button" className="action main" disabled={forbidden || Boolean(refused ?? blocked)} onClick={locked ? () => setAsked(true) : onOrder}>{refused ?? blocked ?? 'Commander'}</button>}
      </article>
      {asked && locked && <Popup title={locked} action="J’ai compris" onClose={close} onAction={close} />}
    </>
  )
}
