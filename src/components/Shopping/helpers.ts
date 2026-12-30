import type { Buy, Counts } from '@/types'

/** Rien à acheter : ce qu'on a suffit. */
export const isOwned = (missing: number): boolean => missing <= 1e-6

/** Pris, si on en a coché assez : ajouter des verres peut décocher une ligne. */
export const isTaken = ({ ingredient, packs }: Buy, done: Counts): boolean => (done[ingredient.id] ?? 0) >= Math.max(1, packs)

export const without = (counts: Counts, id: string): Counts => Object.fromEntries(Object.entries(counts).filter(([key]) => key !== id))
