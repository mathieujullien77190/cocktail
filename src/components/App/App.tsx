import RecipeCard from '@/components/RecipeCard'
import { AT_HOME, READ_ON, RECIPES, START_GLASSES, STORAGE } from '@/constants'
import { ORDERS_READY } from '@/constants/firebase'
import { standardDrinks, totalIce, withNew } from '@/helpers/calc'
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

  return (
    <main>
      <header className="top">
        <h1>Cocktails</h1>
        <p>Choisis combien de verres tu veux de chacun : les quantités suivent.</p>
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
      <footer>
        <p>Le signe ≈ marque une estimation : rondelles d’un citron ou d’une orange, têtes d’un bouquet de menthe, framboises d’une barquette, glaçons de taille normale. Un verre standard contient 10 g d’alcool pur. Prix lus sur carrefour.fr le {READ_ON}, dans un magasin précis : ils changent d’un magasin à l’autre.</p>
      </footer>
      {ORDERS_READY && (
        <nav className="tabs" aria-label="Soirée">
          <a className="action" href="./commande.html">Commandes</a>
          <a className="action" href="./hote.html">Bar</a>
        </nav>
      )}
    </main>
  )
}
