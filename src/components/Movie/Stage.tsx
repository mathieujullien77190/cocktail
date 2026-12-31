import { Deco } from '@/components/ui/Glass/Deco'
import { above, CRUSHED, GlassDrawing } from '@/components/ui/Glass'
import { LOOKS } from '@/constants/looks'
import { between, LIQUIDS } from './script'
import type { PourerProps, StageProps } from './types'

/** Shaker ouvert, vu en coupe : bord, fond, demi-largeurs, et hauteur d'un cl. */
const TIN = { x: 120, top: 150, bottom: 268, wide: 33, narrow: 23, cl: 2.9 }
const halfAt = (y: number) => TIN.narrow + ((TIN.bottom - y) / (TIN.bottom - TIN.top)) * (TIN.wide - TIN.narrow)
const layer = (low: number, high: number) => `M${TIN.x - halfAt(low)} ${low} L${TIN.x - halfAt(high)} ${high} H${TIN.x + halfAt(high)} L${TIN.x + halfAt(low)} ${low} Z`
/** Glaçons du shaker : place et penchant. */
const CUBES = [[104, 212, -12], [124, 206, 14], [112, 192, 22], [131, 188, -8], [100, 184, 10], [118, 173, -18]]
const mix = (from: number, to: number, x: number) => from + (to - from) * x

/** Shaker fermé ou penché, le bord à l'origine. */
const Tin = ({ cap }: { cap: boolean }) => (
  <g className="steel">
    <path d="M-33 0 L-23 112 Q-22 118 -16 118 H16 Q22 118 23 112 L33 0 Z" />
    {cap && <path d="M-34 2 Q-33 -36 -15 -40 H15 Q33 -36 34 2 Z" />}
    {cap && <path d="M-12 -40 V-56 Q-12 -62 -6 -62 H6 Q12 -62 12 -56 V-40 Z" />}
    <path className="shine" d="M-20 14 L-13 98" />
  </g>
)

/** Boîte de crème de coco, l'ouverture à l'origine. */
const Can = () => (
  <g>
    <rect x="-22" y="0" width="44" height="62" rx="5" fill="#5a9e5f" stroke="#14312a" strokeWidth="2.5" />
    <rect x="-22" y="18" width="44" height="28" fill="#fff" />
    <circle cx="0" cy="32" r="10" fill="#7a4a28" /><circle cx="0" cy="32" r="7" fill="#fffaf0" />
  </g>
)

const Bottle = ({ colour }: { colour: string }) => (
  <g stroke="#14312a" strokeWidth="2.5" strokeLinejoin="round">
    <path d="M-7 0 V22 Q-19 30 -19 42 V88 Q-19 94 -13 94 H13 Q19 94 19 88 V42 Q19 30 7 22 V0 Z" fill={colour} />
    <rect x="-19" y="50" width="38" height="26" fill="#fff" />
  </g>
)

/** Une bouteille arrive, se penche, verse et repart. */
const Pourer = ({ id, colour, part, surface }: PourerProps) => {
  const lean = between(part, 0.05, 0.28) * (1 - between(part, 0.78, 0.98))
  return (
    <>
      {part > 0.28 && part < 0.8 && <rect x="117" y="118" width={6} height={surface - 118} rx="3" fill={colour} stroke="#14312a" strokeOpacity=".25" />}
      <g transform={`translate(${mix(212, 122, lean)} ${mix(60, 118, lean)}) rotate(${mix(0, -122, lean)})`} opacity={between(part, 0, 0.08) * (1 - between(part, 0.92, 1))}>
        {id === 'coconut' ? <Can /> : <Bottle colour={colour} />}
      </g>
    </>
  )
}

/** La glace pilée du bas du verre, que le dessin du verre ne montre pas : sans elle, celle du haut flotterait dans le vide. */
const Below = ({ iced }: { iced: number }) => (
  <g fill="#fff" fillOpacity=".4" stroke="#d9c98f" strokeWidth=".7">
    {[62, 34].flatMap((down) => CRUSHED.map(([x, y, turn]) => {
      const [left, high] = [50 + (x + 4.5 - 50) * 0.86 - 4.5, y + down - above(down === 62 ? 0 : 8, iced)]
      return <rect key={`${down}-${x}-${y}`} x={left} y={high} width="9" height="8" rx="2" transform={`rotate(${turn} ${left + 4} ${high + 4})`} />
    }))}
  </g>
)

/** Une image du film : tout se calcule de la scène et de son avancement, rien ne reste d'une image à l'autre. */
export const Stage = ({ recipe, scenes, index, part }: StageProps) => {
  const { kind, id, deco } = scenes[index]
  const wave = Math.sin(part * scenes[index].seconds * 26)
  const look = LOOKS[recipe.id]
  const open = kind === 'pour' || kind === 'ice'
  const poured = scenes.slice(0, index + 1).flatMap((s, i) => (s.kind === 'pour' ? [{ id: s.id!, amount: s.amount! * (i < index ? 1 : between(part, 0.32, 0.8)) }] : []))
  let surface = TIN.bottom - 2
  const layers = poured.map((l) => {
    const low = surface
    surface -= l.amount * TIN.cl
    return { ...l, d: layer(low, surface) }
  })
  const inGlass = ['glass', 'serve', 'garnish', 'done'].includes(kind)
  const placed = kind === 'done' ? look.deco : scenes.slice(0, index).flatMap((s) => s.deco ?? [])
  const tip = between(part, 0, 0.2) * (1 - between(part, 0.85, 1))
  const level = kind === 'glass' ? 0 : kind === 'serve' ? between(part, 0.22, 0.84) : 1
  return (
    <svg viewBox="0 0 240 290" aria-hidden="true">
      {kind === 'can' && <g transform={`translate(120 ${110 + wave * 22}) rotate(${wave * 14}) scale(1.5)`}><Can /></g>}
      {open && (
        <>
          <path d={layer(TIN.bottom, TIN.top)} fill="#e9eeec" />
          {layers.map((l) => <path key={l.id} d={l.d} fill={LIQUIDS[l.id]} />)}
          {kind === 'ice' && CUBES.map(([x, y, turn], i) => {
            const fall = between(part, i * 0.11, i * 0.11 + 0.3)
            return <rect key={y} x={x} y={mix(-30, y, fall)} width="17" height="17" rx="3" transform={`rotate(${turn} ${x + 8} ${mix(-30, y, fall) + 8})`} fill="#fff" fillOpacity=".75" stroke="#7fa9b8" strokeWidth="1.2" />
          })}
          <path className="outline" d={`M${TIN.x - TIN.wide} ${TIN.top} L${TIN.x - TIN.narrow} ${TIN.bottom - 6} Q${TIN.x - TIN.narrow + 1} ${TIN.bottom} ${TIN.x - 16} ${TIN.bottom} H${TIN.x + 16} Q${TIN.x + TIN.narrow - 1} ${TIN.bottom} ${TIN.x + TIN.narrow} ${TIN.bottom - 6} L${TIN.x + TIN.wide} ${TIN.top}`} />
          {id && <Pourer id={id} colour={LIQUIDS[id]} part={part} surface={surface} />}
        </>
      )}
      {kind === 'shake' && (
        <g transform={`translate(${120 + wave * 10 * between(part, 0.12, 0.2)} ${mix(150, 110, between(part, 0, 0.15)) + wave * 24 * between(part, 0.12, 0.2)}) rotate(${mix(0, 24, between(part, 0, 0.15)) + wave * 5})`}><Tin cap /></g>
      )}
      {inGlass && (
        <g transform="translate(57 122) scale(1.26)">
          <GlassDrawing shape={recipe.shape} look={{ ...look, deco: placed }} id="film" level={level} iced={kind === 'glass' ? between(part, 0.35, 0.95) : 1} />
          <Below iced={kind === 'glass' ? between(part, 0, 0.7) : 1} />
          {deco && <g transform={`translate(0 ${mix(-100, 0, between(part, 0.05, 0.6))})`} opacity={between(part, 0, 0.15)}><Deco names={[deco]} edge={8} top={16} rim={80} /></g>}
        </g>
      )}
      {kind === 'serve' && (
        <>
          {part > 0.2 && part < 0.86 && <rect x="108" y="84" width="8" height="62" rx="4" fill={look.fill[1]} />}
          <g transform={`translate(${mix(20, 120, tip)} ${mix(-20, 64, tip)}) rotate(${mix(20, 112, tip)}) scale(.72)`} opacity={between(part, 0, 0.1) * (1 - between(part, 0.92, 1))}><Tin cap={false} /></g>
        </>
      )}
    </svg>
  )
}
