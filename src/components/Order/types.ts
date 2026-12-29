import type { Order, Recipe } from '@/types'

export type Guest = { name: string; code: string }

export type EntryProps = { guest: Guest; problem?: string; onEnter: (guest: Guest) => void }

export type MenuProps = { uid: string; guest: Guest; onLeave: (problem?: string) => void }

export type DrinkProps = { recipe: Recipe; blocked: boolean; onOrder: () => void }

export type MineProps = { orders: Order[]; onCancel: (id: string) => void }
