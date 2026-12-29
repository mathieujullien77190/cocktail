import { MAX_STARS } from '../constants/party.ts'
import type { Order, Rating } from '../types/index.ts'
import { alcoholOf } from './calc.ts'
import { recipeOf } from './stats.ts'

export type Achievement = { id: string; icon: string; title: string; why: string; done: boolean }

const ENOUGH = 3
const LONG_WAIT = 10 * 60_000
/** Heures de la nuit : de minuit à 6 h. */
const MORNING = 6

/** Hauts faits d'un invité ; `paid` : il a cliqué sur « Payer », pour rire. Jamais un qui pousse à boire de l'alcool. */
export const achievementsOf = (orders: Order[], ratings: Rating[], paid = false): Achievement[] => {
  const served = orders.filter((o) => o.status === 'served' && recipeOf(o.cocktail))
  const soft = served.filter((o) => alcoholOf(recipeOf(o.cocktail)!) === 0)
  const rated = new Set(ratings.map((r) => r.cocktail))
  return [
    { id: 'perfect', icon: '🌟', title: 'Tout est parfait', why: `${MAX_STARS} étoiles partout`, done: ratings.length >= ENOUGH && ratings.every((r) => r.stars === MAX_STARS) },
    { id: 'harsh', icon: '🧐', title: 'Palais difficile', why: 'Une seule étoile à un cocktail', done: ratings.some((r) => r.stars === 1) },
    { id: 'critic', icon: '📝', title: 'Critique officiel', why: 'Tout ce qui est goûté est noté', done: ratings.length >= ENOUGH && served.every((o) => rated.has(o.cocktail)) },
    { id: 'colours', icon: '🌈', title: 'Arc-en-ciel', why: `${ENOUGH} cocktails sans alcool différents`, done: new Set(soft.map((o) => o.cocktail)).size >= ENOUGH },
    { id: 'driver', icon: '🚗', title: 'Capitaine de soirée', why: 'Deux verres au moins, tous sans alcool', done: served.length >= 2 && soft.length === served.length },
    { id: 'patient', icon: '🐢', title: 'Zen', why: 'Plus de 10 minutes d’attente', done: served.some((o) => o.servedAt !== undefined && o.servedAt - o.at >= LONG_WAIT) },
    { id: 'night', icon: '🦉', title: 'Oiseau de nuit', why: 'Un verre sans alcool après minuit', done: soft.some((o) => new Date(o.at).getHours() < MORNING) },
    { id: 'pigeon', icon: '💸', title: 'Pigeon de luxe', why: 'Prêt à payer 100 € pour passer devant. Rien n’est débité.', done: paid },
  ]
}
