import { ANONYMOUS, BAR, INGREDIENTS, MILK, RECIPES } from '../constants/index.ts'
import type { Counts, Order, Rating, Recipe } from '../types/index.ts'
import { alcoholOf, costOf, needOf, totalIce } from './calc.ts'

const QUARTER = 15 * 60_000

export const recipeOf = (id: string): Recipe | undefined => [...RECIPES, MILK].find((r) => r.id === id)

export type Stats = {
  glasses: number
  guests: number
  /** Du plus servi au moins servi. */
  ranking: { recipe: Recipe; count: number }[]
  cost: number
  bar: number
  litres: number
  cubes: number
  /** Jus de citron, jaune et vert, en cl. */
  lemonCl: number
  shakes: number
  /** En millisecondes. */
  wait?: { average: number; best: number }
  /** Début du quart d'heure le plus chargé. */
  rush?: { at: number; count: number }
}

export const tally = (keys: string[]): Counts => keys.reduce<Counts>((all, k) => ({ ...all, [k]: (all[k] ?? 0) + 1 }), {})
const topOf = (counts: Counts): [string, number] | undefined => Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
const waitOf = (o: Order): number => Math.max(0, o.servedAt! - o.at)

/** Verres avec alcool déjà pris ou demandés avant cette commande, elle comprise : pour l'hôte qui sert. */
export const strongRank = (order: Order, orders: Order[]): number => {
  const strong = (o: Order) => alcoholOf(recipeOf(o.cocktail) ?? RECIPES[0]) > 0
  return strong(order) && order.name !== ANONYMOUS ? orders.filter((o) => o.name === order.name && o.at <= order.at && o.status !== 'cancelled' && strong(o)).length : 0
}

/** Classement au nombre de verres servis, avec ou sans alcool ; à égalité, même rang. */
export const leaderboard = (orders: Order[]): { name: string; count: number; rank: number }[] => {
  const counts = Object.entries(tally(orders.filter((o) => o.status === 'served' && o.name !== ANONYMOUS).map((o) => o.name)))
  return counts
    .map(([name, count]) => ({ name, count, rank: 1 + counts.filter(([, other]) => other > count).length }))
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, 'fr'))
}

export type Score = { average: number; count: number }

/** Note moyenne par cocktail. */
export const scoresOf = (ratings: Rating[]): Record<string, Score> =>
  Object.fromEntries(Object.entries(tally(ratings.map((r) => r.cocktail))).map(([id, count]) => [id, { count, average: ratings.reduce((sum, r) => sum + (r.cocktail === id ? r.stars : 0), 0) / count }]))

/** Bilan des verres servis. */
export const statsOf = (orders: Order[]): Stats => {
  const served = orders.filter((o) => o.status === 'served' && recipeOf(o.cocktail))
  const counts = tally(served.map((o) => o.cocktail))
  const ranking = RECIPES.flatMap((recipe) => (counts[recipe.id] ? [{ recipe, count: counts[recipe.id] }] : [])).sort((a, b) => b.count - a.count)
  const sum = (of: (r: Recipe) => number) => ranking.reduce((total, { recipe, count }) => total + of(recipe) * count, 0)
  const isSoft = (r: Recipe) => alcoholOf(r) === 0
  const waits = served.filter((o) => o.servedAt).map(waitOf)
  const rush = topOf(tally(served.map((o) => String(Math.floor(o.at / QUARTER) * QUARTER))))
  return {
    glasses: served.length,
    guests: new Set(served.map((o) => o.name).filter((n) => n !== ANONYMOUS)).size,
    ranking,
    cost: sum((r) => costOf(r).price),
    bar: sum((r) => (isSoft(r) ? BAR.soft : BAR.strong)),
    litres: INGREDIENTS.reduce((total, i) => total + (i.unit === 'cl' ? needOf(i.id, counts) : 0), 0) / 100,
    cubes: totalIce(counts),
    lemonCl: needOf('lemon', counts) + needOf('lime', counts),
    shakes: sum((r) => (r.ice.shaker > 0 ? 1 : 0)),
    wait: waits.length ? { average: waits.reduce((a, b) => a + b, 0) / waits.length, best: Math.min(...waits) } : undefined,
    rush: rush && { at: Number(rush[0]), count: rush[1] },
  }
}
