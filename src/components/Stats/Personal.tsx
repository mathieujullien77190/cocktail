import { statsOf } from '@/helpers/stats'
import { personalFacts } from './helpers'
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
    </>
  )
}
