import { Pourer, Stream } from './Pourer'
import { between, LIQUIDS, mixOf } from './script'
import type { TinProps } from './types'

/** Shaker ouvert, vu en coupe : bord, fond, demi-largeurs, et hauteur d'un cl. */
const TIN = { x: 120, top: 150, bottom: 268, wide: 33, narrow: 23, cl: 2.9 }
const halfAt = (y: number) => TIN.narrow + ((TIN.bottom - y) / (TIN.bottom - TIN.top)) * (TIN.wide - TIN.narrow)
const layer = (low: number, high: number) => `M${TIN.x - halfAt(low)} ${low} L${TIN.x - halfAt(high)} ${high} H${TIN.x + halfAt(high)} L${TIN.x + halfAt(low)} ${low} Z`
const EDGE = `M${TIN.x - TIN.wide} ${TIN.top} L${TIN.x - TIN.narrow} ${TIN.bottom - 6} Q${TIN.x - TIN.narrow + 1} ${TIN.bottom} ${TIN.x - 16} ${TIN.bottom} H${TIN.x + 16} Q${TIN.x + TIN.narrow - 1} ${TIN.bottom} ${TIN.x + TIN.narrow} ${TIN.bottom - 6} L${TIN.x + TIN.wide} ${TIN.top}`
/** Glaçons : place et penchant quand ils flottent. À sec, ils descendent de `DRY`. */
const CUBES = [[104, 212, -12], [122, 206, 14], [112, 192, 22], [127, 188, -8], [99, 186, 10], [117, 173, -18], [100, 168, 6], [128, 166, 12]]
const DRY = 34
const FLOAT = 12
const mix = (from: number, to: number, x: number) => from + (to - from) * x

/** Shaker fermé ou penché, le bord à l'origine. */
export const Shaker = ({ cap }: { cap: boolean }) => (
  <g className="steel">
    <path d="M-33 0 L-23 112 Q-22 118 -16 118 H16 Q22 118 23 112 L33 0 Z" />
    {cap && <path d="M-34 2 Q-33 -36 -15 -40 H15 Q33 -36 34 2 Z" />}
    {cap && <path d="M-12 -40 V-56 Q-12 -62 -6 -62 H6 Q12 -62 12 -56 V-40 Z" />}
    <path className="shine" d="M-20 14 L-13 98" />
  </g>
)

/** Bol du blender, le bord à l'origine. */
export const Jug = ({ colour }: { colour: string }) => (
  <g stroke="#14312a" strokeWidth="2.5" strokeLinejoin="round">
    <path d="M31 22 H48 V80 H26" fill="none" strokeWidth="7" />
    <path d="M-33 0 L-23 118 H23 L33 0 Z" fill="#e9eeec" />
    <path d="M-29 44 L-23 117 H23 L29 44 Z" fill={colour} stroke="none" />
    <path d="M-33 0 L-23 118 H23 L33 0" fill="none" />
  </g>
)

/** Ce qui se passe dans le shaker ou le blender, avant de servir. */
export const Tin = ({ recipe, scenes, index, part }: TinProps) => {
  const { kind, id, seconds } = scenes[index]
  const wave = Math.sin(part * seconds * 26)
  if (kind === 'shake') {
    const up = between(part, 0, 0.15)
    const force = between(part, 0.12, 0.2)
    return <g transform={`translate(${120 + wave * 10 * force} ${mix(150, 110, up) + wave * 24 * force}) rotate(${mix(0, 24, up) + wave * 5})`}><Shaker cap /></g>
  }
  if (kind === 'blend') {
    const tilt = Math.sin(part * seconds * 60) * 1.5
    return (
      <g transform={`translate(${120 + tilt} 110)`}>
        <Jug colour={mixOf(scenes.slice(0, index))} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${-22 + i * 2} ${60 + i * 18} Q0 ${60 + i * 18 + wave * 9} ${22 - i * 2} ${60 + i * 18}`} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="3" strokeLinecap="round" />)}
        <path d="M-28 118 H28 L34 156 H-34 Z" fill="#53695f" stroke="#14312a" strokeWidth="2.5" strokeLinejoin="round" /><circle cx="0" cy="138" r="6" fill="#fff" />
      </g>
    )
  }
  let surface = TIN.bottom - 2
  let volume = 0
  const layers = scenes.slice(0, index + 1).flatMap((s, i) => {
    if (s.kind !== 'pour' || !s.amount) return []
    const amount = s.amount * (i < index ? 1 : between(part, 0.32, 0.8))
    const low = surface
    surface -= amount * TIN.cl
    volume += amount
    return [{ id: s.id!, d: layer(low, surface) }]
  })
  const iced = scenes.slice(0, index + 1).findIndex((s) => s.kind === 'ice')
  const low = DRY * (1 - Math.min(1, volume / FLOAT))
  return (
    <>
      <path d={layer(TIN.bottom, TIN.top)} fill="#e9eeec" />
      {layers.map((l) => <path key={l.id} d={l.d} fill={LIQUIDS[l.id]} />)}
      {iced >= 0 && CUBES.slice(0, recipe.ice.shaker).map(([x, y, turn], i) => {
        const high = mix(-30, y + low, iced < index ? 1 : between(part, i * 0.09, i * 0.09 + 0.3))
        return <rect key={y} x={x} y={high} width="17" height="17" rx="3" transform={`rotate(${turn} ${x + 8} ${high + 8})`} fill="#fff" fillOpacity=".7" stroke="#7fa9b8" strokeWidth="1.2" />
      })}
      {id && <Stream id={id} part={part} surface={Math.min(surface, TIN.bottom - 4)} />}
      <path className="outline" d={EDGE} />
      {id && <Pourer id={id} part={part} />}
    </>
  )
}
