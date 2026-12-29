import type { Counts } from '@/types'

export type StockProps = { stock: Counts; onStock: (id: string, next: number) => void }
