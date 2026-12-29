import type { WarningProps } from './types'

export const Warning = ({ title, text }: WarningProps) => (
  <div className="warning" role="note">
    <svg viewBox="0 0 24 24" role="img" aria-label="Attention">
      <path d="M12 2.5 L22.5 21 H1.5 Z" />
      <path className="mark" d="M12 9 V14.5 M12 17.8 V18" />
    </svg>
    <p><strong>{title}</strong> {text}</p>
  </div>
)
