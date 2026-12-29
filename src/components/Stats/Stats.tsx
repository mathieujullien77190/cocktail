import { useState } from 'react'
import { BAR } from '@/constants'
import { decimal } from '@/helpers/format'
import { byPerson, statsOf } from '@/helpers/stats'
import { averageDrinks, factsOf, reportText } from './helpers'
import { Personal } from './Personal'
import { Tiles } from './Tiles'
import type { StatsProps } from './types'

/** Bilan de la soirée, en direct : seulement les verres servis. */
export const Stats = ({ orders }: StatsProps) => {
  const [copied, setCopied] = useState('Copier le bilan')
  const stats = statsOf(orders)
  if (stats.glasses === 0)
    return <section className="bilan"><h2>Bilan</h2><p className="muted">Il se remplit dès le premier verre servi.</p></section>
  const most = stats.ranking[0].count
  return (
    <section className="bilan">
      <h2>Bilan</h2>
      <Tiles facts={factsOf(stats)} />

      <h3>Classement des cocktails</h3>
      <ol className="ranking">
        {stats.ranking.map(({ recipe, count }) => (
          <li key={recipe.id}><span>{recipe.name}</span><meter min={0} max={most} value={count} aria-label={recipe.name} /><b>{count}</b></li>
        ))}
      </ol>

      {stats.awards.length > 0 && <><h3>Remise des prix</h3><ul className="awards">{stats.awards.map((a) => <li key={a.title}><small>{a.title}</small><b>{a.name}</b><span>{a.why}</span></li>)}</ul></>}

      <h3>Par personne</h3>
      {byPerson(orders).map((p) => <details key={p.name}><summary>{p.name}</summary><Personal orders={p.orders} /></details>)}

      {stats.bottles.length > 0 && <><h3>Bouteilles vidées</h3><ul>{stats.bottles.map((b) => <li key={b.name}>{b.name} : {decimal(b.count)}</li>)}</ul></>}

      <div className="warning" role="note">
        <p><strong>{decimal(averageDrinks(stats))} verres standard d’alcool par personne en moyenne.</strong> Le repère santé en France : pas plus de 2 par jour, et pas tous les jours. Qui a bu ne conduit pas.</p>
      </div>
      <p><button type="button" className="action" onClick={() => navigator.clipboard.writeText(reportText(stats)).then(() => setCopied('Bilan copié'), () => setCopied('Copie refusée'))}>{copied}</button></p>
      <p className="muted">Estimations : prix de bar supposés à {BAR.strong} € avec alcool et {BAR.soft} € sans, glaçons de 20 g, quantités des recettes.</p>
    </section>
  )
}
