import { pileOf } from './helpers'
import type { IcePileProps } from './types'

/** En fond de page, un tas d'exactement autant de glaçons qu'il en a fallu. */
export const IcePile = ({ count }: IcePileProps) => {
  const { size, height, cubes } = pileOf(count)
  const side = size * 0.94
  return (
    <svg className="ice-pile" viewBox={`0 0 100 ${height}`} aria-hidden="true">
      {cubes.map(({ x, y, turn }, i) => <rect key={i} x={x} y={height - y} width={side} height={side} rx={size * 0.18} strokeWidth={size * 0.06} transform={`rotate(${turn} ${x + side / 2} ${height - y + side / 2})`} />)}
    </svg>
  )
}
