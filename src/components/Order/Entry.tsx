import { useState } from 'react'
import Keypad from '@/components/ui/Keypad'
import { CODE_SIZE, PHONE_NAMES } from '@/constants'
import { codeFrom } from './helpers'
import type { EntryProps } from './types'

/** Un pseudo dans la liste, le code, puis deux boutons : valider, et confirmer. */
export const Entry = ({ guest, problem, onEnter }: EntryProps) => {
  const [name, setName] = useState(PHONE_NAMES.includes(guest.name) ? guest.name : '')
  const [code, setCode] = useState(codeFrom(guest.code))
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  // L'écran reste là jusqu'à la carte : revenir au code pendant la connexion ferait croire à un refus.
  const confirm = async () => {
    setBusy(true)
    if (await onEnter({ name, code })) return
    setBusy(false)
    setAsking(false)
  }

  if (asking)
    return (
      <main className="entry">
        <h1>Tu es {name} ?</h1>
        <p>Tes commandes seront à ce nom.</p>
        <p className="buttons">
          <button type="button" className="action main" disabled={busy} onClick={confirm}>{busy ? 'Connexion…' : 'Confirmer'}</button>
          <button type="button" className="action" disabled={busy} onClick={() => setAsking(false)}>Corriger</button>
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
      <Keypad label="Code de la soirée" value={code} onChange={setCode} />
      <button type="button" className="action main" disabled={name === '' || code.length < CODE_SIZE} onClick={() => setAsking(true)}>Valider</button>
      <p className="muted">Pas de compte à créer, et ton pseudo reste gardé dans ce téléphone. Les autres invités voient tes verres et tes notes ; l’organisateur voit aussi l’heure de tes connexions et le modèle de ton téléphone, et peut tout effacer après la soirée.</p>
    </main>
  )
}
