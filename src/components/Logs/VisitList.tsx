import { moment, phoneRank, signature } from './helpers'
import type { VisitListProps } from './types'

/** Les arrivées, la dernière en haut. */
export const VisitList = ({ list }: VisitListProps) =>
  list.length === 0 ? <p className="muted">Aucune connexion pour l’instant.</p> : (
    <>
      <p className="muted">Les quatre lettres sont la signature du téléphone : les mêmes, c’est le même téléphone. En rouge : un pseudo pris sur plusieurs téléphones.</p>
      <ul className="visits">
        {list.map((v) => ({ v, rank: phoneRank(v, list) })).map(({ v, rank }) => (
          <li key={v.id} className={rank > 1 ? 'shared' : undefined}>
            <span>{moment(v.at)}</span><b>{v.name}{rank > 1 && ` : ${rank}e téléphone`}</b><small>{v.device} · <span className="code">{signature(v.uid)}</span></small>
          </li>
        ))}
      </ul>
    </>
  )
