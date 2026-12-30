import { useState } from 'react'
import Popup from '@/components/ui/Popup'
import type { SkipProps } from './types'

/** Pour rire, à sa demande : rien n'est payé, et qui paie passe dernier. */
export const Skip = ({ order, queue, onPay }: SkipProps) => {
  const [asking, setAsking] = useState(false)
  const pay = () => {
    const passed = queue.filter((o) => o.status === 'todo' && o.at > order.at).length
    setAsking(false)
    onPay(`💸 Merci pour les 100 € ! ${passed > 0 ? `Dans ta précipitation, tu as trébuché : tu viens de passer dernier de la file, derrière ${passed} commande${passed > 1 ? 's' : ''} de plus.` : 'Tu étais déjà dernier de la file. Tu le restes, mais avec 100 € de moins.'}`)
  }
  return (
    <>
      <button type="button" className="action skip" onClick={() => setAsking(true)}>Passer devant tout le monde</button>
      {asking && <Popup title="Payer 100 € pour être servi dans la seconde" action="Payer" cancel="Attendre" onClose={() => setAsking(false)} onAction={pay} />}
    </>
  )
}
