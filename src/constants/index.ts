import type { Aisle, Counts, Status } from '../types/index.ts'
import { RECIPES } from './recipes.ts'

export * from './ingredients.ts'
export * from './recipes.ts'
export * from './party.ts'

export const STORAGE = { glasses: 'cocktail.glasses.2', done: 'cocktail.done.2', view: 'cocktail.view.2', guest: 'cocktail.guest.1', bar: 'cocktail.bar.1', visits: 'cocktail.visits.1' }

/** Rayons, dans l'ordre de la liste. */
export const AISLES: Aisle[] = ['Fruits et légumes', 'Épicerie', 'Jus et sirops', 'Alcools', 'Ailleurs']

/** Les deux vues, une à la fois. */
export const VIEWS = [{ id: 'recettes', label: 'Recettes' }, { id: 'courses', label: 'Courses' }]

export const MAX_GLASSES = 50

/** Choix rapides, pareils pour toutes les recettes : de 0 à 12 verres, de 2 en 2. */
export const EACH = Array.from({ length: 7 }, (_, n) => n * 2)

/** Verres de chaque au départ. */
export const START_EACH = 8
export const START_GLASSES: Counts = Object.fromEntries(RECIPES.map((r) => [r.id, START_EACH]))

/** Bouteilles déjà à la maison, en cl : niveaux estimés à l'œil. Gin : 70 cl à moitié. Rhum ambré : 70 cl aux deux tiers, et 40 cl de Lagoa, arrondis à 88. Vodka : 70 cl presque pleine. */
export const AT_HOME: Counts = { gin: 35, cachaca: 25, rum: 88, vodka: 65 }

export const STATUS: Record<Status, string> = { found: 'Trouvé', swap: 'Remplacé', unpriced: 'Prix à voir', missing: 'Pas trouvé' }

export const searchUrl = (words: string): string => `https://www.carrefour.fr/s?q=${encodeURIComponent(words)}`

/** Couleur des liquides dans les verres dessinés. */
export const COLOURS: Record<string, string> = {
  vodka: '#e3ecef', gin: '#bfe3ea', rum: '#b8702c', whiteRum: '#eef0ea', cachaca: '#e9eedd', coconut: '#fbf6ec', cane: '#ecd9a8', cordial: '#d9365f',
  pineappleJuice: '#f7cf46', apricot: '#f29a38', mango: '#f7b21b', peach: '#f0793f', tomato: '#c8321f', lemon: '#f3e55b', lime: '#b9d65a', worcester: '#4a2511', champagne: '#f3e3a3', cognac: '#a85a1e', grenadine: '#c81e3a', orange: '#f58a1f',
}
