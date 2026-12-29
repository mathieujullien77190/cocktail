import { useState } from 'react'
import { renderSVG } from 'uqr'
import { eraseParty, reasonOf, renewCode, setOpen, startParty } from '@/helpers/orders'
import { inviteUrl } from './helpers'
import type { PartyPanelProps } from './types'

export const PartyPanel = ({ party, onError }: PartyPanelProps) => {
  const [sure, setSure] = useState(false)
  const [copied, setCopied] = useState(false)
  const act = (work: Promise<void>) => work.catch((e) => onError(reasonOf(e)))

  if (!party) return <p><button type="button" className="action main" onClick={() => act(startParty())}>Ouvrir une soirée</button></p>
  const url = inviteUrl(party.code)
  return (
    <details className="panel" open={party.open ? undefined : true}>
      <summary>Soirée <b className="code">{party.code}</b> · {party.open ? 'commandes ouvertes' : 'commandes fermées'}</summary>
      <div className="qr" role="img" aria-label="Lien des invités à scanner" dangerouslySetInnerHTML={{ __html: renderSVG(url) }} />
      <p>Les invités scannent ce carré, ou ouvrent la page « commander » et tapent le code.</p>
      <p className="buttons">
        <button type="button" className="action" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true), () => onError('Copie refusée par le navigateur.'))}>{copied ? 'Lien copié' : 'Copier le lien'}</button>
        <button type="button" className="action" onClick={() => act(setOpen(party.code, !party.open))}>{party.open ? 'Fermer les commandes' : 'Rouvrir les commandes'}</button>
        <button type="button" className="action" onClick={() => { setCopied(false); act(renewCode(party.code)) }}>Nouveau code</button>
        {!sure && <button type="button" className="action" onClick={() => setSure(true)}>Effacer la soirée</button>}
      </p>
      <p className="muted">« Nouveau code » : si le lien a trop circulé. Les commandes restent, mais les invités doivent scanner le nouveau carré.</p>
      {sure && (
        <p className="problem">
          Toutes les commandes, les pseudos et le bilan disparaissent pour de bon. Copie le bilan avant si tu veux le garder.{' '}
          <button type="button" className="action" onClick={() => { setSure(false); act(eraseParty()) }}>Oui, tout effacer</button>{' '}
          <button type="button" className="action" onClick={() => setSure(false)}>Garder</button>
        </p>
      )}
    </details>
  )
}
