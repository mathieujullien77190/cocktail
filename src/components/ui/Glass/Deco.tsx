import type { DecoProps } from './types'

const LEAVES = [[-9, -4, -50], [9, -4, 50], [-5, -12, -20], [6, -13, 24], [0, -7, 0]]
const DOTS = [[-20, 3], [-13, 5], [-7, 2], [-1, 5], [5, 3], [11, 5], [17, 2], [22, 4]]

/** Rondelles posées sur le bord du verre. */
const RIM_FRUITS = [{ name: 'orange', skin: '#f07f13', flesh: '#ffb84d' }, { name: 'lemonSlice', skin: '#f2c81d', flesh: '#fdf0a0' }, { name: 'limeSlice', skin: '#6fa52c', flesh: '#d5e88a' }] as const

const Slice = ({ x, y, r, skin, flesh }: { x: number; y: number; r: number; skin: string; flesh: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={skin} />
    <circle r={r * 0.82} fill={flesh} />
    {[0, 60, 120].map((turn) => <path key={turn} d={`M${-r * 0.8} 0 H${r * 0.8}`} stroke="#fff" strokeWidth="1.2" transform={`rotate(${turn})`} />)}
  </g>
)

/** Déco de la recette : `behind` dessine ce qui passe derrière la boisson. */
export const Deco = ({ names, behind, top, rim, edge }: DecoProps) => {
  const has = (name: DecoProps['names'][number]) => names.includes(name)
  if (behind) return has('celery') ? <path d="M58 60 L62 -10 M62 -4 L54 -14 M62 -4 L70 -15" stroke="#8cc63f" strokeWidth="7" strokeLinecap="round" fill="none" /> : null
  return (
    <>
      {has('lime') && <><Slice x={40} y={92} r={11} skin="#6fa52c" flesh="#d5e88a" /><Slice x={62} y={80} r={10} skin="#6fa52c" flesh="#d5e88a" /></>}
      {RIM_FRUITS.map(({ name, skin, flesh }) => has(name) && <Slice key={name} x={rim} y={edge} r={14} skin={skin} flesh={flesh} />)}
      {has('mint') && <g transform={`translate(38 ${top})`}>{LEAVES.map(([x, y, turn]) => <ellipse key={turn} cx={x} cy={y} rx="5" ry="9" transform={`rotate(${turn} ${x} ${y})`} fill="#3f9a45" stroke="#26702f" strokeWidth="1" />)}</g>}
      {has('raspberry') && [58, 69].map((x) => (
        <g key={x} transform={`translate(${x} ${top - 3})`} fill="#d3213f" stroke="#a01230" strokeWidth=".7">
          {[[-3, 3], [3, 3], [0, 6], [-3.5, -1.5], [3.5, -1.5], [0, 1], [0, -4]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r="3" />)}
        </g>
      ))}
      {(has('nutmeg') || has('salt')) && DOTS.map(([x, y]) => <circle key={x} cx={50 + x} cy={top + y} r="1.4" fill={has('nutmeg') ? '#8a4b1f' : '#5d6b2f'} />)}
    </>
  )
}
