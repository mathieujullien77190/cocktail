import { useState } from 'react'
import Movie from '@/components/Movie'
import Glass from '@/components/ui/Glass'
import { LOOKS } from '@/constants/looks'
import { leftOf } from '@/helpers/left'
import { reasonOf, setOut } from '@/helpers/orders'
import type { Recipe } from '@/types'
import { HowTo } from './HowTo'
import type { RemainingProps } from './types'

/** Ce qu'il reste en théorie de chaque cocktail ; « Plus de … » le retire aux invités, « Recette » la déplie, « Voir » en montre le film. Commandes désactivées : sans compte. */
export const Remaining = ({ party, orders, onError }: RemainingProps) => {
  const [film, setFilm] = useState<Recipe>()
  const [read, setRead] = useState<string>()
  return (
    <section>
      <h2>{party.menu ? 'Cocktails' : 'Ce qu’il reste'}</h2>
      {!party.menu && <p className="muted">En théorie : verres prévus, moins ceux commandés.</p>}
      <ul className={party.menu ? 'left alone' : 'left'}>
        {leftOf(orders).map(({ recipe, planned, left }) => {
          const { id, name, shape } = recipe
          const out = party.out.includes(id)
          return (
            <li key={id} className={out ? 'out' : undefined}>
              {!party.menu && <span><b className={left === 0 ? 'none' : undefined}>{left}</b> sur {planned}</span>}
              <button type="button" className="action" aria-pressed={out} onClick={() => setOut(party, id, !out).catch((e) => onError(reasonOf(e)))}><Glass shape={shape} look={LOOKS[id]} id={`left-${id}`} />{out ? `Remettre : ${name}` : `Plus de ${name}`}</button>
              <p className="buttons">
                <button type="button" className="action" aria-label={`Recette : ${name}`} aria-expanded={read === id} onClick={() => setRead(read === id ? undefined : id)}>Recette</button>
                <button type="button" className="action" aria-label={`Voir : ${name}`} onClick={() => setFilm(recipe)}>▶ Voir</button>
              </p>
              {read === id && <div className="how"><HowTo recipe={recipe} id={`how-${id}`} /></div>}
            </li>
          )
        })}
      </ul>
      {film && <Movie recipe={film} onClose={() => setFilm(undefined)} />}
    </section>
  )
}
