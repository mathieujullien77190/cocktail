import type { Buy, Counts } from '@/types'

export type ShoppingProps = { list: Buy[]; /** Paquets déjà pris, par ingrédient. */ done: Counts; onDone: (next: Counts) => void }
export type RowProps = { buy: Buy; taken: boolean; onToggle: () => void }
