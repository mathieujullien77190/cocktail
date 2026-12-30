import Stars from '@/components/ui/Stars'
import { BAR_UID, ORDER_STATUS } from '@/constants'
import { recipeOf } from '@/helpers/stats'
import { waitOf, waitText } from '@/helpers/wait'
import type { MineProps } from './types'

/** Les commandes de l'invité, la dernière en haut. */
export const Mine = ({ title, orders, queue, ratings, onCancel, onGot, onRate }: MineProps) => (
  <section className="mine" aria-live="polite">
    <h2>{title}</h2>
    {orders.length === 0 && <p className="muted">Rien pour l’instant. Choisis un cocktail.</p>}
    <ul>
      {orders.toReversed().map((o) => (
        <li key={o.id} className={o.status}>
          <b>{recipeOf(o.cocktail)?.name ?? 'Cocktail inconnu'}</b>
          <span className={`state ${o.status}`}>{o.pending ? 'Envoi en cours…' : ORDER_STATUS[o.status]}</span>
          {(o.status === 'todo' || o.status === 'taken') && <span className="muted">{waitText(waitOf(o, queue))}</span>}
          {o.status === 'todo' && !o.pending && o.uid !== BAR_UID && <button type="button" className="action" onClick={() => onCancel(o.id)}>Annuler</button>}
          {o.status === 'taken' && !o.pending && <button type="button" className="action main" onClick={() => onGot(o.id)}>Je l’ai</button>}
          {o.status === 'served' && onRate && <Stars label={`Ta note pour ${recipeOf(o.cocktail)?.name}`} value={ratings.find((r) => r.cocktail === o.cocktail)?.stars ?? 0} onChange={(stars) => onRate(o, stars)} />}
        </li>
      ))}
    </ul>
  </section>
)
