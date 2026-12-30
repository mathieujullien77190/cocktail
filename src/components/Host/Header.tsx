import { useState } from 'react'
import { renderSVG } from 'uqr'
import Popup from '@/components/ui/Popup'
import { inviteUrl } from './helpers'
import type { HeaderProps } from './types'

/** Toujours en haut : le code, qui montre le carré à scanner, et la croix. */
export const Header = ({ code, onLogout }: HeaderProps) => {
  const [showing, setShowing] = useState(false)
  const [leaving, setLeaving] = useState(false)
  return (
    <div className="pseudo">
      <h1>Bar</h1>
      {code && <button type="button" className="action code" aria-label={`Code ${code}, montrer le carré à scanner`} onClick={() => setShowing(true)}>{code}</button>}
      <button type="button" className="action" aria-label="Déconnecter le bar" onClick={() => setLeaving(true)}>✕</button>
      {code && showing && (
        <button type="button" className="popup" aria-label="Fermer le carré" autoFocus onClick={() => setShowing(false)} onKeyDown={(e) => { if (e.key === 'Escape') setShowing(false) }}>
          <span className="card">
            <span className="qr" role="img" aria-label="Lien des invités à scanner" dangerouslySetInnerHTML={{ __html: renderSVG(inviteUrl(code)) }} />
            <b className="code">{code}</b>
          </span>
        </button>
      )}
      {leaving && <Popup title="Déconnecter le bar ? Le mot de passe sera redemandé." action="Déconnecter" cancel="Rester" onClose={() => setLeaving(false)} onAction={onLogout} />}
    </div>
  )
}
