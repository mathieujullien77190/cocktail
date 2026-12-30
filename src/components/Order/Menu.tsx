import { useState } from 'react'
import PartyStats, { Achievements, Personal } from '@/components/Stats'
import Loading from '@/components/ui/Loading'
import Oops from '@/components/ui/Oops'
import Tabs from '@/components/ui/Tabs'
import { GUEST_VIEWS, HELPED, MAX_ORDERS, MILK, RECIPES, SOFT_ONLY } from '@/constants'
import { alreadyHad, lockOf } from '@/helpers/bonus'
import { standardDrinks } from '@/helpers/calc'
import { cancel, isOpen, nextId, numbered, payToSkip, rate, reasonOf, send, setStatus } from '@/helpers/orders'
import { isForbidden, onlyMilk } from '@/helpers/refusal'
import { recipeOf, scoresOf } from '@/helpers/stats'
import { waitFor } from '@/helpers/wait'
import type { Order } from '@/types'
import { Drink } from './Drink'
import { Mine } from './Mine'
import { Skip } from './Skip'
import type { MenuProps } from './types'
import { useFeat } from './useFeat'
import { useParty } from './useParty'
import { Whisky } from './Whisky'

const SECTIONS = [
  { id: 'strong', title: 'Avec alcool', recipes: RECIPES.filter((r) => standardDrinks(r) > 0) },
  { id: 'soft', title: 'Sans alcool', recipes: RECIPES.filter((r) => standardDrinks(r) === 0) },
]
/** Onglet ouvert d'abord : l'alcool, sauf pour qui n'en prend pas. */
const kindFor = (name: string) => (SOFT_ONLY.includes(name) ? 'soft' : 'strong')

export const Menu = ({ uid, guest, onLeave, onLogout }: MenuProps) => {
  const { party, all, queue, helped, ratings, member, live, problem, setProblem } = useParty(uid, guest, onLeave)
  const [other, setOther] = useState<string>()
  const [kind, setKind] = useState(kindFor(guest.name))
  const [view, setView] = useState(GUEST_VIEWS[0].id)
  const [joke, setJoke] = useState<string>()
  const myRatings = (ratings ?? []).filter((r) => r.uid === uid)
  const [feat, clearFeat] = useFeat(all, myRatings, Boolean(party && ratings))

  if (!party) return <main><Loading text="Chargement…" />{problem && <Oops text={problem} />}</main>

  // Pour soi, ou pour qui n'a pas de téléphone : chacun sa commande en cours.
  const target = other ? { uid: other, name: other, orders: numbered(other, helped) } : { uid, name: guest.name, orders: numbered(guest.name, all) }
  const waiting = target.orders.find((o) => o.status === 'todo' || o.status === 'taken')
  // Une commande refusée ou annulée reste visible jusqu'à la suivante.
  const visible = (list: Order[]) => list.filter((o) => o.status !== 'cancelled' || o === list.at(-1))
  const scores = scoresOf(ratings ?? [])
  const open = isOpen(party)
  const full = target.orders.length >= MAX_ORDERS
  const blocked = !open ? 'Soirée fermée' : waiting ? 'Déjà une commande en cours' : full ? 'Limite atteinte' : undefined
  const act = (work: Promise<void>) => {
    setProblem(undefined)
    work.catch((e) => setProblem(reasonOf(e)))
  }
  /** Commander pour quelqu'un d'autre, ou de nouveau pour soi. */
  const choose = (who?: string) => {
    setOther(who)
    setKind(kindFor(who ?? guest.name))
  }
  const show = (id: string) => {
    setView(id)
    clearFeat()
    setJoke(undefined)
    window.scrollTo(0, 0)
  }
  // Une fois par personne et par soirée.
  const skippable = all.some((o) => o.paid) ? undefined : numbered(guest.name, all).find((o) => o.status === 'todo' && !o.pending)
  const order = (cocktail: string) => {
    act(send(nextId(target.name, target.orders), target.uid, target.name, party.code, cocktail))
    // Prêt pour la personne suivante.
    choose()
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
        {!open && <p role="status" className="problem">La soirée est fermée : plus de commandes.</p>}
        {joke && <p role="status" className="feat">{joke}</p>}
        {feat && <p role="status" className="feat">{feat}</p>}
      </header>
      <div className="commandes">
        <Mine title="Mes commandes" orders={visible(all)} queue={queue} ratings={myRatings} onCancel={(id) => act(cancel(id))} onGot={(id) => act(setStatus(id, 'served'))} onRate={(o, stars) => act(rate(uid, o, stars))} />
        {skippable && <Skip order={skippable} queue={queue} onPay={(text) => { setJoke(text); act(payToSkip(skippable.id)) }} />}
        {HELPED.map((n) => ({ n, orders: helped.filter((o) => o.name === n) })).filter((x) => x.orders.length > 0).map((x) => <Mine key={x.n} title={`Pour ${x.n}`} orders={visible(x.orders)} queue={queue} ratings={[]} onCancel={(id) => act(cancel(id))} onGot={(id) => act(setStatus(id, 'served'))} />)}
      </div>
      <div className="cocktails">
      <p className="buttons for" role="group" aria-label="Commander pour">
        <b>Pour ?</b>
        <button type="button" className="action" aria-pressed={!other} onClick={() => choose()}>Moi</button>
        {HELPED.map((n) => <button type="button" className="action" key={n} aria-pressed={n === other} onClick={() => choose(n)}>{n}</button>)}
      </p>
      <p className="kinds" role="group" aria-label="Avec ou sans alcool">
        {SECTIONS.map(({ id, title }) => <button type="button" className={id} key={id} aria-pressed={id === kind} onClick={() => setKind(id)}>{title}</button>)}
      </p>
      {waiting && (
        <p role="status" className="problem">
          Une commande à la fois par personne, et pour {target.name}, {recipeOf(waiting.cocktail)?.name ?? 'un cocktail'} est en cours. {waiting.status === 'todo' ? 'À attendre, ou à annuler dans Commandes.' : 'Le bar la prépare : trop tard pour annuler.'}
        </p>
      )}
      {full && <p role="status" className="problem">Limite atteinte : {MAX_ORDERS} commandes, annulées comprises. Pour la suite, demande au bar.</p>}
      {SECTIONS.map(({ id, title, recipes }) => (
        <section key={id} aria-label={title} hidden={id !== kind}>
          {id === 'strong' && onlyMilk(target.name) && <Whisky />}
          {(id === 'soft' && onlyMilk(target.name) ? [MILK, ...recipes] : recipes).map((r) => {
            const refused = party.out.includes(r.id) ? 'Il n’y en a plus' : alreadyHad(r, all)
            const forbidden = isForbidden(target.name, r)
            return <Drink key={r.id} recipe={r} score={scores[r.id]} wait={blocked || refused || forbidden ? undefined : waitFor(r, queue)} blocked={blocked} refused={refused} forbidden={forbidden} locked={lockOf(r, all)} onOrder={() => order(r.id)} />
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
      <Tabs tabs={GUEST_VIEWS} value={view} onChange={show} />
      {problem && <Oops text={problem} onClose={() => setProblem(undefined)} />}
    </main>
  )
}
