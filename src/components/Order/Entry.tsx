import { useState } from 'react'
import Keypad from '@/components/ui/Keypad'
import { CODE_SIZE, MAX_NAME } from '@/constants'
import { codeFrom } from './helpers'
import type { EntryProps } from './types'

export const Entry = ({ guest, problem, onEnter }: EntryProps) => {
  const [name, setName] = useState(guest.name)
  const [code, setCode] = useState(codeFrom(guest.code))
  const ready = name.trim() !== '' && code.length === CODE_SIZE
  return (
    <main className="entry">
      <h1>Un cocktail ?</h1>
      <form onSubmit={(e) => { e.preventDefault(); if (ready) onEnter({ name: name.trim(), code }) }}>
        <label>Ton pseudo<input value={name} maxLength={MAX_NAME} autoComplete="nickname" onChange={(e) => setName(e.target.value)} /></label>
        <Keypad label="Code de la soirée" value={code} onChange={setCode} />
        <button type="submit" className="action main" disabled={!ready}>Entrer</button>
        {problem && <p role="alert" className="problem">{problem}</p>}
      </form>
      <p className="muted">Pas de compte à créer, et ton pseudo reste gardé dans ce téléphone. Seul le bar voit ton pseudo et tes commandes, et peut tout effacer après la soirée.</p>
    </main>
  )
}
