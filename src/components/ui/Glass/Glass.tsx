import { Deco } from './Deco'
import type { Shape } from '@/types'
import type { GlassDecoProps, GlassDrawingProps, GlassProps } from './types'

const OUTLINE = { tumbler: 'M18 8 L24 112 Q24 116 28 116 H72 Q76 116 76 112 L82 8', martini: 'M6 14 L50 66 L94 14 Z', flute: 'M32 6 L42 74 Q50 82 58 74 L68 6', hurricane: 'M26 6 Q20 40 34 60 Q40 70 36 80 Q34 97 50 98 Q66 97 64 80 Q60 70 66 60 Q80 40 74 6', bowl: 'M4 40 Q8 96 50 98 Q92 96 96 40', bottle: 'M30 41 Q22 47 22 57 V108 Q22 116 30 116 H70 Q78 116 78 108 V57 Q78 47 70 41' }
const INSIDE = { tumbler: { d: 'M20 26 L25 111 Q25 114 28 114 H72 Q75 114 75 111 L80 26 Z', top: 26, bottom: 114, foam: 9 }, martini: { d: 'M16 24 L50 63 L84 24 Z', top: 24, bottom: 63, foam: 6 }, flute: { d: 'M35 16 L44 73 Q50 79 56 73 L65 16 Z', top: 16, bottom: 77, foam: 5 }, hurricane: { d: 'M26 24 Q25 45 36 59 Q42.5 70 38.5 81 Q37 95 50 95.5 Q63 95 61.5 81 Q57.5 70 64 59 Q75 45 74 24 Z', top: 24, bottom: 96, foam: 6 }, bowl: { d: 'M7 54 Q14 94 50 95 Q86 94 93 54 Z', top: 54, bottom: 95, foam: 5 }, bottle: { d: 'M24 60 H76 V107 Q76 114 69 114 H31 Q24 114 24 107 Z', top: 60, bottom: 114, foam: 5 } }
const RIM = { tumbler: 80, martini: 85, flute: 67, hurricane: 74, bowl: 84, bottle: 78 }
/** Hauteur du bord. */
const EDGE = { tumbler: 8, martini: 8, flute: 8, hurricane: 8, bowl: 42, bottle: 41 }

const CUBES = [[30, 24, -12], [53, 20, 14], [40, 45, 22], [58, 50, -8], [30, 64, 8]]
const CURVED_CUBES = [[32, 24, -12], [51, 22, 14], [42, 42, 22]]
const BOWL_CUBES = [[20, 52, -12], [43, 50, 14], [32, 68, 22], [58, 66, -8]]
/** Glace pilée : un petit tas qui dépasse de la boisson. */
export const CRUSHED = [[24, 24, 10], [32, 26, 40], [41, 24, 5], [50, 27, 30], [59, 24, 60], [68, 25, 15], [28, 17, 55], [37, 16, 20], [46, 17, 70], [55, 16, 35], [64, 17, 5], [41, 9, 45], [51, 9, 12], [33, 34, 25], [47, 36, 50], [62, 34, 10]]
const BUBBLES = [[44, 30], [55, 26], [50, 42], [46, 54], [54, 60], [49, 69], [57, 40], [42, 22]]

/** À sec, les glaçons descendent d'autant : ils flottent une fois la boisson versée. */
const DRY = { tumbler: 33, martini: 0, flute: 0, hurricane: 0, bowl: 8, bottle: 0 }

/** Hauteur de la boisson, le verre rempli de 0 à 1. */
export const surfaceOf = (shape: Shape, level: number): number => INSIDE[shape].bottom - (INSIDE[shape].bottom - INSIDE[shape].top) * level

/** La déco d'un verre, à sa place. */
export const GlassDeco = ({ shape, look: { ice, deco }, behind }: GlassDecoProps) => (
  <Deco names={deco} behind={behind} edge={EDGE[shape]} top={INSIDE[shape].top - (!behind && ice === 'crushed' ? 10 : 0)} rim={RIM[shape]} />
)

/** Décalage vers le haut d'un morceau de glace qui tombe ; 0 : à sa place. */
export const above = (i: number, iced: number): number => 110 * Math.min(1, Math.max(0, 1 + i / 20 - iced * 1.8))

/** Le dessin seul, pour le poser dans un autre. `level` : verre rempli, de 0 à 1 ; `iced` : glace tombée, de 0 à 1. */
export const GlassDrawing = ({ shape, look, id, level = 1, iced = 1 }: GlassDrawingProps) => {
  const { fill, foam, ice, bubbles } = look
  const low = DRY[shape] * (1 - level)
  const { d, top, bottom, foam: thick } = INSIDE[shape]
  return (
    <>
      <linearGradient id={`mix-${id}`} x1="0" x2="0" y1="0" y2="1">
        {fill.map((colour, i) => <stop key={i} offset={i / (fill.length - 1)} stopColor={colour} />)}
      </linearGradient>
      <clipPath id={`in-${id}`}><path d={d} /></clipPath>
      <GlassDeco shape={shape} look={look} behind />
      <g clipPath={`url(#in-${id})`}>
        <rect y={surfaceOf(shape, level)} width="100" height={(bottom - top) * level} fill={`url(#mix-${id})`} />
        {bubbles && BUBBLES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="#fff" opacity=".8" />)}
        {foam && <rect y={top} width="100" height={thick} fill={foam} />}
      </g>
      {ice === 'crushed' && CRUSHED.map(([x, y, turn], i) => <rect key={`${x}-${y}`} x={x} y={y - above(i, iced)} width="9" height="8" rx="2" transform={`rotate(${turn} ${x + 4} ${y + 4 - above(i, iced)})`} fill="#fff" fillOpacity=".8" stroke="#d9c98f" strokeWidth=".7" />)}
      {ice === 'cubes' && (shape === 'bowl' ? BOWL_CUBES : shape === 'hurricane' ? CURVED_CUBES : CUBES).map(([x, y, turn], i) => <rect key={`${x}-${y}`} x={x} y={y + low - above(i * 2, iced)} width="17" height="17" rx="3" transform={`rotate(${turn} ${x + 8} ${y + 8 + low - above(i * 2, iced)})`} fill="#fff" fillOpacity=".32" stroke={level < 1 ? '#9fbcc6' : '#fff'} strokeOpacity=".75" strokeWidth="1.3" />)}
      {shape === 'bowl' && <path d="M60 70 L80 2 Q83 -8 90 -4" stroke="#8d9896" strokeWidth="5" strokeLinecap="round" fill="none" />}
      <path className="outline" d={OUTLINE[shape]} />
      {shape === 'flute' && <path className="outline" d="M50 79 V114 M34 116 H66" />}
      {shape === 'hurricane' && <path className="outline" d="M50 98 V112 M32 116 H68" />}
      {shape === 'martini' && <path className="outline" d="M50 66 V114 M30 116 H70" />}
      {shape === 'bowl' && <path className="outline" d="M50 98 V108 M28 112 Q50 104 72 112 Z" />}
      {shape === 'bottle' && (
        <g className="outline">
          <path d="M37 28 Q38 19 44 15 Q43 1 50 1 Q57 1 56 15 Q62 19 63 28 Z" style={{ fill: '#f0c9a0' }} />
          <rect x="26" y="28" width="48" height="13" rx="4" style={{ fill: '#5fa8d3' }} />
          <path d="M66 70 H76 M70 81 H76 M66 92 H76 M70 103 H76" strokeWidth="2" />
        </g>
      )}
      <GlassDeco shape={shape} look={look} />
    </>
  )
}

/** Verre dessiné : boisson mélangée, mousse, glaçons, bulles et déco. */
export const Glass = (props: GlassProps) => (
  <svg className="glass" viewBox="0 -20 100 142" aria-hidden="true"><GlassDrawing {...props} /></svg>
)
