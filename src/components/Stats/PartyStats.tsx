import { useEffect, useState } from 'react'
import { reasonOf, watchOrders } from '@/helpers/orders'
import type { Order } from '@/types'
import { Stats } from './Stats'
import type { PartyStatsProps } from './types'

const WIDE = '(min-width: 701px)'

/** Toute la soirée, lue seulement quand elle se voit : protège le quota gratuit. */
export const PartyStats = ({ shown, ratings, onError }: PartyStatsProps) => {
  const [orders, setOrders] = useState<Order[]>()
  const active = shown || matchMedia(WIDE).matches
  useEffect(() => {
    // La première réponse vient du téléphone, incomplète : le classement serait faux un instant.
    if (active) return watchOrders((list, complete) => setOrders((old) => (complete ? list : old)), (e) => onError(reasonOf(e)))
  }, [active])
  return orders ? <Stats orders={orders} ratings={ratings} /> : <section className="bilan"><p>Chargement…</p></section>
}
