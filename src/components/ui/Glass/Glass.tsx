import type { GlassProps } from './types'

const OUTLINE = { tumbler: 'M18 8 L24 112 Q24 116 28 116 H72 Q76 116 76 112 L82 8', martini: 'M6 14 L50 66 L94 14 Z', flute: 'M32 6 L42 74 Q50 82 58 74 L68 6' }
const INSIDE = { tumbler: { d: 'M20 26 L25 111 Q25 114 28 114 H72 Q75 114 75 111 L80 26 Z', top: 26, bottom: 114 }, martini: { d: 'M16 24 L50 63 L84 24 Z', top: 24, bottom: 63 }, flute: { d: 'M35 16 L44 73 Q50 79 56 73 L65 16 Z', top: 16, bottom: 77 } }

/** Verre dessiné : chaque couche a la hauteur de sa part dans la recette. */
export const Glass = ({ shape, layers, id }: GlassProps) => {
  const { d, top, bottom } = INSIDE[shape]
  let y = bottom
  return (
    <svg className="glass" viewBox="0 0 100 122" aria-hidden="true">
      <clipPath id={`in-${id}`}><path d={d} /></clipPath>
      <g clipPath={`url(#in-${id})`}>
        {layers.map(({ colour, share }, i) => {
          const high = share * (bottom - top)
          y -= high
          return <rect key={i} x="0" y={y} width="100" height={high + 0.4} fill={colour} />
        })}
      </g>
      <path className="outline" d={OUTLINE[shape]} />
      {shape === 'flute' && <path className="outline" d="M50 79 V114 M34 116 H66" />}
      {shape === 'martini' && <path className="outline" d="M50 66 V114 M30 116 H70" />}
    </svg>
  )
}
