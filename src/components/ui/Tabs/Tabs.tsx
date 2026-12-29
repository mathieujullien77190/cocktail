import type { TabsProps } from './types'

/** Barre du bas, sur téléphone seulement. */
export const Tabs = ({ tabs, value, onChange }: TabsProps) => (
  <div className="tabs" role="group" aria-label="Vue">
    {tabs.map(({ id, label }) => (
      <button type="button" key={id} aria-pressed={id === value} onClick={() => onChange(id)}>{label}</button>
    ))}
  </div>
)
