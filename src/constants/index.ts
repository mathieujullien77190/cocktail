import type { Counts, Status } from '../types/index.ts'
import { RECIPES } from './recipes.ts'

export * from './ingredients.ts'
export * from './recipes.ts'

export const STORAGE = { glasses: 'cocktail.glasses.2', done: 'cocktail.done' }

export const MAX_GLASSES = 50

/** Choix rapides, pareils pour toutes les recettes : de 0 à 12 verres. */
export const EACH = Array.from({ length: 13 }, (_, n) => n)

/** Verres de chaque au départ. */
export const START_EACH = 8
export const START_GLASSES: Counts = Object.fromEntries(RECIPES.map((r) => [r.id, START_EACH]))

/** Bouteilles déjà à la maison : ce qu'il reste est estimé sur photo. */
export const AT_HOME: Counts = { gin: 30 }

export const STATUS: Record<Status, string> = { found: 'Trouvé', season: 'Hors saison', swap: 'Remplacé', elsewhere: 'Ailleurs', missing: 'Pas trouvé' }

export const searchUrl = (words: string): string => `https://www.carrefour.fr/s?q=${encodeURIComponent(words)}`

/** Couleur des liquides dans les verres dessinés. */
export const COLOURS: Record<string, string> = {
  vodka: '#e3ecef', gin: '#bfe3ea', rum: '#b8702c', cacao: '#f1e6d6', cordial: '#d9365f', caramel: '#8a4513',
  pineappleJuice: '#f7cf46', banana: '#f4e08a', apricot: '#f29a38', mango: '#f7b21b', nectarine: '#f0793f', tomato: '#c8321f', lemon: '#f3e55b', lime: '#b9d65a', worcester: '#4a2511', champagne: '#f3e3a3', cognac: '#a85a1e', grenadine: '#c81e3a', orange: '#f58a1f',
}
