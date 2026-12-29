import type { Order } from '@/types'

export type StatsProps = { orders: Order[] }

export type TilesProps = { facts: Fact[] }

export type Fact = { value: string; label: string; joke?: string }
