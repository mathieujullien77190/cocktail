import RecipeCard from '@/components/RecipeCard'
import Shopping from '@/components/Shopping'
import Tabs from '@/components/ui/Tabs'
import { AT_HOME, EACH, RECIPES, START_GLASSES, STORAGE, VIEWS } from '@/constants'
import { ORDERS_READY } from '@/constants/firebase'
import { shoppingOf, standardDrinks, totalIce, withNew } from '@/helpers/calc'
import { useStored } from '@/helpers/useStored'
import type { Counts } from '@/types'

const SECTIONS = [
  { id: 'avec-alcool', title: 'Avec alcool', recipes: RECIPES.filter((r) => standardDrinks(r) > 0) },
  { id: 'sans-alcool', title: 'Sans alcool', recipes: RECIPES.filter((r) => standardDrinks(r) === 0) },
]

export const App = () => {
  const [kept, setGlasses] = useStored<Counts>(STORAGE.glasses, START_GLASSES)
  const glasses = withNew(kept)
  const [done, setDone] = useStored<Counts>(STORAGE.done, {})
  const [view, setView] = useStored(STORAGE.view, VIEWS[0].id)
  const all = (n: number) => setGlasses(Object.fromEntries(RECIPES.map((r) => [r.id, n])))
  const show = (id: string) => {
    setView(id)
    window.scrollTo(0, 0)
  }

  return (
    <main data-view={view}>
      <header className="top">
        <h1>Cocktails</h1>
        <p>Choisis combien de verres tu veux de chacun : les quantités et les courses suivent.</p>
        {ORDERS_READY && <p className="party">Soirée : <a href="./commande.html">commander</a> · <a href="./hote.html">bar et bilan</a></p>}
        <nav>
          {SECTIONS.flatMap((s) => s.recipes).map((r) => <a key={r.id} href={`#${r.id}`} className={`${standardDrinks(r) > 0 ? 'strong' : 'soft'}${r.extra ? ' extra' : ''}`}>{r.name} <b>{glasses[r.id] ?? 0}</b></a>)}
          <a href="#courses">Courses</a>
        </nav>
        <p className="quick">
          De chaque : {EACH.map((n) => <button type="button" key={n} aria-pressed={RECIPES.every((r) => (glasses[r.id] ?? 0) === n)} onClick={() => all(n)}>{n}</button>)}
        </p>
        <p>Glaçons à faire en tout : <strong>≈ {totalIce(glasses)}</strong>. Commence à les faire la veille.</p>
      </header>
      {SECTIONS.map(({ id, title, recipes }) => (
        <section key={id} id={id} className="recipes">
          <h2>{title}</h2>
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} glasses={glasses[r.id] ?? 0} stock={AT_HOME} onGlasses={(n) => setGlasses({ ...glasses, [r.id]: n })} />
          ))}
        </section>
      ))}
      <Shopping list={shoppingOf(glasses, AT_HOME)} done={done} onDone={setDone} />
      <footer>
        <p>Le signe ≈ marque une estimation : jus d’un citron, tranches d’une orange, framboises d’une barquette, glaçons de taille normale. Un verre standard contient 10 g d’alcool pur.</p>
      </footer>
      <Tabs tabs={VIEWS} value={view} onChange={show} />
    </main>
  )
}
