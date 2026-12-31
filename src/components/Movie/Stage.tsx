import { above, CRUSHED, GlassDeco, GlassDrawing, surfaceOf } from '@/components/ui/Glass'
import { LOOKS } from '@/constants/looks'
import { Can, Pourer, Stream } from './Pourer'
import { between, glassAt, mixOf } from './script'
import { Jug, Shaker, Tin } from './Tin'
import type { StageProps } from './types'

/** Place du verre dans l'image. */
const GLASS = { x: 57, y: 122, scale: 1.26 }
const mix = (from: number, to: number, x: number) => from + (to - from) * x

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
  const { kind, id, deco, into, seconds } = scenes[index]
  const { shape } = recipe
  const look = LOOKS[recipe.id]
  const wave = Math.sin(part * seconds * 13)
  if (into === 'tin') {
    return (
      <svg viewBox="0 0 240 290" aria-hidden="true">
        {kind === 'can' ? <g transform={`translate(120 ${110 + Math.sin(part * seconds * 26) * 22}) rotate(${wave * 14}) scale(1.5)`}><Can /></g> : <Tin recipe={recipe} scenes={scenes} index={index} part={part} />}
      </svg>
    )
  }
  const { level, fill, ready } = glassAt(recipe, scenes, index, part)
  const surface = GLASS.y + GLASS.scale * surfaceOf(shape, level)
  const placed = scenes.slice(0, index).flatMap((s) => s.deco ?? [])
  // Ce qu'aucune scène ne pose, comme le sel de céleri, se voit une fois le verre prêt.
  const alone = look.deco.filter((name) => ready && !scenes.some((s) => s.deco === name))
  const iceAt = scenes.findIndex((s) => s.kind === 'ice' && s.into === 'glass')
  const iced = index < iceAt ? 0 : index > iceAt ? 1 : part
  const tip = between(part, 0, 0.2) * (1 - between(part, 0.85, 1))
  const shown = { ...look, fill, foam: ready ? look.foam : undefined, bubbles: ready ? look.bubbles : undefined, ice: iced > 0 ? look.ice : undefined, deco: [...placed, ...alone] }
  const falling = kind === 'garnish' && <g transform={`translate(0 ${mix(-100, 0, between(part, 0.05, 0.6))})`} opacity={between(part, 0, 0.15)}><GlassDeco shape={shape} look={{ ...look, deco: [deco!] }} behind /><GlassDeco shape={shape} look={{ ...look, deco: [deco!] }} /></g>
  const reach = shape === 'hurricane' ? 54 : 104
  return (
    <svg viewBox="0 0 240 290" aria-hidden="true">
      {kind === 'pour' && <Stream id={id!} part={part} surface={surface} />}
      {kind === 'serve' && part > 0.2 && part < 0.86 && <rect x="108" y="84" width="8" height={Math.max(20, surface - 84)} rx="4" fill={fill[0]} stroke="#14312a" strokeOpacity=".2" />}
      <g transform={`translate(${GLASS.x} ${GLASS.y}) scale(${GLASS.scale})`}>
        {deco === 'celery' && falling}
        <GlassDrawing shape={shape} look={shown} id="film" level={level} iced={look.ice === 'crushed' ? between(iced, 0.35, 0.95) : iced} />
        {shown.ice === 'crushed' && <Below iced={between(iced, 0, 0.7)} />}
        {deco !== 'celery' && falling}
        {kind === 'stir' && <path d={`M${50 + wave * 13} -34 L${50 - wave * 9} ${reach}`} stroke="#8d9896" strokeWidth="5" strokeLinecap="round" />}
        {kind === 'muddle' && <path d={`M50 ${-40 + wave * 10} V${76 + wave * 10}`} stroke="#a9713f" strokeWidth="15" strokeLinecap="round" />}
      </g>
      {kind === 'pour' && <Pourer id={id!} part={part} />}
      {kind === 'serve' && (
        <g transform={`translate(${mix(20, 120, tip)} ${mix(-20, 64, tip)}) rotate(${mix(20, 112, tip)}) scale(.72)`} opacity={between(part, 0, 0.1) * (1 - between(part, 0.92, 1))}>
          {recipe.method === 'Blender' ? <Jug colour={mixOf(scenes.slice(0, index))} /> : <Shaker cap={false} />}
        </g>
      )}
    </svg>
  )
}
