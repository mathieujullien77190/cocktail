import { useState } from 'react'
import Oops from '@/components/ui/Oops'
import { joinBar, reasonOf } from '@/helpers/orders'
import type { PasswordProps } from './types'

/** Demandé une seule fois par appareil. */
export const Password = ({ uid }: PasswordProps) => {
  const [password, setPassword] = useState('')
  const [wrong, setWrong] = useState(false)
  const [problem, setProblem] = useState<string>()
  const join = () => {
    setWrong(false)
    joinBar(uid, password).catch((e: { code?: string }) => (e.code === 'permission-denied' ? setWrong(true) : setProblem(reasonOf(e))))
  }
  return (
    <main className="entry">
      <h1>Bar</h1>
      <form onSubmit={(e) => { e.preventDefault(); join() }}>
        <label>Mot de passe du bar<input type="text" value={password} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(e) => setPassword(e.target.value)} /></label>
        <button type="submit" className="action main" disabled={password === ''}>Voir les commandes</button>
        {wrong && <p role="alert" className="problem">Mauvais mot de passe.</p>}
      </form>
      <p className="muted">Demandé une seule fois sur cet appareil.</p>
      <p><a href="./commande.html">Je veux commander</a></p>
      {problem && <Oops text={problem} onClose={() => setProblem(undefined)} />}
    </main>
  )
}
