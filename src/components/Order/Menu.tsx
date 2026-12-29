import { useEffect, useRef, useState } from 'react'
import PartyStats, { Achievements, Personal } from '@/components/Stats'
import Tabs from '@/components/ui/Tabs'
import { GUEST_VIEWS, MAX_ORDERS, RECIPES } from '@/constants'
import { standardDrinks } from '@/helpers/calc'
import { achievementsOf } from '@/helpers/achievements'
import { cancel, isOpen, joinParty, nextId, rate, reasonOf, send, watchFor, watchMine, watchParty, watchRatings } from '@/helpers/orders'
import { scoresOf } from '@/helpers/stats'
import type { Order, Party, Rating } from '@/types'
import { Drink } from './Drink'
import { Mine } from './Mine'
import type { MenuProps } from './types'

/** Le sans-alcool d'abord. */
const SECTIONS = [
  { title: 'Sans alcool', recipes: RECIPES.filter((r) => standardDrinks(r) === 0) },
  { title: 'Avec alcool', recipes: RECIPES.filter((r) => standardDrinks(r) > 0) },
]

export const Menu = ({ uid, guest, onLeave }: MenuProps) => {
  const [party, setParty] = useState<Party>()
  const [mine, setMine] = useState<Order[]>()
  const [forMe, setForMe] = useState<Order[]>([])
  const [ratings, setRatings] = useState<Rating[]>()
  const [member, setMember] = useState(false)
  const [feat, setFeat] = useState<string>()
  const known = useRef<string[]>(undefined)
  const [live, setLive] = useState(true)
  const [view, setView] = useState(GUEST_VIEWS[0].id)
  const [problem, setProblem] = useState<string>()

  useEffect(() => watchParty(guest.code, (found) => (found ? setParty(found) : onLeave('Aucune soirée avec ce code.')), (e) => setProblem(reasonOf(e))), [guest.code])
  useEffect(() => watchMine(uid, (orders, fresh) => { setMine(orders); setLive(fresh) }, (e) => setProblem(reasonOf(e))), [uid])

  const found = Boolean(party)
  useEffect(() => {
    if (found) joinParty(uid, guest.code).then(() => setMember(true), (e) => setProblem(reasonOf(e)))
  }, [found, uid, guest.code])
  useEffect(() => {
    if (!member) return
    const fail = (e: { code?: string }) => setProblem(reasonOf(e))
    const stops = [watchFor(guest.name, setForMe, fail), watchRatings(setRatings, fail)]
    return () => stops.forEach((stop) => stop())
  }, [member, guest.name])

  // Les siennes, et celles que le bar a passées pour lui.
  const all = [...(mine ?? []), ...forMe].sort((a, b) => a.at - b.at)
  const myRatings = (ratings ?? []).filter((r) => r.uid === uid)
  const done = achievementsOf(all, myRatings).filter((a) => a.done)
  const doneIds = done.map((a) => a.id).join()
  useEffect(() => {
    if (!mine || !ratings) return
    const fresh = done.find((a) => known.current && !known.current.includes(a.id))
    if (fresh) setFeat(`${fresh.icon} Haut fait débloqué : ${fresh.title}`)
    known.current = [...(known.current ?? []), ...done.map((a) => a.id)]
  }, [doneIds, !mine, !ratings])

  if (!party || !mine) return <main><p>{problem ?? 'Chargement…'}</p></main>

  const waiting = mine.find((o) => o.status === 'todo' || o.status === 'taken')
  // Une commande refusée ou annulée reste visible jusqu'à la suivante.
  const shown = all.filter((o) => o.status !== 'cancelled' || o === all.at(-1))
  const scores = scoresOf(ratings ?? [])
  const open = isOpen(party)
  const full = mine.length >= MAX_ORDERS
  const act = (work: Promise<void>) => {
    setProblem(undefined)
    work.catch((e) => setProblem(reasonOf(e)))
  }
  const show = (id: string) => {
    setView(id)
    setFeat(undefined)
    window.scrollTo(0, 0)
  }
  const order = (cocktail: string) => {
    act(send(nextId(uid, mine), uid, guest.name, guest.code, cocktail))
    show('commandes')
  }

  return (
    <main className="order" data-view={view}>
      <header className="top">
        <h1>Salut {guest.name}</h1>
        <p><button type="button" className="action" onClick={() => onLeave()}>Changer de pseudo ou de code</button></p>
        {!live && <p role="status" className="problem">Pas de réseau : ta commande partira quand il revient. Laisse la page ouverte.</p>}
        {!open && <p role="status" className="problem">Le bar ne prend plus de commandes.</p>}
        {problem && <p role="alert" className="problem">{problem}</p>}
        {feat && <p role="status" className="feat">{feat}</p>}
      </header>
      <div className="commandes">
        <Mine orders={shown} ratings={myRatings} onCancel={(id) => act(cancel(id))} onRate={(o, stars) => act(rate(uid, o, stars))} />
      </div>
      <div className="cocktails">
      {waiting && <p>Une commande à la fois : tu pourras recommander quand celle-ci sera servie.</p>}
      {full && <p role="status" className="problem">Tu as atteint {MAX_ORDERS} commandes, annulées comprises. Pour la suite, demande au bar.</p>}
      {SECTIONS.map(({ title, recipes }) => (
        <section key={title}>
          <h2>{title}</h2>
          {recipes.map((r) => <Drink key={r.id} recipe={r} score={scores[r.id]} blocked={Boolean(waiting) || !open || full} onOrder={() => order(r.id)} />)}
        </section>
      ))}
      </div>
      <section className="bilan">
        <h2>Mes stats</h2>
        <Personal orders={all} />
        <Achievements orders={all} ratings={myRatings} />
      </section>
      {member && <PartyStats shown={view === 'bilan'} ratings={ratings ?? []} onError={setProblem} />}
      <Tabs tabs={GUEST_VIEWS} value={view} onChange={show} />
    </main>
  )
}
