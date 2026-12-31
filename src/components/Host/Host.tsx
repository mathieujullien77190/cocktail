import { useEffect, useState } from 'react'
import Loading from '@/components/ui/Loading'
import Oops from '@/components/ui/Oops'
import Tabs from '@/components/ui/Tabs'
import { HOST_VIEWS, STORAGE } from '@/constants'
import { enter, leaveBar, markNetwork, reasonOf, watchBlocked, watchHost, watchOrders, watchParties } from '@/helpers/orders'
import { useStored } from '@/helpers/useStored'
import { useUser } from '@/helpers/useUser'
import type { Blocked, Order, Party } from '@/types'
import { BlockedList } from './BlockedList'
import { Header } from './Header'
import { Password } from './Password'
import { PartyPanel } from './PartyPanel'
import { Queue } from './Queue'
import { Remaining } from './Remaining'
import { Take } from './Take'

/** Page du bar, pour qui a le mot de passe : les règles de la base refusent tout aux autres. */
export const Host = () => {
  const user = useUser()
  const [host, setHost] = useState<boolean>()
  const [party, setParty] = useState<Party | null>()
  const [orders, setOrders] = useState<Order[]>()
  const [blocked, setBlocked] = useState<Blocked[]>([])
  const [live, setLive] = useState(true)
  const [problem, setProblem] = useState<string>()
  const [stored, setView] = useStored(STORAGE.bar, HOST_VIEWS[0].id)
  // Commandes désactivées : plus rien à prendre, donc plus d'onglets.
  const menu = party?.menu === true
  const view = !menu && HOST_VIEWS.some((v) => v.id === stored) ? stored : HOST_VIEWS[0].id
  const uid = user?.uid
  const show = (id: string) => {
    setView(id)
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (user === null) enter().catch((e) => setProblem(reasonOf(e)))
  }, [user])
  useEffect(() => {
    if (uid) return watchHost(uid, setHost, (e) => setProblem(reasonOf(e)))
  }, [uid])
  useEffect(() => {
    if (!host) return
    const fail = (e: { code?: string }) => setProblem(reasonOf(e))
    const stops = [watchParties(setParty, fail), watchOrders((next, fresh) => { setOrders(next); setLive(fresh) }, fail), watchBlocked(setBlocked, fail)]
    return () => stops.forEach((stop) => stop())
  }, [host])

  const code = host ? party?.code : undefined
  useEffect(() => {
    if (code) void markNetwork(code)
  }, [code])

  const todo = orders?.filter((o) => o.status === 'todo').length ?? 0
  useEffect(() => {
    document.title = todo > 0 ? `(${todo}) Bar` : 'Bar'
  }, [todo])

  if (host === false && uid) return <Password uid={uid} />
  if (!uid || !host || party === undefined || !orders) return <main><Loading text="Chargement…" />{problem && <Oops text={problem} />}</main>

  return (
    <main className="host" data-view={view}>
      {view === 'commandes' && <Header onLogout={() => { leaveBar(uid).catch((e) => setProblem(reasonOf(e))) }} />}
      {!live && <p role="status" className="problem">Pas de réseau : les nouvelles commandes n’arrivent pas. Celles-ci restent, et tes boutons repartiront au retour.</p>}
      <div className="commandes">
        <PartyPanel party={party} onError={setProblem} />
        {(!menu || orders.some((o) => o.status === 'todo' || o.status === 'taken')) && <Queue orders={orders} onError={setProblem} />}
        {party && <Remaining party={party} orders={orders} onError={setProblem} />}
        {!menu && <BlockedList list={blocked} onError={setProblem} />}
      </div>
      <Take party={party} onSent={() => show('commandes')} onError={setProblem} />
      {!menu && <Tabs tabs={HOST_VIEWS} value={view} onChange={show} />}
      {problem && <Oops text={problem} onClose={() => setProblem(undefined)} />}
    </main>
  )
}
