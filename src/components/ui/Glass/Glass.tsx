import { Deco } from './Deco'
import type { GlassProps } from './types'

const OUTLINE = { tumbler: 'M18 8 L24 112 Q24 116 28 116 H72 Q76 116 76 112 L82 8', martini: 'M6 14 L50 66 L94 14 Z', flute: 'M32 6 L42 74 Q50 82 58 74 L68 6', bowl: 'M4 40 Q8 96 50 98 Q92 96 96 40' }
const INSIDE = { tumbler: { d: 'M20 26 L25 111 Q25 114 28 114 H72 Q75 114 75 111 L80 26 Z', top: 26, bottom: 114, foam: 9 }, martini: { d: 'M16 24 L50 63 L84 24 Z', top: 24, bottom: 63, foam: 6 }, flute: { d: 'M35 16 L44 73 Q50 79 56 73 L65 16 Z', top: 16, bottom: 77, foam: 5 }, bowl: { d: 'M7 54 Q14 94 50 95 Q86 94 93 54 Z', top: 54, bottom: 95, foam: 5 } }
const RIM = { tumbler: 80, martini: 85, flute: 67, bowl: 84 }
/** Hauteur du bord. */
const EDGE = { tumbler: 8, martini: 8, flute: 8, bowl: 42 }

const CUBES = [[30, 24, -12], [53, 20, 14], [40, 45, 22], [58, 50, -8], [30, 64, 8]]
const BOWL_CUBES = [[20, 52, -12], [43, 50, 14], [32, 68, 22], [58, 66, -8]]
/** Glace pilée : un petit tas qui dépasse de la boisson. */
const CRUSHED = [[24, 24, 10], [32, 26, 40], [41, 24, 5], [50, 27, 30], [59, 24, 60], [68, 25, 15], [28, 17, 55], [37, 16, 20], [46, 17, 70], [55, 16, 35], [64, 17, 5], [41, 9, 45], [51, 9, 12], [33, 34, 25], [47, 36, 50], [62, 34, 10]]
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
      <Deco names={deco} behind edge={EDGE[shape]} top={top} rim={RIM[shape]} />
      <g clipPath={`url(#in-${id})`}>
        <rect y={top} width="100" height={bottom - top} fill={`url(#mix-${id})`} />
        {bubbles && BUBBLES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="#fff" opacity=".8" />)}
        {foam && <rect y={top} width="100" height={thick} fill={foam} />}
      </g>
      {ice === 'crushed' && CRUSHED.map(([x, y, turn]) => <rect key={`${x}-${y}`} x={x} y={y} width="9" height="8" rx="2" transform={`rotate(${turn} ${x + 4} ${y + 4})`} fill="#fff" fillOpacity=".8" stroke="#d9c98f" strokeWidth=".7" />)}
      {ice === 'cubes' && (shape === 'bowl' ? BOWL_CUBES : CUBES).map(([x, y, turn]) => <rect key={`${x}-${y}`} x={x} y={y} width="17" height="17" rx="3" transform={`rotate(${turn} ${x + 8} ${y + 8})`} fill="#fff" fillOpacity=".32" stroke="#fff" strokeOpacity=".75" strokeWidth="1.3" />)}
      {shape === 'bowl' && <path d="M60 70 L80 2 Q83 -8 90 -4" stroke="#8d9896" strokeWidth="5" strokeLinecap="round" fill="none" />}
      <path className="outline" d={OUTLINE[shape]} />
      {shape === 'flute' && <path className="outline" d="M50 79 V114 M34 116 H66" />}
      {shape === 'martini' && <path className="outline" d="M50 66 V114 M30 116 H70" />}
      {shape === 'bowl' && <path className="outline" d="M50 98 V108 M28 112 Q50 104 72 112 Z" />}
      <Deco names={deco} edge={EDGE[shape]} top={ice === 'crushed' ? top - 10 : top} rim={RIM[shape]} />
    </svg>
  )
}
