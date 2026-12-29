import Warning from '@/components/ui/Warning'
import { ORDER_STATUS } from '@/constants'
import { ingredientOf } from '@/helpers/calc'
import { iceText, quantity } from '@/helpers/format'
import { setStatus } from '@/helpers/orders'
import { recipeOf } from '@/helpers/stats'
import type { OrderStatus } from '@/types'
import { REFUSED } from './constants'
import { minutes } from './helpers'
import type { RowProps } from './types'

export const Row = ({ order, rank, now, onError }: RowProps) => {
  const recipe = recipeOf(order.cocktail)
  const move = (status: OrderStatus) => setStatus(order.id, status).catch(() => onError(REFUSED))
  return (
    <li className={order.status}>
      <div className="who">
        <b>{recipe?.name ?? 'Cocktail inconnu'}</b>
        <span>pour <strong>{order.name}</strong>, {minutes(now - order.at)}</span>
        {rank > 0 && <small className={rank >= 3 ? 'many' : undefined}>{rank === 1 ? '1er' : `${rank}e`} verre avec alcool</small>}
      </div>
      <div className="buttons">
        {order.status === 'todo' && <button type="button" className="action main" onClick={() => move('ready')}>Prêt</button>}
        {order.status !== 'served' && <button type="button" className={order.status === 'ready' ? 'action main' : 'action'} onClick={() => move('served')}>Servi</button>}
        {order.status !== 'todo' && <button type="button" className="action" aria-label={`Revenir en arrière, ${ORDER_STATUS[order.status]}`} onClick={() => move(order.status === 'served' ? 'ready' : 'todo')}>Annuler</button>}
      </div>
      {recipe && order.status === 'todo' && (
        <details>
          <summary>Recette</summary>
          <p>{recipe.glass}. Glaçons : {iceText(recipe.ice)}.</p>
          <ul>{recipe.lines.map((l) => <li key={l.id}>{l.text ?? quantity(l.amount, ingredientOf(l.id).unit)} · {ingredientOf(l.id).name}</li>)}</ul>
          <ol>{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          {recipe.garnish && <p>Déco : {recipe.garnish}</p>}
          {recipe.warning && <Warning {...recipe.warning} />}
        </details>
      )}
    </li>
  )
}
