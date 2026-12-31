import { useState } from 'react'
import Glass from '@/components/ui/Glass'
import Popup from '@/components/ui/Popup'

/** Pour rire, à sa demande : ce biberon-là ne se commande pas, rien n'est envoyé au bar. */
export const Whisky = () => {
  const [caught, setCaught] = useState(false)
  const close = () => setCaught(false)
  return (
    <>
      <article className="card drink" id="lait-whisky">
        <header>
          <Glass shape="bottle" look={{ fill: ['#f7e3bd', '#e2b06a'], deco: [] }} id="lait-whisky" />
          <div>
            <h3>Biberon de lait au whisky</h3>
            <p className="muted">Du lait, une pointe de whisky</p>
          </div>
        </header>
        <button type="button" className="action main" onClick={() => setCaught(true)}>Commander</button>
      </article>
      {caught && <Popup title="😡" action="Fermer" onClose={close} onAction={close} />}
    </>
  )
}
