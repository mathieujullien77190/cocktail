import { useEffect, useState } from 'react'
import { RECIPES } from '@/constants'
import { standardDrinks } from '@/helpers/calc'
import { cancel, nextId, send, watchMine, watchParty } from '@/helpers/orders'
import type { Order, Party } from '@/types'
import { Drink } from './Drink'
import { Mine } from './Mine'
import type { MenuProps } from './types'

/** Le sans-alcool d'abord. */
const SECTIONS = [
  { title: 'Sans alcool', recipes: RECIPES.filter((r) => standardDrinks(r) === 0) },
  { title: 'Avec alcool', recipes: RECIPES.filter((r) => standardDrinks(r) > 0) },
]
const REFUSED = 'Ça n’est pas passé. Réessaie, ou demande au bar.'

export const Menu = ({ uid, guest, onLeave }: MenuProps) => {
  const [party, setParty] = useState<Party>()
  const [mine, setMine] = useState<Order[]>()
  const [live, setLive] = useState(true)
  const [problem, setProblem] = useState<string>()

  useEffect(() => watchParty(guest.code, (found) => (found ? setParty(found) : onLeave('Aucune soirée avec ce code.')), () => setProblem(REFUSED)), [guest.code])
  useEffect(() => watchMine(uid, (orders, fresh) => { setMine(orders); setLive(fresh) }, () => setProblem(REFUSED)), [uid])

  if (!party || !mine) return <main><p>{problem ?? 'Chargement…'}</p></main>

  const waiting = mine.find((o) => o.status === 'todo')
  const act = (work: Promise<void>) => {
    setProblem(undefined)
    work.catch(() => setProblem(REFUSED))
  }
  const order = (cocktail: string) => {
    act(send(nextId(uid, mine), uid, guest.name, guest.code, cocktail))
    window.scrollTo(0, 0)
  }

  return (
    <main className="order">
      <header className="top">
        <h1>Salut {guest.name}</h1>
        <p><button type="button" className="action" onClick={() => onLeave()}>Changer de pseudo ou de code</button></p>
        {!live && <p role="status" className="problem">Pas de réseau : ta commande partira quand il revient. Laisse la page ouverte.</p>}
        {!party.open && <p role="status" className="problem">Le bar ne prend plus de commandes.</p>}
        {problem && <p role="alert" className="problem">{problem}</p>}
      </header>
      {mine.length > 0 && <Mine orders={mine} onCancel={(id) => act(cancel(id))} />}
      {waiting && <p>Une commande à la fois : tu pourras recommander quand celle-ci sera prête.</p>}
      {SECTIONS.map(({ title, recipes }) => (
        <section key={title}>
          <h2>{title}</h2>
          {recipes.map((r) => <Drink key={r.id} recipe={r} blocked={Boolean(waiting) || !party.open} onOrder={() => order(r.id)} />)}
        </section>
      ))}
      <p className="muted">Une allergie ? Lis les ingrédients, et demande au bar en cas de doute.</p>
    </main>
  )
}
