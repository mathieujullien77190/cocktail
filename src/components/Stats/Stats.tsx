import { useState } from 'react'
import { BAR } from '@/constants'
import { decimal, glassWord } from '@/helpers/format'
import { leaderboard, recipeOf, scoresOf, statsOf } from '@/helpers/stats'
import { averageDrinks, factsOf, reportText } from './helpers'
import { Tiles } from './Tiles'
import type { StatsProps } from './types'

/** Bilan de la soirée, en direct : seulement les verres servis. */
export const Stats = ({ orders, ratings }: StatsProps) => {
  const [copied, setCopied] = useState('Copier le bilan')
  const stats = statsOf(orders)
  if (stats.glasses === 0)
    return <section className="bilan"><h2>La soirée</h2><p className="muted">Il se remplit dès le premier verre servi.</p></section>
  const scores = Object.entries(scoresOf(ratings)).filter(([id]) => recipeOf(id)).sort((a, b) => b[1].average - a[1].average || b[1].count - a[1].count)
  const most = stats.ranking[0].count
  return (
    <section className="bilan">
      <h2>La soirée</h2>
      <h3>Classement des invités</h3>
      <ol className="people">
        {leaderboard(orders).map((p) => <li key={p.name}><b>{p.rank}</b><span>{p.name}</span><span>{glassWord(p.count)}</span></li>)}
      </ol>
      <p className="muted">Au nombre de verres, avec ou sans alcool : les sans-alcool comptent autant.</p>

      {scores.length > 0 && <><h3>Les mieux notés</h3><ol className="people">{scores.map(([id, s], i) => <li key={id}><b>{i + 1}</b><span>{recipeOf(id)?.name}</span><span>★ {decimal(s.average)} ({s.count})</span></li>)}</ol></>}

      <h3>En chiffres</h3>
      <Tiles facts={factsOf(stats)} />

      <h3>Classement des cocktails</h3>
      <ol className="ranking">
        {stats.ranking.map(({ recipe, count }) => (
          <li key={recipe.id}><span>{recipe.name}</span><meter min={0} max={most} value={count} aria-label={recipe.name} /><b>{count}</b></li>
        ))}
      </ol>

      {stats.awards.length > 0 && <><h3>Remise des prix</h3><ul className="awards">{stats.awards.map((a) => <li key={a.title}><small>{a.title}</small><b>{a.name}</b><span>{a.why}</span></li>)}</ul></>}

      {stats.bottles.length > 0 && <><h3>Bouteilles vidées</h3><ul>{stats.bottles.map((b) => <li key={b.name}>{b.name} : {decimal(b.count)}</li>)}</ul></>}

      <div className="warning" role="note">
        <p><strong>{decimal(averageDrinks(stats))} verres standard d’alcool par personne en moyenne.</strong> Le repère santé en France : pas plus de 2 par jour, et pas tous les jours. Qui a bu ne conduit pas.</p>
      </div>
      <p><button type="button" className="action" onClick={() => navigator.clipboard.writeText(reportText(stats)).then(() => setCopied('Bilan copié'), () => setCopied('Copie refusée'))}>{copied}</button></p>
      <p className="muted">Estimations : prix de bar supposés à {BAR.strong} € avec alcool et {BAR.soft} € sans, glaçons de 20 g, quantités des recettes.</p>
    </section>
  )
}
