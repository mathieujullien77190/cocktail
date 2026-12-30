import { useLayoutEffect, useRef, useState } from 'react'
import { pileOf } from './helpers'
import type { IcePileProps, Room } from './types'

/** Nom et onglets, en pixels : le tas s'arrête avant. */
const EDGES = 140

/** Derrière toute la page, un tas d'exactement autant de glaçons qu'il en a fallu. */
export const IcePile = ({ count, full }: IcePileProps) => {
  const drawing = useRef<SVGSVGElement>(null)
  const [room, setRoom] = useState<Room>({ width: 390, height: 2000 })
  // La page s'allonge avec les classements : mesurée à chaque nouvelle, et quand l'écran tourne.
  useLayoutEffect(() => {
    const measure = () => {
      const { clientWidth: width, clientHeight } = drawing.current!.closest('main')!
      const height = clientHeight - EDGES
      if (height > 0) setRoom((old) => (old.width === width && old.height === height ? old : { width, height }))
    }
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  })
  const { size, height, cubes } = pileOf(count, full, room)
  const side = size * 0.94
  return (
    <svg ref={drawing} className="ice-pile" viewBox={`0 0 ${room.width} ${height}`} aria-hidden="true">
      {cubes.map(({ x, y, turn }, i) => <rect key={i} x={x} y={height - y} width={side} height={side} rx={size * 0.18} transform={`rotate(${turn} ${x + side / 2} ${height - y + side / 2})`} />)}
    </svg>
  )
}
