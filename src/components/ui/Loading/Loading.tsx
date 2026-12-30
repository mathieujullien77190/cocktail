import type { LoadingProps } from './types'

/** Attente : un shaker secoue, se penche et remplit un verre. Les mouvements sont dans la feuille de style. */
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
          <rect className="cube" x="70" y="104" width="13" height="13" rx="2.5" transform="rotate(-12 76 110)" />
          <rect className="cube" x="87" y="109" width="13" height="13" rx="2.5" transform="rotate(14 93 115)" />
        </g>
      </g>
      <path className="outline" d="M62 94 L66 159 Q66 162 69 162 H101 Q104 162 104 159 L108 94" />
      <g transform="translate(58 50)">
        <g className="shaker">
          <path className="steel" d="M-17 -8 L-12 38 Q-12 42 -8 42 H8 Q12 42 12 38 L17 -8 Z" />
          <path className="steel" d="M-18 -8 Q-17 -26 -8 -28 H8 Q17 -26 18 -8 Z" />
          <path d="M-9 0 L-6 32" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
          <path className="steel cap" d="M-7 -28 V-37 Q-7 -41 -3 -41 H3 Q7 -41 7 -37 V-28 Z" />
        </g>
      </g>
    </svg>
    <p>{text}</p>
  </div>
)
