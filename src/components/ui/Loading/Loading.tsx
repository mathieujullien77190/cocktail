import { Drawing } from './Drawing'
import type { LoadingProps } from './types'

/** Attente : un shaker secoue et remplit un verre, deux glaçons tombent, puis des feuilles de menthe, comme de la neige. Les mouvements sont dans la feuille de style. */
export const Loading = ({ text }: LoadingProps) => (
  <div className="loading" role="status">
    <Drawing />
    <p>{text}</p>
  </div>
)
