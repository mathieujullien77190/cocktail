import type { NameProps } from './types'

/** Qui est entré, collé en haut, un lien vers le bar, à sa demande, et la croix pour changer. */
export const Name = ({ guest, onLogout }: NameProps) => (
  <div className="pseudo">
    <h1>{guest.name}</h1>
    <a className="action to-bar" href="./hote.html">Bar</a>
    <button type="button" className="action" aria-label="Me déconnecter" onClick={onLogout}>✕</button>
  </div>
)
