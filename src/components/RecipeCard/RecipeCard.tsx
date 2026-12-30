import Badge from '@/components/ui/Badge'
import Glass from '@/components/ui/Glass'
import { LOOKS } from '@/constants/looks'
import Stepper from '@/components/ui/Stepper'
import Warning from '@/components/ui/Warning'
import { COLOURS, MAX_GLASSES } from '@/constants'
import { costOf, glassesFrom, iceOf, ingredientOf, standardDrinks } from '@/helpers/calc'
import { decimal, euros, glassWord, iceText, quantity } from '@/helpers/format'
import type { RecipeCardProps } from './types'

export const RecipeCard = ({ recipe, glasses, stock, onGlasses }: RecipeCardProps) => {
  const { price, partial } = costOf(recipe)
  const drinks = standardDrinks(recipe)
  const shown = Math.max(1, glasses)
  return (
    <article className={`card${drinks > 0 ? '' : ' soft'}${recipe.extra ? ' extra' : ''}${recipe.bonus ? ' bonus' : ''}`} id={recipe.id}>
      <header>
        <Glass shape={recipe.shape} look={LOOKS[recipe.id]} id={recipe.id} />
        <div>
          <h3>{recipe.name}</h3>
          <p className="muted">{recipe.kind} · {recipe.glass} · {recipe.method}</p>
          <p className="facts">
            {recipe.bonus ? <span><span className="bonus-tag">Gratos</span> fait avec les restes : à 0 ou {recipe.start?.glasses} verres, les courses coûtent pareil</span> : <span><strong>{euros(price)}</strong> le verre{partial && ', sans ce qui n’a pas de prix'}</span>}
            <span>{drinks > 0 ? <><strong>{decimal(drinks)}</strong> verres standard d’alcool</> : <strong className="soft-tag">Sans alcool</strong>}</span>
            {recipe.extra && <span className="extra-tag">Ajouté</span>}
          </p>
        </div>
        <Stepper label={`Verres de ${recipe.name}`} value={glasses} max={MAX_GLASSES} onChange={onGlasses} />
        {recipe.start && <p className="limit">Prévu : {glassWord(recipe.start.glasses)}. Au-delà, {recipe.start.why}.</p>}
      </header>

      <div className="scroll">
        <table>
          <thead>
            <tr><th>Ingrédient</th><th>1 verre</th><th>{glassWord(shown)}</th></tr>
          </thead>
          <tbody>
            {recipe.lines.map((line) => {
              const item = ingredientOf(line.id)
              const have = stock[line.id] ?? 0
              return (
                <tr key={line.id}>
                  <td>
                    {COLOURS[line.id] && <i className="dot" style={{ background: COLOURS[line.id] }} />}
                    {item.name}
                    {line.garnish && <small> déco</small>}
                    {item.status !== 'found' && <> <Badge status={item.status} /></>}
                    {item.status === 'swap' && <small> par {item.pack?.name}</small>}
                    {have > 0 && <small className="have"> en réserve : {glassWord(glassesFrom(line, have))}</small>}
                  </td>
                  <td>{line.text ?? quantity(line.amount, item.unit)}</td>
                  <td>{quantity(line.amount * shown, item.unit)}</td>
                </tr>
              )
            })}
            <tr>
              <td>Glaçons</td>
              <td>≈ {iceOf(recipe)}</td>
              <td>≈ {iceOf(recipe) * shown}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="ice"><strong>Glaçons, par verre :</strong> {iceText(recipe.ice)}.</p>
      <ol>{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      {recipe.garnish && <p><strong>Déco :</strong> {recipe.garnish}</p>}
      {recipe.warning && <Warning {...recipe.warning} />}
    </article>
  )
}
