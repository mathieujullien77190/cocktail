import { useState } from 'react'
import Tabs from '@/components/ui/Tabs'
import { Drink } from './Drink'
import { Name } from './Name'
import { SECTIONS } from './sections'
import type { CardProps } from './types'

const VIEWS = SECTIONS.map(({ id, title }) => ({ id, label: title }))

/** Commandes désactivées : le pseudo et la carte seule, sans bouton pour commander ; en bas, avec ou sans alcool. Ce que le bar n'a plus reste en gris. */
export const Card = ({ party, guest, onLogout }: CardProps) => {
  const [view, setView] = useState(VIEWS[0].id)
  const show = (id: string) => {
    setView(id)
    window.scrollTo(0, 0)
  }
  return (
    <main className="order alone">
      <Name guest={guest} onLogout={onLogout} />
      <div className="cocktails">
        {SECTIONS.map(({ id, title, recipes }) => (
          <section key={id} aria-label={title} hidden={id !== view}>
            {recipes.map((r) => <Drink key={r.id} recipe={r} refused={party.out.includes(r.id) ? 'Il n’y en a plus' : undefined} />)}
          </section>
        ))}
      </div>
      <Tabs tabs={VIEWS} value={view} onChange={show} />
    </main>
  )
}
