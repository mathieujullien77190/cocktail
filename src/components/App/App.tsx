import { Drawing } from '@/components/ui/Loading'

/** Accueil : le verre fini de l'attente et deux boutons, rien d'autre. */
export const App = () => (
  <main className="home">
    <Drawing />
    <a className="action main" href="./commande.html">Commandes</a>
    <a className="action main" href="./hote.html">Bar</a>
  </main>
)
