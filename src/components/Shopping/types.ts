import type { Buy } from '@/types'

export type ShoppingProps = { list: Buy[]; done: string[]; onDone: (id: string) => void }
