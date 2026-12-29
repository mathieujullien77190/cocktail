import { useState } from 'react'
import { renderSVG } from 'uqr'
import Keypad from '@/components/ui/Keypad'
import { CODE_SIZE } from '@/constants'
import { eraseParty, isOpen, reasonOf, renewCode, setOpen, startParty } from '@/helpers/orders'
import { inviteUrl } from './helpers'
import type { PartyPanelProps } from './types'

export const PartyPanel = ({ party, onError }: PartyPanelProps) => {
  const [sure, setSure] = useState(false)
  const [copied, setCopied] = useState(false)
  const [changing, setChanging] = useState(false)
  const [code, setCode] = useState('')
  const act = (work: Promise<void>) => work.catch((e) => onError(reasonOf(e)))
  const choose = (work: Promise<void>) => {
    setCode('')
    setCopied(false)
    setChanging(false)
    act(work)
  }

  if (!party)
    return (
      <div className="panel">
        <Keypad label="Choisis le code de la soirée" value={code} onChange={setCode} />
        <p><button type="button" className="action main" disabled={code.length < CODE_SIZE} onClick={() => choose(startParty(code))}>Ouvrir la soirée</button></p>
      </div>
    )
  const url = inviteUrl(party.code)
  const open = isOpen(party)
  return (
    <details className="panel" open={open ? undefined : true}>
      <summary>Soirée <b className="code">{party.code}</b> · {open ? 'commandes ouvertes' : 'commandes fermées'}</summary>
      <div className="qr" role="img" aria-label="Lien des invités à scanner" dangerouslySetInnerHTML={{ __html: renderSVG(url) }} />
      <p>Les invités scannent ce carré, ou ouvrent la page « commander » et tapent le code.</p>
      <p className="buttons">
        <button type="button" className="action" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true), () => onError('Copie refusée par le navigateur.'))}>{copied ? 'Lien copié' : 'Copier le lien'}</button>
        <button type="button" className="action" onClick={() => act(setOpen(party.code, !open))}>{open ? 'Fermer les commandes' : 'Rouvrir pour 24 h'}</button>
        <button type="button" className="action" aria-pressed={changing} onClick={() => setChanging(!changing)}>Changer le code</button>
        {!sure && <button type="button" className="action" onClick={() => setSure(true)}>Effacer la soirée</button>}
      </p>
      {changing && (
        <div>
          <Keypad label="Nouveau code" value={code} onChange={setCode} />
          <p><button type="button" className="action main" disabled={code.length < CODE_SIZE} onClick={() => choose(renewCode(party.code, code))}>Enregistrer ce code</button></p>
          <p className="muted">Les commandes restent, mais les invités doivent scanner le nouveau carré ou taper le nouveau code.</p>
        </div>
      )}
      {sure && (
        <p className="problem">
          Toutes les commandes, les pseudos, les notes et les stats disparaissent pour de bon. Pour garder le bilan, copie-le avant : page des invités, onglet Stats.{' '}
          <button type="button" className="action" onClick={() => { setSure(false); act(eraseParty()) }}>Oui, tout effacer</button>{' '}
          <button type="button" className="action" onClick={() => setSure(false)}>Garder</button>
        </p>
      )}
    </details>
  )
}
