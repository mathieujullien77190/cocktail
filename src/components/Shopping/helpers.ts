import type { Buy, Counts } from '@/types'

/** Pris, si on en a coché assez : ajouter des verres peut décocher une ligne. */
export const isTaken = ({ ingredient, packs }: Buy, done: Counts): boolean => (done[ingredient.id] ?? 0) >= Math.max(1, packs)

export const without = (counts: Counts, id: string): Counts => Object.fromEntries(Object.entries(counts).filter(([key]) => key !== id))
