import { moment, signature } from './helpers'
import type { VisitLineProps } from './types'

export const VisitLine = ({ visit, rank }: VisitLineProps) => (
  <li className={rank > 1 ? 'shared' : undefined}>
    <span>{moment(visit.at)}</span>
    <b>{visit.name}{rank > 1 && ` : ${rank}e téléphone`}</b>
    <small>Connexion · {visit.device} · <span className="code">{signature(visit.uid)}</span></small>
  </li>
)
