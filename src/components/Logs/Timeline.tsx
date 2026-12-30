import { phoneRank } from './helpers'
import { OrderLine } from './OrderLine'
import type { TimelineProps } from './types'
import { VisitLine } from './VisitLine'

/** Connexions et commandes mêlées, la dernière en haut. */
export const Timeline = ({ visits, orders, bar }: TimelineProps) => {
  const lines = [
    ...visits.map((v) => ({ at: v.at, line: <VisitLine key={`v${v.id}`} visit={v} rank={phoneRank(v, visits)} bar={bar} /> })),
    ...orders.map((o) => ({ at: o.at, line: <OrderLine key={`o${o.id}`} order={o} /> })),
  ].sort((a, b) => b.at - a.at)
  if (lines.length === 0) return <p className="muted">Rien pour l’instant.</p>
  return (
    <>
      <p className="muted">Les quatre lettres sont la signature du téléphone : les mêmes, c’est le même téléphone. En rouge : un pseudo pris sur plusieurs téléphones. Fond bleu : une commande. La ville est à peu près : en 4G, souvent celle de l’opérateur.</p>
      <ul className="visits">{lines.map((l) => l.line)}</ul>
    </>
  )
}
