import { useState } from 'react'
import { PARTY } from '@/constants'
import { eraseParty, isOpen, reasonOf, setMenu, setOpen, startParty } from '@/helpers/orders'
import { inviteUrl } from './helpers'
import type { PartyPanelProps } from './types'

/** Une seule soirée, à sa demande : ouverte ou fermée. Toujours repliée au départ, à sa demande aussi. */
export const PartyPanel = ({ party, onError }: PartyPanelProps) => {
  const [sure, setSure] = useState(false)
  const [copied, setCopied] = useState(false)
  const act = (work: Promise<void>) => work.catch((e) => onError(reasonOf(e)))
  const open = party !== null && isOpen(party)
  const menu = party?.menu === true
  return (
    <details className="panel">
      <summary>{menu ? 'Commandes désactivées' : open ? 'Soirée ouverte' : 'Soirée fermée'}</summary>
      <p className="buttons">
        {party && <button type="button" className={menu ? 'action main' : 'action'} onClick={() => act(setMenu(party.code, !menu))}>{menu ? 'Réactiver les commandes' : 'Désactiver les commandes'}</button>}
        {!menu && <button type="button" className={open ? 'action' : 'action main'} onClick={() => act(party ? setOpen(party.code, !open) : startParty(PARTY))}>{open ? 'Fermer la soirée' : 'Ouvrir la soirée'}</button>}
        <button type="button" className="action" onClick={() => navigator.clipboard.writeText(inviteUrl()).then(() => setCopied(true), () => onError('Copie refusée par le navigateur.'))}>{copied ? 'Lien copié' : 'Copier le lien'}</button>
        <a className="action" href="./journal.html">Journal</a>
        {party && !sure && <button type="button" className="action" onClick={() => setSure(true)}>Effacer la soirée</button>}
      </p>
      {sure && (
        <p className="problem">
          Toutes les commandes, les pseudos, les notes et les stats disparaissent pour de bon.{' '}
          <button type="button" className="action" onClick={() => { setSure(false); act(eraseParty()) }}>Oui, tout effacer</button>{' '}
          <button type="button" className="action" onClick={() => setSure(false)}>Garder</button>
        </p>
      )}
    </details>
  )
}
