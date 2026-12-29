import { useState } from 'react'
import Badge from '@/components/ui/Badge'
import { READ_ON, searchUrl } from '@/constants'
import { totalOf } from '@/helpers/calc'
import { euros, listText, quantity } from '@/helpers/format'
import type { ShoppingProps } from './types'

export const Shopping = ({ list, done, onDone }: ShoppingProps) => {
  const [copied, setCopied] = useState('')
  const toBuy = list.filter((b) => b.missing > 1e-6)
  const ready = list.filter((b) => b.missing <= 1e-6)
  const left = toBuy.filter((b) => !done.includes(b.ingredient.id))
  const copy = () =>
    navigator.clipboard.writeText(listText(left)).then(
      () => setCopied('Liste copiée'),
      () => setCopied('Copie refusée par le navigateur'),
    )

  return (
    <section id="courses">
      <h2>Courses</h2>
      <p className="total">
        <strong>{euros(totalOf(toBuy))}</strong> en tout, dont {euros(totalOf(left))} encore à prendre
      </p>
      <p className="muted">
        Prix lus sur carrefour.fr le {READ_ON}, sauf mention contraire, <strong>sans magasin choisi</strong> : « trouvé » veut dire présent au catalogue, pas forcément en rayon chez toi.
      </p>
      {toBuy.length === 0 ? (
        <p>Rien à acheter : choisis des verres, ou tout est déjà chez toi.</p>
      ) : (
        <>
          <div className="scroll">
            <table>
              <thead><tr><th>Pris</th><th>Ingrédient</th><th>Il en manque</th><th>À acheter</th><th>Prix</th></tr></thead>
              <tbody>
                {toBuy.map(({ ingredient: i, missing, packs, cost }) => (
                  <tr key={i.id} className={done.includes(i.id) ? 'done' : ''}>
                    <td><input type="checkbox" aria-label={`${i.name}, pris`} checked={done.includes(i.id)} onChange={() => onDone(i.id)} /></td>
                    <td>{i.name} <Badge status={i.status} />{i.note && <small className="note">{i.note}</small>}</td>
                    <td>{quantity(missing, i.unit)}</td>
                    <td>
                      {i.pack ? <><strong>{packs} ×</strong> <a href={i.url ?? searchUrl(i.search)} target="_blank" rel="noreferrer">{i.pack.name}</a>, {i.pack.label}</> : 'À trouver ailleurs'}
                    </td>
                    <td>{i.pack ? euros(cost) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p><button type="button" className="action" onClick={copy}>Copier la liste</button> <span role="status">{copied}</span></p>
        </>
      )}
      {ready.length > 0 && <p>Déjà assez chez toi : {ready.map((b) => `${b.ingredient.name} (environ ${quantity(b.stock, b.ingredient.unit)})`).join(', ')}.</p>}
    </section>
  )
}
