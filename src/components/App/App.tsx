import RecipeCard from '@/components/RecipeCard'
import Shopping from '@/components/Shopping'
import Tabs from '@/components/ui/Tabs'
import { AT_HOME, RECIPES, START_GLASSES, STORAGE, VIEWS } from '@/constants'
import { ORDERS_READY } from '@/constants/firebase'
import { shoppingOf, standardDrinks, totalIce, withNew } from '@/helpers/calc'
import { glassWord } from '@/helpers/format'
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
  const show = (id: string) => {
    setView(id)
    window.scrollTo(0, 0)
  }

  return (
    <main data-view={view}>
      <header className="top">
        <h1>Cocktails</h1>
        <p>Choisis combien de verres tu veux de chacun : les quantités et les courses suivent.</p>
        {ORDERS_READY && <p className="party">Soirée : <a href="./commande.html">commander</a> · <a href="./hote.html">bar</a></p>}
        <p>En tout : <strong>{glassWord(Object.values(glasses).reduce((sum, n) => sum + n, 0))}</strong> et <strong>≈ {totalIce(glasses)} glaçons</strong>. Commence à les faire la veille.</p>
      </header>
      {SECTIONS.map(({ id, title, recipes }) => (
        <section key={id} id={id} className="recipes">
          <h2>{title}</h2>
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} glasses={glasses[r.id]} stock={AT_HOME} onGlasses={(n) => setGlasses({ ...glasses, [r.id]: n })} />
          ))}
        </section>
      ))}
      <Shopping list={shoppingOf(glasses, AT_HOME)} done={done} onDone={setDone} />
      <footer>
        <p>Le signe ≈ marque une estimation : rondelles d’un citron ou d’une orange, têtes d’un bouquet de menthe, framboises d’une barquette, glaçons de taille normale. Un verre standard contient 10 g d’alcool pur.</p>
      </footer>
      <Tabs tabs={VIEWS} value={view} onChange={show} />
    </main>
  )
}
