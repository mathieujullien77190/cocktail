import Glass from '@/components/ui/Glass'
import { LOOKS } from '@/constants/looks'
import { leftOf } from '@/helpers/left'
import { reasonOf, setOut } from '@/helpers/orders'
import type { RemainingProps } from './types'

/** Ce qu'il reste en théorie de chaque cocktail ; « Plus de … » le retire aux invités. */
export const Remaining = ({ party, orders, onError }: RemainingProps) => (
  <section>
    <h2>Ce qu’il reste</h2>
    <p className="muted">En théorie : verres prévus, moins ceux commandés.</p>
    <ul className="left">
      {leftOf(orders).map(({ recipe: { id, name, shape }, planned, left }) => {
        const out = party.out.includes(id)
        return (
          <li key={id} className={out ? 'out' : undefined}>
            <span><b className={left === 0 ? 'none' : undefined}>{left}</b> sur {planned}</span>
            <button type="button" className="action" aria-pressed={out} onClick={() => setOut(party, id, !out).catch((e) => onError(reasonOf(e)))}><Glass shape={shape} look={LOOKS[id]} id={`left-${id}`} />{out ? `Remettre : ${name}` : `Plus de ${name}`}</button>
          </li>
        )
      })}
    </ul>
  </section>
)
