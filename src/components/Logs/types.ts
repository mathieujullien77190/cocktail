import type { Order, Visit } from '@/types'

export type TimelineProps = { visits: Visit[]; orders: Order[] }

export type VisitLineProps = { visit: Visit; /** Rang de ce téléphone pour ce pseudo : 1, sauf partage. */ rank: number }

export type OrderLineProps = { order: Order }

export type LockProps = { uid: string }
