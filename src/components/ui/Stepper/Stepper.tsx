import type { StepperProps } from './types'

export const Stepper = ({ label, value, max, onChange }: StepperProps) => (
  <div className="stepper" role="group" aria-label={label}>
    <button type="button" aria-label="Un verre de moins" disabled={value <= 0} onClick={() => onChange(value - 1)}>−</button>
    <output aria-live="polite">{value}</output>
    <button type="button" aria-label="Un verre de plus" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
  </div>
)
