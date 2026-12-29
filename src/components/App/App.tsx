import RecipeCard from '@/components/RecipeCard'
import Shopping from '@/components/Shopping'
import { AT_HOME, EACH, RECIPES, START_GLASSES, STORAGE } from '@/constants'
import { shoppingOf, standardDrinks } from '@/helpers/calc'
import { useStored } from '@/helpers/useStored'
import type { Counts } from '@/types'

const SECTIONS = [
  { id: 'avec-alcool', title: 'Avec alcool', recipes: RECIPES.filter((r) => standardDrinks(r) > 0) },
  { id: 'sans-alcool', title: 'Sans alcool', recipes: RECIPES.filter((r) => standardDrinks(r) === 0) },
]

export const App = () => {
  const [glasses, setGlasses] = useStored<Counts>(STORAGE.glasses, START_GLASSES)
  const [done, setDone] = useStored<string[]>(STORAGE.done, [])
  const all = (n: number) => setGlasses(Object.fromEntries(RECIPES.map((r) => [r.id, n])))
  const toggle = (id: string) => setDone(done.includes(id) ? done.filter((d) => d !== id) : [...done, id])

  return (
    <main>
      <header className="top">
        <h1>Cocktails</h1>
        <p>Choisis combien de verres tu veux de chacun : les quantités et les courses suivent.</p>
        <nav>
          {SECTIONS.flatMap((s) => s.recipes).map((r) => <a key={r.id} href={`#${r.id}`} className={standardDrinks(r) > 0 ? 'strong' : 'soft'}>{r.name} <b>{glasses[r.id] ?? 0}</b></a>)}
          <a href="#courses">Courses</a>
        </nav>
        <p className="quick">
          De chaque : {EACH.map((n) => <button type="button" key={n} aria-pressed={RECIPES.every((r) => (glasses[r.id] ?? 0) === n)} onClick={() => all(n)}>{n}</button>)}
        </p>
      </header>
      {SECTIONS.map(({ id, title, recipes }) => (
        <section key={id} id={id}>
          <h2>{title}</h2>
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} glasses={glasses[r.id] ?? 0} stock={AT_HOME} onGlasses={(n) => setGlasses({ ...glasses, [r.id]: n })} />
          ))}
        </section>
      ))}
      <Shopping list={shoppingOf(glasses, AT_HOME)} done={done} onDone={toggle} />
      <footer>
        <p>Le signe ≈ marque une estimation : jus d’un citron, tranches d’une orange, framboises d’une barquette. Un verre standard contient 10 g d’alcool pur.</p>
        <p>L’abus d’alcool est dangereux pour la santé, à consommer avec modération. Pas pour les mineurs, ni avant de conduire.</p>
      </footer>
    </main>
  )
}
