import type { Order, Visit } from '@/types'

export type TimelineProps = { visits: Visit[]; orders: Order[]; /** Réseau du bar, s'il est connu. */ bar?: string }

export type VisitLineProps = { visit: Visit; /** Rang de ce téléphone pour ce pseudo : 1, sauf partage. */ rank: number; bar?: string }

export type OrderLineProps = { order: Order }

export type LockProps = { uid: string }
