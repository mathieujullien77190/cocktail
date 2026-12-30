import { useState } from 'react'
import { AISLES, READ_ON } from '@/constants'
import { totalOf } from '@/helpers/calc'
import { euros, listText, quantity } from '@/helpers/format'
import { isTaken, without } from './helpers'
import { Row } from './Row'
import type { ShoppingProps } from './types'

export const Shopping = ({ list, done, onDone }: ShoppingProps) => {
  const [copied, setCopied] = useState('')
  const toBuy = list.filter((b) => b.missing > 1e-6)
  const ready = list.filter((b) => b.missing <= 1e-6 && !b.ingredient.homeOnly)
  const left = toBuy.filter((b) => !isTaken(b, done))
  const sold = toBuy.filter((b) => b.ingredient.pack)
  const taken = sold.filter((b) => isTaken(b, done)).length
  const copy = () =>
    navigator.clipboard.writeText(listText(left)).then(
      () => setCopied('Liste copiée'),
      () => setCopied('Copie refusée par le navigateur'),
    )

  return (
    <section id="courses">
      <h2>Courses</h2>
      {toBuy.length === 0 ? (
        <p>Rien à acheter : choisis des verres dans les recettes.</p>
      ) : (
        <>
          <div className="progress">
            <p><span><strong>{taken} / {sold.length}</strong> pris</span> <span>reste <strong>{euros(totalOf(left))}</strong> sur {euros(totalOf(toBuy))}</span></p>
            <progress max={sold.length} value={taken} aria-label="Avancement des courses" />
          </div>
          {AISLES.map((aisle) => {
            const rows = list.filter((b) => b.ingredient.aisle === aisle && (b.missing > 1e-6 || b.ingredient.homeOnly))
            if (rows.length === 0) return null
            return (
              <div className="aisle" key={aisle}>
                <h3>{aisle} <span>{rows.some((b) => b.ingredient.pack) ? euros(totalOf(rows)) : '—'}</span></h3>
                <ul>
                  {rows.map((b) => {
                    const { id } = b.ingredient
                    const on = !b.ingredient.homeOnly && isTaken(b, done)
                    return <Row key={id} buy={b} taken={on} onToggle={() => onDone(on ? without(done, id) : { ...done, [id]: Math.max(1, b.packs) })} />
                  })}
                </ul>
              </div>
            )
          })}
          <p className="quick">
            <button type="button" className="action" onClick={copy}>Copier la liste</button>
            <button type="button" className="action" disabled={taken === 0} onClick={() => onDone({})}>Tout décocher</button>
            <span role="status">{copied}</span>
          </p>
        </>
      )}
      {ready.length > 0 && <p>Déjà assez chez toi : {ready.map((b) => `${b.ingredient.name} (environ ${quantity(b.stock, b.ingredient.unit)})`).join(', ')}.</p>}
      <p className="muted">
        Prix lus sur carrefour.fr le {READ_ON}, dans un magasin précis : prix et stock changent d’un magasin à l’autre, et les promotions finissent. Les coches restent dans ce téléphone.
      </p>
    </section>
  )
}
