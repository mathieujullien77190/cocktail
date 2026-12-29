import type { PopupProps } from './types'

/** Fenêtre par-dessus la page : une question, un bouton, et de quoi refuser. */
export const Popup = ({ title, action, cancel, onAction, onClose }: PopupProps) => (
  <div className="popup" role="dialog" aria-modal="true" aria-label={title} onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}>
    <div className="card">
      <h2>{title}</h2>
      <button type="button" className="action main" autoFocus onClick={onAction}>{action}</button>
      <button type="button" className="action" onClick={onClose}>{cancel}</button>
    </div>
  </div>
)
