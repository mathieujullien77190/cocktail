import type { WarningProps } from './types'

export const Warning = ({ title, text }: WarningProps) => (
  <div className="warning" role="note">
    <p><strong>{title}</strong> {text}</p>
  </div>
)
