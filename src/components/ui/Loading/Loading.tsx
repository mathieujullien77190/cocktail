import { useId } from 'react'
import type { LoadingProps } from './types'

const LEAF = 'M0 0 Q-7 -8 0 -19 Q7 -8 0 0 Z'
const LEAVES = [['one', -50], ['two', 50], ['three', 0]]

/** Attente : un shaker secoue et remplit un verre, deux glaçons tombent, puis des feuilles de menthe, comme de la neige. Les mouvements sont dans la feuille de style. */
export const Loading = ({ text }: LoadingProps) => {
  // Deux attentes peuvent se recouvrir : avec les mêmes noms, retirer l'une viderait le verre de l'autre.
  const id = useId()
  return (
    <div className="loading" role="status">
      <svg viewBox="0 0 130 166" aria-hidden="true">
        <linearGradient id={`mix-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffc83c" /><stop offset=".55" stopColor="#f98f24" /><stop offset="1" stopColor="#d4263c" />
        </linearGradient>
        <path d="M63.5 106 L67 158 Q67 160 69 160 H101 Q103 160 103 158 L106.5 106 Z" fill={`url(#mix-${id}) #f98f24`} />
        {/* Le liquide ne bouge pas : ce cache, de la couleur de la page, se retire. Ni découpe ni déplacement : le liquide disparaissait en fin de tour chez l’utilisateur. */}
        <rect className="empty" x="60" y="104" width="50" height="57" />
        <rect className="stream" x="82" y="62" width="5" height="97" rx="2.5" fill="#f98f24" />
        <g className="drop"><rect className="cube" x="69" y="108" width="14" height="14" rx="2.5" transform="rotate(-12 76 115)" /></g>
        <g className="drop late"><rect className="cube" x="87" y="110" width="14" height="14" rx="2.5" transform="rotate(14 94 117)" /></g>
        <path className="outline" d="M62 94 L66 159 Q66 162 69 162 H101 Q104 162 104 159 L108 94" />
        <g transform="translate(58 50)">
          <g className="shaker">
            <path className="steel" d="M-17 -8 L-12 38 Q-12 42 -8 42 H8 Q12 42 12 38 L17 -8 Z" />
            <path className="steel" d="M-18 -8 Q-17 -26 -8 -28 H8 Q17 -26 18 -8 Z" />
            <path d="M-9 0 L-6 32" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
            <path className="steel cap" d="M-7 -28 V-37 Q-7 -41 -3 -41 H3 Q7 -41 7 -37 V-28 Z" />
          </g>
        </g>
        <g transform="translate(80 106)">
          {LEAVES.map(([name, turn]) => <g key={name} className={`leaf ${name}`}><path d={LEAF} transform={`rotate(${turn})`} fill="#3f9b45" stroke="#1f6b2b" strokeWidth="1.2" /></g>)}
        </g>
      </svg>
      <p>{text}</p>
    </div>
  )
}
