import type { LoadingProps } from './types'

const LEAF = 'M0 0 Q-7 -8 0 -19 Q7 -8 0 0 Z'
const ARMS = ['M0 0 Q-9 -20 0 -50', 'M0 0 Q9 -20 0 -50']

/** Attente : un shaker secoue et remplit un verre, deux glaçons tombent, une pince pose la menthe. Les mouvements sont dans la feuille de style. */
export const Loading = ({ text }: LoadingProps) => (
  <div className="loading" role="status">
    <svg viewBox="0 0 130 166" aria-hidden="true">
      <linearGradient id="loading-mix" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffc83c" /><stop offset=".55" stopColor="#f98f24" /><stop offset="1" stopColor="#d4263c" />
      </linearGradient>
      <clipPath id="loading-in"><path d="M63 98 L67 158 Q67 160 69 160 H101 Q103 160 103 158 L107 98 Z" /></clipPath>
      <rect className="stream" x="82" y="62" width="5" height="97" rx="2.5" fill="#f98f24" />
      <g clipPath="url(#loading-in)">
        <g className="poured">
          <rect x="60" y="106" width="50" height="56" fill="url(#loading-mix)" />
        </g>
      </g>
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
      <g transform="translate(80 106) rotate(38)">
        <g className="mint">
          {[-88, 12, -38].map((turn) => <path key={turn} d={LEAF} transform={`rotate(${turn})`} fill="#3f9b45" stroke="#1f6b2b" strokeWidth="1.2" />)}
        </g>
        <g className="tweezers">
          {ARMS.map((d, i) => (
            <g key={d} className={i ? 'arm right' : 'arm'}>
              <path d={d} fill="none" stroke="#14312a" strokeWidth="6" strokeLinecap="round" />
              <path d={d} fill="none" stroke="#c9d2d0" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          ))}
        </g>
      </g>
    </svg>
    <p>{text}</p>
  </div>
)
