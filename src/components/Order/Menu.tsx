import { useEffect, useRef, useState } from 'react'
import PartyStats, { Achievements, Personal } from '@/components/Stats'
import Popup from '@/components/ui/Popup'
import Tabs from '@/components/ui/Tabs'
import { GUEST_VIEWS, HELPED, MAX_ORDERS, RECIPES } from '@/constants'
import { standardDrinks } from '@/helpers/calc'
import { achievementsOf } from '@/helpers/achievements'
import { cancel, isOpen, joinParty, logVisit, nextId, numbered, payToSkip, rate, reasonOf, send, setStatus, watchFor, watchMine, watchHelped, watchParty, watchQueue, watchRatings } from '@/helpers/orders'
import { refusalOf } from '@/helpers/refusal'
import { recipeOf, scoresOf } from '@/helpers/stats'
import { waitFor } from '@/helpers/wait'
import type { Order, Party, Rating } from '@/types'
import { Drink } from './Drink'
import { Mine } from './Mine'
import type { MenuProps } from './types'

/** Le sans-alcool d'abord. */
const SECTIONS = [
  { title: 'Sans alcool', recipes: RECIPES.filter((r) => standardDrinks(r) === 0) },
  { title: 'Avec alcool', recipes: RECIPES.filter((r) => standardDrinks(r) > 0) },
]

export const Menu = ({ uid, guest, onLeave, onLogout }: MenuProps) => {
  const [party, setParty] = useState<Party>()
  const [mine, setMine] = useState<Order[]>()
  const [forMe, setForMe] = useState<Order[]>([])
  const [queue, setQueue] = useState<Order[]>([])
  const [helped, setHelped] = useState<Order[]>([])
  const [other, setOther] = useState<string>()
  const [ratings, setRatings] = useState<Rating[]>()
  const [member, setMember] = useState(false)
  const [feat, setFeat] = useState<string>()
  const known = useRef<string[]>(undefined)
  const [live, setLive] = useState(true)
  const [view, setView] = useState(GUEST_VIEWS[0].id)
  const [problem, setProblem] = useState<string>()
  const [paying, setPaying] = useState(false)
  const [joke, setJoke] = useState<string>()

  useEffect(() => watchParty(guest.code, (found) => (found ? setParty(found) : onLeave('Aucune soirée avec ce code.')), (e) => setProblem(reasonOf(e))), [guest.code])
  useEffect(() => watchMine(uid, (orders, fresh) => { setMine(orders); setLive(fresh) }, (e) => setProblem(reasonOf(e))), [uid])

  const found = Boolean(party)
  useEffect(() => {
    if (!found) return
    joinParty(uid, guest.code, guest.name).then(() => {
      setMember(true)
      void logVisit(uid, guest.code, guest.name)
    }, (e) => setProblem(reasonOf(e)))
  }, [found, uid, guest.code, guest.name])
  useEffect(() => {
    if (!member) return
    const fail = (e: { code?: string }) => setProblem(reasonOf(e))
    const stops = [watchFor(guest.name, setForMe, fail), watchHelped(setHelped, fail), watchQueue(setQueue, fail), watchRatings(setRatings, fail)]
    return () => stops.forEach((stop) => stop())
  }, [member, guest.name])

  // Les siennes, celles d'un autre téléphone au même pseudo, et celles que le bar a passées.
  const all = [...new Map([...(mine ?? []).filter((o) => o.name === guest.name), ...forMe].map((o) => [o.id, o])).values()].sort((a, b) => a.at - b.at)
  const myRatings = (ratings ?? []).filter((r) => r.uid === uid)
  const done = achievementsOf(all, myRatings).filter((a) => a.done)
  const doneIds = done.map((a) => a.id).join()
  useEffect(() => {
    if (!mine || !ratings) return
    const fresh = done.find((a) => known.current && !known.current.includes(a.id))
    if (fresh) setFeat(`${fresh.icon} Haut fait débloqué : ${fresh.title}`)
    known.current = [...(known.current ?? []), ...done.map((a) => a.id)]
  }, [doneIds, !mine, !ratings])

  // Sans réseau, un invité déjà entré garde sa carte.
  if (!party || !mine || (!member && live)) return <main><p>{problem ?? 'Chargement…'}</p></main>

  // Pour soi, ou pour qui n'a pas de téléphone : chacun sa commande en cours.
  const target = other ? { uid: other, name: other, orders: numbered(other, helped) } : { uid, name: guest.name, orders: numbered(guest.name, all) }
  const waiting = target.orders.find((o) => o.status === 'todo' || o.status === 'taken')
  // Une commande refusée ou annulée reste visible jusqu'à la suivante.
  const visible = (list: Order[]) => list.filter((o) => o.status !== 'cancelled' || o === list.at(-1))
  const scores = scoresOf(ratings ?? [])
  const open = isOpen(party)
  const full = target.orders.length >= MAX_ORDERS
  const blocked = !open ? 'Bar fermé' : waiting ? 'Déjà une commande en cours' : full ? 'Limite atteinte' : undefined
  const act = (work: Promise<void>) => {
    setProblem(undefined)
    work.catch((e) => setProblem(reasonOf(e)))
  }
  const show = (id: string) => {
    setView(id)
    setFeat(undefined)
    setJoke(undefined)
    window.scrollTo(0, 0)
  }
  // Pour rire, à sa demande : rien n'est payé, et qui paie passe dernier. Une fois par personne et par soirée.
  const skippable = all.some((o) => o.paid) ? undefined : numbered(guest.name, all).find((o) => o.status === 'todo' && !o.pending)
  const pay = (mineNow: Order) => {
    const passed = queue.filter((o) => o.status === 'todo' && o.at > mineNow.at).length
    setPaying(false)
    setJoke(`💸 Merci pour les 100 € ! ${passed > 0 ? `Dans ta précipitation, tu as trébuché : tu viens de passer dernier de la file, derrière ${passed} commande${passed > 1 ? 's' : ''} de plus.` : 'Tu étais déjà dernier de la file. Tu le restes, mais avec 100 € de moins.'} (Pour rire : rien n’est débité.)`)
    act(payToSkip(mineNow.id))
  }
  const order = (cocktail: string) => {
    act(send(nextId(target.name, target.orders), target.uid, target.name, guest.code, cocktail))
    // Prêt pour la personne suivante.
    setOther(undefined)
    show('commandes')
  }

  return (
    <main className="order" data-view={view}>
      <div className="pseudo">
        <h1>{guest.name}</h1>
        <button type="button" className="action" aria-label="Me déconnecter" onClick={onLogout}>✕</button>
      </div>
      <header className="top">
        {!live && <p role="status" className="problem">Pas de réseau : ta commande partira quand il revient. Laisse la page ouverte.</p>}
        {!open && <p role="status" className="problem">Le bar ne prend plus de commandes.</p>}
        {problem && <p role="alert" className="problem">{problem}</p>}
        {joke && <p role="status" className="feat">{joke}</p>}
        {feat && <p role="status" className="feat">{feat}</p>}
      </header>
      <div className="commandes">
        <Mine title="Mes commandes" orders={visible(all)} queue={queue} ratings={myRatings} onCancel={(id) => act(cancel(id))} onGot={(id) => act(setStatus(id, 'served'))} onRate={(o, stars) => act(rate(uid, o, stars))} />
        {skippable && <button type="button" className="action skip" onClick={() => setPaying(true)}>Passer devant tout le monde</button>}
        {HELPED.map((n) => ({ n, orders: helped.filter((o) => o.name === n) })).filter((x) => x.orders.length > 0).map((x) => <Mine key={x.n} title={`Pour ${x.n}`} orders={visible(x.orders)} queue={queue} ratings={[]} onCancel={(id) => act(cancel(id))} onGot={(id) => act(setStatus(id, 'served'))} />)}
      </div>
      <div className="cocktails">
      <p className="buttons" role="group" aria-label="Commander pour">
        <button type="button" className="action" aria-pressed={!other} onClick={() => setOther(undefined)}>Pour moi</button>
        {HELPED.map((n) => <button type="button" className="action" key={n} aria-pressed={n === other} onClick={() => setOther(n)}>Pour {n}</button>)}
      </p>
      {waiting && (
        <p role="status" className="problem">
          Une commande à la fois par personne, et pour {target.name}, {recipeOf(waiting.cocktail)?.name ?? 'un cocktail'} est en cours. {waiting.status === 'todo' ? 'À attendre, ou à annuler dans Commandes.' : 'Le bar la prépare : trop tard pour annuler.'}
        </p>
      )}
      {full && <p role="status" className="problem">Limite atteinte : {MAX_ORDERS} commandes, annulées comprises. Pour la suite, demande au bar.</p>}
      {SECTIONS.map(({ title, recipes }) => (
        <section key={title}>
          <h2>{title}</h2>
          {recipes.map((r) => {
            const refused = refusalOf(target.name, r)
            return <Drink key={r.id} recipe={r} score={scores[r.id]} wait={blocked || refused ? undefined : waitFor(r, queue)} blocked={blocked} refused={refused} onOrder={() => order(r.id)} />
          })}
        </section>
      ))}
      </div>
      <section className="bilan">
        <h2>Mes stats</h2>
        <Personal orders={all} />
        <Achievements orders={all} ratings={myRatings} />
      </section>
      {member && <PartyStats shown={view === 'bilan'} ratings={ratings ?? []} onError={setProblem} />}
      {paying && skippable && <Popup title="Payer 100 € pour être servi dans la seconde" action="Payer" cancel="Attendre" onClose={() => setPaying(false)} onAction={() => pay(skippable)} />}
      <Tabs tabs={GUEST_VIEWS} value={view} onChange={show} />
    </main>
  )
}
