import { useState } from 'react'
import { ANONYMOUS, HELPED, MILK, PHONE_NAMES, RECIPES } from '@/constants'
import { standardDrinks } from '@/helpers/calc'
import { reasonOf, sendFor } from '@/helpers/orders'
import { isForbidden, onlyMilk } from '@/helpers/refusal'
import { recipeOf } from '@/helpers/stats'
import type { TakeProps } from './types'

/** Sans alcool d'abord ; les autres à part. */
const DRINKS = [RECIPES.filter((r) => standardDrinks(r) === 0), RECIPES.filter((r) => standardDrinks(r) > 0)]

/** Le bar commande pour quelqu'un : tout tient sur un écran de téléphone. */
export const Take = ({ party, onSent, onError }: TakeProps) => {
  const [name, setName] = useState('')
  const [drink, setDrink] = useState('')
  if (!party) return <section className="take"><p>Ouvre d’abord la soirée, dans Board.</p></section>

  const recipe = party.out.includes(drink) ? undefined : recipeOf(drink)
  const chosen = recipe?.name
  const choose = (who: string) => {
    setName(who)
    if (recipe && isForbidden(who, recipe)) setDrink('')
  }
  const send = () => {
    sendFor(name, party.code, drink).catch((e) => onError(reasonOf(e)))
    setName('')
    setDrink('')
    onSent()
  }
  const label = name && chosen ? `Commander : ${chosen} pour ${name}` : name || chosen ? (name ? `Pour ${name} : quel cocktail ?` : `${chosen} : pour qui ?`) : 'Choisis qui et quoi'
  return (
    <section className="take">
      <h2>Pour qui ?</h2>
      {[[...PHONE_NAMES, ANONYMOUS], HELPED].map((names) => (
        <div className="pick who-for" key={names[0]}>
          {names.map((n) => <button type="button" key={n} aria-pressed={n === name} onClick={() => choose(n)}>{n}</button>)}
        </div>
      ))}
      <h2>Quoi ?</h2>
      {DRINKS.map((drinks, i) => (
        <div className="pick what" key={drinks[0].id}>
          {(i === 0 && onlyMilk(name) ? [MILK, ...drinks] : drinks).map((r) => <button type="button" key={r.id} className={standardDrinks(r) === 0 ? 'soft' : r.bonus ? 'bonus' : undefined} disabled={party.out.includes(r.id) || isForbidden(name, r)} aria-pressed={r.id === drink} onClick={() => setDrink(r.id)}>{r.name}</button>)}
        </div>
      ))}
      <div aria-live="polite">
        <button type="button" className="action main" disabled={!name || !chosen} onClick={send}>{label}</button>
      </div>
    </section>
  )
}
