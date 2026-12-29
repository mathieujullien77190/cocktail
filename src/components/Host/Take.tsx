import { useState } from 'react'
import { NAMES, RECIPES, SOFT_ONLY } from '@/constants'
import { standardDrinks } from '@/helpers/calc'
import { reasonOf, sendFor } from '@/helpers/orders'
import type { TakeProps } from './types'

/** Sans alcool d'abord, comme chez l'invité. */
const DRINKS = RECIPES.toSorted((a, b) => Number(standardDrinks(a) > 0) - Number(standardDrinks(b) > 0))

/** Le bar commande pour quelqu'un : tout tient sur un écran de téléphone. */
export const Take = ({ party, onError }: TakeProps) => {
  const [name, setName] = useState('')
  const [drink, setDrink] = useState('')
  const [sent, setSent] = useState('')
  if (!party) return <section className="take"><p>Ouvre d’abord une soirée, dans Commandes.</p></section>

  const chosen = DRINKS.find((r) => r.id === drink)?.name
  const isSoft = (id: string) => DRINKS.some((r) => r.id === id && standardDrinks(r) === 0)
  const choose = (who: string) => {
    setName(who)
    if (SOFT_ONLY.includes(who) && !isSoft(drink)) setDrink('')
  }
  const send = () => {
    sendFor(name, party.code, drink).catch((e) => { setSent(''); onError(reasonOf(e)) })
    setSent(`Envoyé : ${chosen} pour ${name}`)
    setName('')
    setDrink('')
  }
  const label = name && chosen ? `Commander : ${chosen} pour ${name}` : name || chosen ? (name ? `Pour ${name} : quel cocktail ?` : `${chosen} : pour qui ?`) : sent || 'Choisis qui et quoi'
  return (
    <section className="take">
      <h2>Pour qui ?</h2>
      <div className="pick who-for">
        {NAMES.map((n) => <button type="button" key={n} aria-pressed={n === name} onClick={() => choose(n)}>{n}</button>)}
      </div>
      <h2>Quoi ?</h2>
      <div className="pick what">
        {DRINKS.map((r) => <button type="button" key={r.id} className={isSoft(r.id) ? 'soft' : undefined} disabled={SOFT_ONLY.includes(name) && !isSoft(r.id)} aria-pressed={r.id === drink} onClick={() => setDrink(r.id)}>{r.name}</button>)}
      </div>
      <div aria-live="polite">
        <button type="button" className="action main" disabled={!name || !chosen} onClick={send}>{label}</button>
      </div>
    </section>
  )
}
