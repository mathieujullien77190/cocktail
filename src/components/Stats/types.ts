import type { Order, Rating } from '@/types'

export type PersonalProps = { orders: Order[] }

export type StatsProps = { orders: Order[]; ratings: Rating[] }

export type AchievementsProps = StatsProps & { paid: boolean }

export type PartyStatsProps = { shown: boolean; ratings: Rating[]; onError: (text: string) => void }

export type TilesProps = { facts: Fact[] }

export type Fact = { value: string; label: string; joke?: string }
