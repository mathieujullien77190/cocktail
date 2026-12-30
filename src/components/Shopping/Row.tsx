import Badge from '@/components/ui/Badge'
import { searchUrl } from '@/constants'
import { euros, quantity } from '@/helpers/format'
import type { RowProps } from './types'

export const Row = ({ buy: { ingredient: i, need, stock, packs, cost }, taken, onToggle }: RowProps) => (
  <li className={taken ? 'taken' : ''}>
    <label>
      <input type="checkbox" checked={taken} onChange={onToggle} />
      <span className="what">
        <b>{i.name}</b> {i.status !== 'found' && <Badge status={i.status} />}
        <span>{i.pack ? <><strong>{packs} ×</strong> {i.pack.name}, {i.pack.label}</> : i.status === 'unpriced' ? 'Prix à voir en rayon' : 'À trouver ailleurs'}</span>
        <small>il en faut {quantity(need, i.unit)}{stock > 0 && <>, <b>on a déjà {quantity(stock, i.unit)}</b></>}</small>
      </span>
      <span className="price">{i.pack ? euros(cost) : '—'}</span>
    </label>
    <div className="more">
      {i.note && <small>{i.note}</small>}
      {i.pack && <a href={searchUrl(i.search)} target="_blank" rel="noreferrer">Voir sur Carrefour</a>}
    </div>
  </li>
)
