import Glass from '@/components/ui/Glass'
import Warning from '@/components/ui/Warning'
import { LOOKS } from '@/constants/looks'
import { ingredientOf } from '@/helpers/calc'
import { iceText, quantity } from '@/helpers/format'
import type { HowToProps } from './types'

/** La recette en entier : verre, glaçons, quantités, étapes, déco, avertissement. */
export const HowTo = ({ recipe, id }: HowToProps) => (
  <>
    <div className="serve">
      <Glass shape={recipe.shape} look={LOOKS[recipe.id]} id={id} />
      <p>{recipe.glass}. Glaçons : {iceText(recipe.ice)}.</p>
    </div>
    <ul>{recipe.lines.map((l) => <li key={l.id}>{l.text ?? quantity(l.amount, ingredientOf(l.id).unit)} · {ingredientOf(l.id).name}</li>)}</ul>
    <ol>{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
    {recipe.garnish && <p>Déco : {recipe.garnish}</p>}
    {recipe.warning && <Warning {...recipe.warning} />}
  </>
)
