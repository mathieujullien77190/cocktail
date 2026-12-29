import { MAX_STARS } from '@/constants'
import type { StarsProps } from './types'

/** Une note en un clic. */
export const Stars = ({ value, label, onChange }: StarsProps) => (
  <div className="stars" role="group" aria-label={label}>
    {Array.from({ length: MAX_STARS }, (_, i) => i + 1).map((n) => (
      <button type="button" key={n} className={n <= value ? 'on' : undefined} aria-pressed={n === value} aria-label={`${n} sur ${MAX_STARS}`} onClick={() => onChange(n)}>★</button>
    ))}
  </div>
)
