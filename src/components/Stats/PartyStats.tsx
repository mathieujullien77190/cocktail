import { useEffect, useState } from 'react'
import Loading from '@/components/ui/Loading'
import { reasonOf, watchOrders } from '@/helpers/orders'
import type { Order } from '@/types'
import { Stats } from './Stats'
import type { PartyStatsProps } from './types'

/** Toute la soirée, lue seulement quand elle se voit : protège le quota gratuit. */
export const PartyStats = ({ shown, ratings, onError }: PartyStatsProps) => {
  const [orders, setOrders] = useState<Order[]>()
  useEffect(() => {
    // La première réponse vient du téléphone, incomplète : le classement serait faux un instant.
    if (shown) return watchOrders((list, complete) => setOrders((old) => (complete ? list : old)), (e) => onError(reasonOf(e)))
  }, [shown])
  return orders ? <Stats orders={orders} ratings={ratings} /> : <section className="bilan"><Loading text="Chargement…" /></section>
}
