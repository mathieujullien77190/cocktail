import { between, LIQUIDS } from './script'
import type { PourerProps } from './types'

const INK = '#14312a'
/** Tombe goutte à goutte, ou grain à grain. */
const DROPS = ['tabasco', 'worcester', 'celerySalt', 'vanilla', 'sugar']
const mix = (from: number, to: number, x: number) => from + (to - from) * x

/** Boîte de crème de coco, l'ouverture à l'origine. */
export const Can = () => (
  <g>
    <rect x="-22" y="0" width="44" height="62" rx="5" fill="#5a9e5f" stroke={INK} strokeWidth="2.5" />
    <rect x="-22" y="18" width="44" height="28" fill="#fff" />
    <circle cx="0" cy="32" r="10" fill="#7a4a28" /><circle cx="0" cy="32" r="7" fill="#fffaf0" />
  </g>
)

const Bottle = ({ id }: { id: string }) => (
  <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
    <path d="M-7 0 V22 Q-19 30 -19 42 V88 Q-19 94 -13 94 H13 Q19 94 19 88 V42 Q19 30 7 22 V0 Z" fill={id === 'champagne' ? '#3f7048' : LIQUIDS[id]} />
    <rect x="-19" y="50" width="38" height="26" fill="#fff" />
  </g>
)

const Small = ({ id }: { id: string }) => (
  <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
    <path d="M-5 0 V14 Q-12 18 -12 26 V54 Q-12 58 -8 58 H8 Q12 58 12 54 V26 Q12 18 5 14 V0 Z" fill={LIQUIDS[id]} />
    <rect x="-12" y="30" width="24" height="16" fill="#fff" />
  </g>
)

/** Ce qui se verse, l'ouverture à l'origine et le reste en dessous. */
const OBJECTS: Record<string, (props: { id: string }) => React.JSX.Element> = {
  coconut: Can,
  tabasco: Small,
  worcester: Small,
  celerySalt: Small,
  sugar: () => <g stroke={INK} strokeWidth="2.5"><path d="M0 24 V84" strokeWidth="6" strokeLinecap="round" /><ellipse cx="0" cy="13" rx="11" ry="15" fill="#e6ecea" /><ellipse cx="0" cy="13" rx="6" ry="9" fill="#fff" stroke="none" /></g>,
  egg: () => <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round"><path d="M-17 8 Q-20 44 0 46 Q20 44 17 8 L9 13 L3 5 L-4 13 L-10 5 Z" fill="#f0d3ae" /></g>,
  vanilla: () => <path d="M0 0 Q12 34 0 72" fill="none" stroke={LIQUIDS.vanilla} strokeWidth="8" strokeLinecap="round" />,
}

/** Penché de 0 à 1 : arrive, verse, repart. */
const leanAt = (part: number) => between(part, 0.05, 0.28) * (1 - between(part, 0.78, 0.98))

/** Le filet, à dessiner derrière le verre. `surface` : là où il finit. */
export const Stream = ({ id, part, surface }: PourerProps & { surface: number }) => {
  if (part <= 0.28 || part >= 0.8) return null
  if (DROPS.includes(id)) return <path d={`M120 122 V${surface}`} fill="none" stroke={id === 'sugar' ? '#a9b8b3' : LIQUIDS[id]} strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 13" strokeDashoffset={-part * 160} />
  return <rect x="117" y="118" width="6" height={surface - 118} rx="3" fill={LIQUIDS[id]} stroke={INK} strokeOpacity=".25" />
}

export const Pourer = ({ id, part }: PourerProps) => {
  const lean = leanAt(part)
  const Thing = OBJECTS[id] ?? Bottle
  return (
    <g transform={`translate(${mix(212, 122, lean)} ${mix(60, 118, lean)}) rotate(${mix(0, -122, lean)})`} opacity={between(part, 0, 0.08) * (1 - between(part, 0.92, 1))}><Thing id={id} /></g>
  )
}
