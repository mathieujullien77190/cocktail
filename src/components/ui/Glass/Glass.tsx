import { Deco } from './Deco'
import type { GlassProps } from './types'

const OUTLINE = { tumbler: 'M18 8 L24 112 Q24 116 28 116 H72 Q76 116 76 112 L82 8', martini: 'M6 14 L50 66 L94 14 Z', flute: 'M32 6 L42 74 Q50 82 58 74 L68 6' }
const INSIDE = { tumbler: { d: 'M20 26 L25 111 Q25 114 28 114 H72 Q75 114 75 111 L80 26 Z', top: 26, bottom: 114, foam: 9 }, martini: { d: 'M16 24 L50 63 L84 24 Z', top: 24, bottom: 63, foam: 6 }, flute: { d: 'M35 16 L44 73 Q50 79 56 73 L65 16 Z', top: 16, bottom: 77, foam: 5 } }
const RIM = { tumbler: 80, martini: 88, flute: 67 }

const CUBES = [[30, 24, -12], [53, 20, 14], [40, 45, 22], [58, 50, -8], [30, 64, 8]]
const BUBBLES = [[44, 30], [55, 26], [50, 42], [46, 54], [54, 60], [49, 69], [57, 40], [42, 22]]

/** Verre dessiné : boisson mélangée, mousse, glaçons, bulles et déco. */
export const Glass = ({ shape, look: { fill, foam, ice, bubbles, deco }, id }: GlassProps) => {
  const { d, top, bottom, foam: thick } = INSIDE[shape]
  return (
    <svg className="glass" viewBox="0 -20 100 142" aria-hidden="true">
      <linearGradient id={`mix-${id}`} x1="0" x2="0" y1="0" y2="1">
        {fill.map((colour, i) => <stop key={i} offset={i / (fill.length - 1)} stopColor={colour} />)}
      </linearGradient>
      <clipPath id={`in-${id}`}><path d={d} /></clipPath>
      <Deco names={deco} behind top={top} rim={RIM[shape]} />
      <g clipPath={`url(#in-${id})`}>
        <rect y={top} width="100" height={bottom - top} fill={`url(#mix-${id})`} />
        {bubbles && BUBBLES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="#fff" opacity=".8" />)}
        {foam && <rect y={top} width="100" height={thick} fill={foam} />}
      </g>
      {ice && CUBES.map(([x, y, turn]) => <rect key={`${x}-${y}`} x={x} y={y} width="17" height="17" rx="3" transform={`rotate(${turn} ${x + 8} ${y + 8})`} fill="#fff" fillOpacity=".32" stroke="#fff" strokeOpacity=".75" strokeWidth="1.3" />)}
      <path className="outline" d={OUTLINE[shape]} />
      {shape === 'flute' && <path className="outline" d="M50 79 V114 M34 116 H66" />}
      {shape === 'martini' && <path className="outline" d="M50 66 V114 M30 116 H70" />}
      <Deco names={deco} top={top} rim={RIM[shape]} />
    </svg>
  )
}
