import { useState } from 'react'
import { renderSVG } from 'uqr'
import Popup from '@/components/ui/Popup'
import { inviteUrl } from './helpers'
import type { HeaderProps } from './types'

/** En haut du Board : un bouton qui montre le carré à scanner, et la croix. */
export const Header = ({ onLogout }: HeaderProps) => {
  const [showing, setShowing] = useState(false)
  const [leaving, setLeaving] = useState(false)
  return (
    <div className="pseudo">
      <h1>Bar</h1>
      <button type="button" className="action invite" onClick={() => setShowing(true)}>Carré à scanner</button>
      <button type="button" className="action" aria-label="Déconnecter le bar" onClick={() => setLeaving(true)}>✕</button>
      {showing && (
        <button type="button" className="popup" aria-label="Fermer le carré" autoFocus onClick={() => setShowing(false)} onKeyDown={(e) => { if (e.key === 'Escape') setShowing(false) }}>
          <span className="card">
            <span className="qr" role="img" aria-label="Lien des invités à scanner" dangerouslySetInnerHTML={{ __html: renderSVG(inviteUrl()) }} />
          </span>
        </button>
      )}
      {leaving && <Popup title="Déconnecter le bar ? Le mot de passe sera redemandé." action="Déconnecter" cancel="Rester" onClose={() => setLeaving(false)} onAction={onLogout} />}
    </div>
  )
}
