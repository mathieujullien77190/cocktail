import { useState } from 'react'
import Glass from '@/components/ui/Glass'
import Popup from '@/components/ui/Popup'
import type { WhiskyProps } from './types'

/** Pour rire, à sa demande : ce biberon-là ne se commande pas, rien n'est envoyé au bar. `alone` : commandes désactivées, pas de bouton, c'est la carte qui se touche. */
export const Whisky = ({ alone }: WhiskyProps) => {
  const [caught, setCaught] = useState(false)
  const catchThem = () => setCaught(true)
  const close = () => setCaught(false)
  return (
    <>
      <article className="card drink" id="lait-whisky" onClick={alone ? catchThem : undefined}>
        <header>
          <Glass shape="bottle" look={{ fill: ['#f7e3bd', '#e2b06a'], deco: [] }} id="lait-whisky" />
          <div>
            <h3>Biberon de lait au whisky</h3>
            <p className="muted">Du lait, une pointe de whisky</p>
          </div>
        </header>
        {!alone && <button type="button" className="action main" onClick={catchThem}>Commander</button>}
      </article>
      {caught && <Popup title="😡" action="Fermer" onClose={close} onAction={close} />}
    </>
  )
}
