import { SECTIONS } from './sections'
import { Drink } from './Drink'
import type { CardProps } from './types'
import { Whisky } from './Whisky'

/** Commandes désactivées : la carte seule, sans pseudo, sans bouton ni onglet. Ce que le bar n'a plus reste en gris. */
export const Card = ({ party }: CardProps) => (
  <main className="order alone">
    <div className="cocktails">
      {SECTIONS.map(({ id, title, recipes }) => (
        <section key={id} aria-label={title}>
          <h2>{title}</h2>
          {id === 'strong' && <Whisky alone />}
          {recipes.map((r) => <Drink key={r.id} recipe={r} refused={party.out.includes(r.id) ? 'Il n’y en a plus' : undefined} />)}
        </section>
      ))}
    </div>
  </main>
)
