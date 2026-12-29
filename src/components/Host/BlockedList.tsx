import { reasonOf, unblock } from '@/helpers/orders'
import type { BlockedListProps } from './types'

export const BlockedList = ({ list, onError }: BlockedListProps) =>
  list.length === 0 ? null : (
    <details>
      <summary>Bloqués ({list.length})</summary>
      <ul className="queue">
        {list.map(({ uid, name }) => (
          <li key={uid}><b>{name}</b><button type="button" className="action" onClick={() => unblock(uid).catch((e) => onError(reasonOf(e)))}>Débloquer</button></li>
        ))}
      </ul>
    </details>
  )
