import { useState } from 'react'
import { AISLES, READ_ON } from '@/constants'
import { totalOf } from '@/helpers/calc'
import { euros, listText } from '@/helpers/format'
import { isOwned, isTaken, without } from './helpers'
import { Row } from './Row'
import type { ShoppingProps } from './types'

export const Shopping = ({ list, done, onDone }: ShoppingProps) => {
  const [copied, setCopied] = useState('')
  const toBuy = list.filter((b) => !isOwned(b.missing))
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
            const rows = list.filter((b) => b.ingredient.aisle === aisle)
            if (rows.length === 0) return null
            return (
              <div className="aisle" key={aisle}>
                <h3>{aisle} <span>{rows.some((b) => b.ingredient.pack) ? euros(totalOf(rows)) : '—'}</span></h3>
                <ul>
                  {rows.map((b) => {
                    const { id } = b.ingredient
                    const on = !isOwned(b.missing) && isTaken(b, done)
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
      <p className="muted">
        Prix lus sur carrefour.fr le {READ_ON}, dans un magasin précis : prix et stock changent d’un magasin à l’autre, et les promotions finissent. Les coches restent dans ce téléphone. Photos : <a href="https://fr.openfoodfacts.org" target="_blank" rel="noreferrer">Open Food Facts</a>, licence <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr" target="_blank" rel="noreferrer">CC BY-SA</a> ; l’emballage peut avoir changé.
      </p>
    </section>
  )
}
