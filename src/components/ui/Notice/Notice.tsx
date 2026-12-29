import type { NoticeProps } from './types'

/** Page entière, quand il n'y a rien d'autre à montrer. */
export const Notice = ({ title, children }: NoticeProps) => (
  <main className="notice">
    <h1>{title}</h1>
    <div>{children}</div>
    <p><a href="./">Voir les recettes</a></p>
  </main>
)
