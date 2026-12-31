import type { NameProps } from './types'

/** Qui est entré, collé en haut, et la croix pour changer. */
export const Name = ({ guest, onLogout }: NameProps) => (
  <div className="pseudo">
    <h1>{guest.name}</h1>
    <button type="button" className="action" aria-label="Me déconnecter" onClick={onLogout}>✕</button>
  </div>
)
