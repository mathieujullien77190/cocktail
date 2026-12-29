import { ORDER_STATUS } from '@/constants'
import { recipeOf } from '@/helpers/stats'
import type { MineProps } from './types'

/** Les commandes de l'invité, la dernière en haut. */
export const Mine = ({ orders, onCancel }: MineProps) => (
  <section className="mine" aria-live="polite">
    <h2>Mes commandes</h2>
    <ul>
      {orders.toReversed().map((o) => (
        <li key={o.id} className={o.status}>
          <b>{recipeOf(o.cocktail)?.name ?? 'Cocktail inconnu'}</b>
          <span className={`state ${o.status}`}>{o.pending ? 'Envoi en cours…' : o.status === 'ready' ? 'Prêt, viens le chercher !' : ORDER_STATUS[o.status]}</span>
          {o.status === 'todo' && !o.pending && <button type="button" className="action" onClick={() => onCancel(o.id)}>Annuler</button>}
        </li>
      ))}
    </ul>
  </section>
)
