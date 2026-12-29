import { decimal } from '@/helpers/format'
import { statsOf } from '@/helpers/stats'
import { averageDrinks, personalFacts } from './helpers'
import { Tiles } from './Tiles'
import type { PersonalProps } from './types'

/** Bilan d'une seule personne : ses verres servis. */
export const Personal = ({ orders }: PersonalProps) => {
  const stats = statsOf(orders)
  if (stats.glasses === 0) return <p className="muted">Il se remplit dès le premier verre servi.</p>
  return (
    <>
      <Tiles facts={personalFacts(stats)} />
      <p>{stats.ranking.map(({ recipe, count }) => `${recipe.name} × ${count}`).join(', ')}</p>
      {stats.alcohol > 0 && (
        <div className="warning" role="note">
          <p><strong>{decimal(averageDrinks(stats))} verres standard d’alcool.</strong> Le repère santé en France : pas plus de 2 par jour, et pas tous les jours. Qui a bu ne conduit pas.</p>
        </div>
      )}
    </>
  )
}
