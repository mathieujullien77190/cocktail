import { useEffect, useState } from 'react'
import Loading from '@/components/ui/Loading'
import Oops from '@/components/ui/Oops'
import { enter, reasonOf, watchOrders, watchParty, watchReader, watchVisits } from '@/helpers/orders'
import { useUser } from '@/helpers/useUser'
import type { Order, Visit } from '@/types'
import { Lock } from './Lock'
import { Timeline } from './Timeline'

/** Page sans aucun lien vers elle. Ce qui protège, c'est le code, vérifié par les règles : le dépôt est public. */
export const Logs = () => {
  const user = useUser()
  const uid = user?.uid
  const [reader, setReader] = useState<boolean>()
  const [visits, setVisits] = useState<Visit[]>()
  const [orders, setOrders] = useState<Order[]>()
  const [bar, setBar] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const fail = (e: { code?: string }) => setProblem(reasonOf(e))

  useEffect(() => {
    if (user === null) enter().catch(fail)
  }, [user])
  useEffect(() => {
    if (uid) return watchReader(uid, setReader, fail)
  }, [uid])
  useEffect(() => {
    if (!reader) return
    const stops = [watchVisits(setVisits, fail), watchOrders(setOrders, fail), watchParty((party) => setBar(party?.network), fail)]
    return () => stops.forEach((stop) => stop())
  }, [reader])

  if (problem) return <main><Oops text={problem} /></main>
  if (uid && reader === false) return <Lock uid={uid} />
  if (!visits || !orders) return <main><Loading text="Chargement…" /></main>
  return (
    <main>
      <h1>Journal</h1>
      <h2>Connexions ({visits.length}), commandes ({orders.length})</h2>
      <Timeline visits={visits} orders={orders} bar={bar} />
    </main>
  )
}
