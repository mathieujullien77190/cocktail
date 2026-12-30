import { useState } from 'react'
import Loading from '@/components/ui/Loading'
import { PHONE_NAMES } from '@/constants'
import type { EntryProps } from './types'

/** Un pseudo dans la liste, puis deux boutons : valider, et confirmer. */
export const Entry = ({ guest, problem, onEnter }: EntryProps) => {
  const [name, setName] = useState(PHONE_NAMES.includes(guest.name) ? guest.name : '')
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  // L'attente reste là jusqu'à la carte : revenir au choix pendant la connexion ferait croire à un refus.
  const confirm = async () => {
    setBusy(true)
    if (await onEnter({ name })) return
    setBusy(false)
    setAsking(false)
  }

  if (busy) return <main className="entry"><Loading text="Connexion…" /></main>
  if (asking)
    return (
      <main className="entry">
        <h1>Je certifie sur la vie que je suis {name}</h1>
        <p>Tes commandes seront à ce nom.</p>
        <p className="buttons">
          <button type="button" className="action main" onClick={confirm}>Confirmer</button>
          <button type="button" className="action" onClick={() => setAsking(false)}>Corriger</button>
        </p>
      </main>
    )
  return (
    <main className="entry">
      <h1>Un cocktail ?</h1>
      {problem && <p role="alert" className="problem">{problem}</p>}
      <div role="group" aria-label="Ton pseudo">
        <span>Ton pseudo</span>
        <div className="names">
          {PHONE_NAMES.map((n) => <button type="button" key={n} aria-pressed={n === name} onClick={() => setName(n)}>{n}</button>)}
        </div>
      </div>
      <button type="button" className="action main" disabled={name === ''} onClick={() => setAsking(true)}>Valider</button>
    </main>
  )
}
