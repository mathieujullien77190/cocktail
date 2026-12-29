import { achievementsOf } from '@/helpers/achievements'
import type { AchievementsProps } from './types'

/** Un haut fait pas encore débloqué ne montre que son icône, grisée. */
export const Achievements = ({ orders, ratings, paid }: AchievementsProps) => {
  const all = achievementsOf(orders, ratings, paid)
  return (
    <>
      <h3>Hauts faits ({all.filter((a) => a.done).length} sur {all.length})</h3>
      <ul className="feats">
        {all.map((a) => a.done
          ? <li key={a.id} className="done"><span aria-hidden="true">{a.icon}</span><b>{a.title}</b><small>{a.why}</small></li>
          : <li key={a.id}><span role="img" aria-label="Haut fait caché">{a.icon}</span></li>)}
      </ul>
    </>
  )
}
