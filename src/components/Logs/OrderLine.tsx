import { BAR_UID, ORDER_STATUS } from '@/constants'
import { recipeOf } from '@/helpers/stats'
import { moment, signature } from './helpers'
import type { OrderLineProps } from './types'

/** Une commande : pour qui, quoi, où elle en est, et d'où elle vient. */
export const OrderLine = ({ order }: OrderLineProps) => (
  <li className="ordered">
    <span>{moment(order.at)}</span>
    <b>{order.name} : {recipeOf(order.cocktail)?.name ?? 'Cocktail inconnu'}</b>
    <small>
      {ORDER_STATUS[order.status]}{order.servedAt !== undefined && `, ${moment(order.servedAt)}`} · {order.uid === BAR_UID ? 'commandé par le bar' : order.uid === order.name ? 'commandé par un invité' : <span className="code">{signature(order.uid)}</span>}
    </small>
  </li>
)
