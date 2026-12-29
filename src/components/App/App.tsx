import RecipeCard from '@/components/RecipeCard'
import Shopping from '@/components/Shopping'
import Stock from '@/components/Stock'
import { EACH, RECIPES, START_GLASSES, START_STOCK, STORAGE } from '@/constants'
import { shoppingOf } from '@/helpers/calc'
import { useStored } from '@/helpers/useStored'
import type { Counts } from '@/types'

export const App = () => {
  const [glasses, setGlasses] = useStored<Counts>(STORAGE.glasses, START_GLASSES)
  const [stock, setStock] = useStored<Counts>(STORAGE.stock, START_STOCK)
  const [done, setDone] = useStored<string[]>(STORAGE.done, [])
  const all = (n: number) => setGlasses(Object.fromEntries(RECIPES.map((r) => [r.id, n])))
  const toggle = (id: string) => setDone(done.includes(id) ? done.filter((d) => d !== id) : [...done, id])

  return (
    <main>
      <header className="top">
        <h1>Cocktails</h1>
        <p>Choisis combien de verres tu veux de chacun : les quantités et les courses suivent.</p>
        <nav>
          {RECIPES.map((r) => <a key={r.id} href={`#${r.id}`}>{r.name} <b>{glasses[r.id] ?? 0}</b></a>)}
          <a href="#courses">Courses</a>
          <a href="#reserve">Déjà chez toi</a>
        </nav>
        <p className="quick">
          De chaque : {EACH.map((n) => <button type="button" key={n} aria-pressed={RECIPES.every((r) => (glasses[r.id] ?? 0) === n)} onClick={() => all(n)}>{n}</button>)}
        </p>
      </header>
      <section className="cards">
        <h2>Recettes</h2>
        {RECIPES.map((r) => (
          <RecipeCard key={r.id} recipe={r} glasses={glasses[r.id] ?? 0} stock={stock} onGlasses={(n) => setGlasses({ ...glasses, [r.id]: n })} />
        ))}
      </section>
      <Shopping list={shoppingOf(glasses, stock)} done={done} onDone={toggle} />
      <Stock stock={stock} onStock={(id, n) => setStock({ ...stock, [id]: n })} />
      <footer>
        <p>Le signe ≈ marque une estimation : jus d’un citron, tranches d’un ananas, cerises d’un bocal. Un verre standard contient 10 g d’alcool pur.</p>
        <p>L’abus d’alcool est dangereux pour la santé, à consommer avec modération. Pas pour les mineurs, ni avant de conduire.</p>
      </footer>
    </main>
  )
}
