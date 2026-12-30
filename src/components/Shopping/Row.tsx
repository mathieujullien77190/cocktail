import Badge from '@/components/ui/Badge'
import { searchUrl } from '@/constants'
import { ICONS, photoOf } from '@/constants/photos'
import { euros, quantity } from '@/helpers/format'
import { isOwned } from './helpers'
import type { RowProps } from './types'

export const Row = ({ buy: { ingredient: i, need, stock, missing, packs, cost }, taken, onToggle }: RowProps) => {
  const owned = isOwned(missing)
  const photo = photoOf(i.id)
  const Line = owned ? 'div' : 'label'
  return (
    <li className={taken ? 'taken' : ''}>
      <Line className="line">
        {owned ? <i /> : <input type="checkbox" checked={taken} onChange={onToggle} />}
        <span className="photo" aria-hidden="true">{photo ? <img src={photo} alt="" loading="lazy" referrerPolicy="no-referrer" /> : ICONS[i.id]}</span>
        <span className="what">
          <b>{i.name}</b> {i.status !== 'found' && <Badge status={i.status} />}
          <span>{i.pack ? <><strong>{packs} ×</strong> {i.pack.name}, {i.pack.label}</> : i.status === 'unpriced' ? 'Prix à voir en rayon' : 'À trouver ailleurs'}</span>
          <small>il en faut {quantity(need, i.unit)}{stock > 0 && <>, <b>on a déjà {quantity(stock, i.unit)}</b></>}{i.aside && <>, <b>{i.aside}</b></>}</small>
        </span>
        <span className="price">{i.pack ? euros(cost) : '—'}</span>
      </Line>
      <div className="more">
        {i.note && !owned && <small>{i.note}</small>}
        {i.pack && !owned && <a href={searchUrl(i.search)} target="_blank" rel="noreferrer">Voir sur Carrefour</a>}
      </div>
    </li>
  )
}
