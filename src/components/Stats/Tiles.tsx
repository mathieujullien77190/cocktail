import type { TilesProps } from './types'

export const Tiles = ({ facts }: TilesProps) => (
  <ul className="tiles">
    {facts.map(({ value, label, joke }) => <li key={label}><b>{value}</b><span>{label}</span>{joke && <small>{joke}</small>}</li>)}
  </ul>
)
