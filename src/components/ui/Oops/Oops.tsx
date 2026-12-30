import Popup from '@/components/ui/Popup'
import { OOPS } from '@/constants'
import type { OopsProps } from './types'

const reload = () => location.reload()

/** Toute erreur, par-dessus la page. */
export const Oops = ({ text = OOPS, onClose = reload }: OopsProps) => (
  <div role="alert">
    <Popup title={text} action={onClose === reload ? 'Recharger la page' : 'OK'} onAction={onClose} onClose={onClose} />
  </div>
)
