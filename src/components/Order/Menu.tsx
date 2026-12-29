import { useEffect, useState } from 'react'
import { Personal } from '@/components/Stats'
import Tabs from '@/components/ui/Tabs'
import { GUEST_VIEWS, MAX_ORDERS, RECIPES } from '@/constants'
import { standardDrinks } from '@/helpers/calc'
import { cancel, isOpen, nextId, reasonOf, send, watchMine, watchParty } from '@/helpers/orders'
import type { Order, Party } from '@/types'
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
  const [live, setLive] = useState(true)
  const [view, setView] = useState(GUEST_VIEWS[0].id)
  const [problem, setProblem] = useState<string>()

  useEffect(() => watchParty(guest.code, (found) => (found ? setParty(found) : onLeave('Aucune soirée avec ce code.')), (e) => setProblem(reasonOf(e))), [guest.code])
  useEffect(() => watchMine(uid, (orders, fresh) => { setMine(orders); setLive(fresh) }, (e) => setProblem(reasonOf(e))), [uid])

  if (!party || !mine) return <main><p>{problem ?? 'Chargement…'}</p></main>

  const waiting = mine.find((o) => o.status === 'todo' || o.status === 'taken')
  // Une commande refusée ou annulée reste visible jusqu'à la suivante.
  const shown = mine.filter((o) => o.status !== 'cancelled' || o === mine.at(-1))
  const open = isOpen(party)
  const full = mine.length >= MAX_ORDERS
  const act = (work: Promise<void>) => {
    setProblem(undefined)
    work.catch((e) => setProblem(reasonOf(e)))
  }
  const order = (cocktail: string) => {
    act(send(nextId(uid, mine), uid, guest.name, guest.code, cocktail))
    window.scrollTo(0, 0)
  }

  return (
    <main className="order" data-view={view}>
      <header className="top">
        <h1>Salut {guest.name}</h1>
        <p><button type="button" className="action" onClick={() => onLeave()}>Changer de pseudo ou de code</button></p>
        {!live && <p role="status" className="problem">Pas de réseau : ta commande partira quand il revient. Laisse la page ouverte.</p>}
        {!open && <p role="status" className="problem">Le bar ne prend plus de commandes.</p>}
        {problem && <p role="alert" className="problem">{problem}</p>}
      </header>
      <div className="commandes">
      {shown.length > 0 && <Mine orders={shown} onCancel={(id) => act(cancel(id))} />}
      {waiting && <p>Une commande à la fois : tu pourras recommander quand celle-ci sera servie.</p>}
      {full && <p role="status" className="problem">Tu as atteint {MAX_ORDERS} commandes, annulées comprises. Pour la suite, demande au bar.</p>}
      {SECTIONS.map(({ title, recipes }) => (
        <section key={title}>
          <h2>{title}</h2>
          {recipes.map((r) => <Drink key={r.id} recipe={r} blocked={Boolean(waiting) || !open || full} onOrder={() => order(r.id)} />)}
        </section>
      ))}
      <p className="muted">Une allergie ? Lis les ingrédients, et demande au bar en cas de doute.</p>
      </div>
      <section className="bilan">
        <h2>Mon bilan</h2>
        <Personal orders={mine} />
      </section>
      <Tabs tabs={GUEST_VIEWS} value={view} onChange={(id) => { setView(id); window.scrollTo(0, 0) }} />
    </main>
  )
}
