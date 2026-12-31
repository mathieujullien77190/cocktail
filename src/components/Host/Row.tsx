import { useState } from 'react'
import Movie, { isFilmed } from '@/components/Movie'
import Glass from '@/components/ui/Glass'
import Warning from '@/components/ui/Warning'
import { BAR_UID, HELPED, ORDER_STATUS } from '@/constants'
import { LOOKS } from '@/constants/looks'
import { ingredientOf } from '@/helpers/calc'
import { iceText, quantity } from '@/helpers/format'
import { block, reasonOf, removeOrder, setStatus } from '@/helpers/orders'
import { recipeOf } from '@/helpers/stats'
import type { OrderStatus } from '@/types'
import { minutes } from './helpers'
import type { RowProps } from './types'

export const Row = ({ order, rank, now, onError }: RowProps) => {
  const [sure, setSure] = useState(false)
  const [filming, setFilming] = useState(false)
  const recipe = recipeOf(order.cocktail)
  const making = order.status === 'todo' || order.status === 'taken'
  const act = (work: Promise<void>) => work.catch((e) => onError(reasonOf(e)))
  const move = (status: OrderStatus) => act(setStatus(order.id, status))
  return (
    <li className={order.status}>
      <div className="who">
        <b>{recipe?.name ?? 'Cocktail inconnu'}</b>
        <span>pour <strong>{order.name}</strong>, {minutes(now - order.at)}</span>
        {rank > 0 && <small className={rank >= 3 ? 'many' : undefined}>{rank === 1 ? '1er' : `${rank}e`} verre avec alcool</small>}
      </div>
      <div className="buttons">
        {order.status === 'todo' && <button type="button" className="action main" onClick={() => move('taken')}>Prendre</button>}
        {order.status === 'todo' && <button type="button" className="action" onClick={() => move('cancelled')}>Refuser</button>}
        {order.status === 'taken' && <button type="button" className="action main" onClick={() => move('served')}>Servi</button>}
        {order.status === 'taken' && <button type="button" className="action" aria-label={`Annuler : ${ORDER_STATUS.taken}`} onClick={() => move('todo')}>Annuler</button>}
        {order.status === 'served' && !sure && <button type="button" className="action" onClick={() => setSure(true)}>Supprimer</button>}
        {sure && <button type="button" className="action main" onClick={() => act(removeOrder(order.id))}>Oui, supprimer</button>}
        {sure && <button type="button" className="action" onClick={() => setSure(false)}>Non</button>}
        {making && isFilmed(order.cocktail) && <button type="button" className="action see" onClick={() => setFilming(true)}>▶ Voir</button>}
      </div>
      {recipe && filming && <Movie recipe={recipe} onClose={() => setFilming(false)} />}
      {making && (
        <details open={order.status === 'taken'}>
          <summary>Recette</summary>
          {recipe && <>
          <div className="serve">
            <Glass shape={recipe.shape} look={LOOKS[recipe.id]} id={order.id} />
            <p>{recipe.glass}. Glaçons : {iceText(recipe.ice)}.</p>
          </div>
          <ul>{recipe.lines.map((l) => <li key={l.id}>{l.text ?? quantity(l.amount, ingredientOf(l.id).unit)} · {ingredientOf(l.id).name}</li>)}</ul>
          <ol>{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          {recipe.garnish && <p>Déco : {recipe.garnish}</p>}
          {recipe.warning && <Warning {...recipe.warning} />}
          </>}
          <p className="buttons">
            {![BAR_UID, ...HELPED].includes(order.uid) && <button type="button" className="action" onClick={() => act(block(order))}>Bloquer {order.name}</button>}
          </p>
        </details>
      )}
    </li>
  )
}
