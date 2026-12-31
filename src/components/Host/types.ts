import type { Blocked, Order, Party, Recipe } from '@/types'

export type PasswordProps = { uid: string }

export type HeaderProps = { onLogout: () => void }

export type PartyPanelProps = { party: Party | null; onError: (text: string) => void }

export type TakeProps = { party: Party | null; onSent: () => void; onError: (text: string) => void }

export type BlockedListProps = { list: Blocked[]; onError: (text: string) => void }

export type QueueProps = { orders: Order[]; onError: (text: string) => void }

export type RemainingProps = { party: Party; orders: Order[]; onError: (text: string) => void }

export type HowToProps = { recipe: Recipe; /** Unique dans la page. */ id: string }

export type RowProps = { order: Order; rank: number; now: number; onError: (text: string) => void }
