import { useState } from 'react'
import { joinBar } from '@/helpers/orders'
import type { PasswordProps } from './types'

/** Demandé une seule fois par appareil. */
export const Password = ({ uid }: PasswordProps) => {
  const [password, setPassword] = useState('')
  const [problem, setProblem] = useState<string>()
  const join = () => {
    setProblem(undefined)
    joinBar(uid, password).catch((e: { code?: string }) => setProblem(e.code === 'permission-denied' ? 'Mauvais mot de passe.' : 'Ça n’est pas passé. Vérifie le réseau et réessaie.'))
  }
  return (
    <main className="entry">
      <h1>Bar</h1>
      <form onSubmit={(e) => { e.preventDefault(); join() }}>
        <label>Mot de passe du bar<input type="text" value={password} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(e) => setPassword(e.target.value)} /></label>
        <button type="submit" className="action main" disabled={password === ''}>Voir les commandes</button>
        {problem && <p role="alert" className="problem">{problem}</p>}
      </form>
      <p className="muted">Demandé une seule fois sur cet appareil.</p>
      <p><a href="./commande.html">Je veux commander</a></p>
    </main>
  )
}
