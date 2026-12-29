import { CODE_SIZE } from '@/constants'
import type { KeypadProps } from './types'

const DIGITS = [...'1234567890']

/** Code à chiffres : un chiffre touché se verrouille, il ne sert qu'une fois. */
export const Keypad = ({ label, value, onChange }: KeypadProps) => (
  <div className="keypad" role="group" aria-label={label}>
    <span>{label}</span>
    <output aria-live="polite">{Array.from({ length: CODE_SIZE }, (_, i) => <b key={i}>{value[i] ?? '·'}</b>)}</output>
    <div className="keys">
      {DIGITS.map((d) => (
        <button type="button" key={d} aria-pressed={value.includes(d)} disabled={value.includes(d) || value.length >= CODE_SIZE} onClick={() => onChange(value + d)}>{d}</button>
      ))}
      <button type="button" className="clear" disabled={value === ''} onClick={() => onChange('')}>Effacer</button>
    </div>
  </div>
)
