import type { Counts } from '../types/index.ts'
import { RECIPES } from './recipes.ts'

export * from './ingredients.ts'
export * from './recipes.ts'
export * from './party.ts'

export const STORAGE = { guest: 'cocktail.guest.1', bar: 'cocktail.bar.1', visits: 'cocktail.visits.1' }

/** Verres au départ, sauf si la recette dit autre chose (`start`). */
export const START_EACH = 8
export const START_GLASSES: Counts = Object.fromEntries(RECIPES.map((r) => [r.id, r.start?.glasses ?? START_EACH]))

/** Bouteilles déjà à la maison, en cl : niveaux estimés à l'œil. Son gin (35 cl) n'y est pas : il en rachète et garde le sien. Rhum ambré : 70 cl aux deux tiers, et 40 cl de Lagoa, arrondis à 88. Vodka : 70 cl presque pleine. */
export const AT_HOME: Counts = { cachaca: 25, rum: 88, vodka: 65, coconut: 50 }
