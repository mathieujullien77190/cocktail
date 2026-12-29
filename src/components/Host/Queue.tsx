import { recipeOf, strongRank, tally } from '@/helpers/stats'
import { useNow } from '@/helpers/useNow'
import { Row } from './Row'
import type { QueueProps } from './types'

/** À faire d'abord, puis prêtes, la plus ancienne en haut ; les servies à la fin. */
export const Queue = ({ orders, onError }: QueueProps) => {
  const now = useNow()
  const of = (status: string) => orders.filter((o) => o.status === status)
  const todo = of('todo')
  const totals = Object.entries(tally(todo.map((o) => recipeOf(o.cocktail)?.name ?? 'Inconnu'))).map(([name, count]) => `${count} ${name}`)
  const rows = (list: typeof orders) => <ul className="queue">{list.map((o) => <Row key={o.id} order={o} rank={strongRank(o, orders)} now={now} onError={onError} />)}</ul>
  return (
    <section>
      <h2>À faire ({todo.length})</h2>
      {todo.length === 0 ? <p className="muted">Rien à préparer.</p> : <p>{totals.join(', ')}</p>}
      {rows(todo)}
      {of('ready').length > 0 && <><h2>Prêts, à récupérer</h2>{rows(of('ready'))}</>}
      {of('served').length > 0 && <details><summary>Servis ({of('served').length})</summary>{rows(of('served').toReversed())}</details>}
    </section>
  )
}
