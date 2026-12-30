import { moment, networkText, signature } from './helpers'
import type { VisitLineProps } from './types'

export const VisitLine = ({ visit, rank, bar }: VisitLineProps) => (
  <li className={rank > 1 ? 'shared' : undefined}>
    <span>{moment(visit.at)}</span>
    <b>{visit.name}{rank > 1 && ` : ${rank}e téléphone`}</b>
    <small>Connexion · {visit.device} · <span className="code">{signature(visit.uid)}</span></small>
    {visit.place && <small>{visit.place}{bar && ` · ${networkText(visit, bar)}`}</small>}
  </li>
)
