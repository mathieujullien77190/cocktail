import { BAR, FUN, INGREDIENTS, RECIPES } from '../constants/index.ts'
import type { Counts, Order, Rating, Recipe } from '../types/index.ts'
import { alcoholOf, costOf, needOf, totalIce } from './calc.ts'

const QUARTER = 15 * 60_000

export const recipeOf = (id: string): Recipe | undefined => RECIPES.find((r) => r.id === id)

export type Award = { title: string; name: string; why: string }

export type Stats = {
  glasses: number
  soft: number
  guests: number
  /** Du plus servi au moins servi. */
  ranking: { recipe: Recipe; count: number }[]
  /** Grammes d'alcool pur. */
  alcohol: number
  cost: number
  bar: number
  /** Bouteilles vidées, en parts de bouteille. */
  bottles: { name: string; count: number }[]
  litres: number
  cubes: number
  lemons: number
  limes: number
  shakes: number
  /** En millisecondes. */
  wait?: { average: number; best: number }
  /** Début du quart d'heure le plus chargé. */
  rush?: { at: number; count: number }
  awards: Award[]
}

export const tally = (keys: string[]): Counts => keys.reduce<Counts>((all, k) => ({ ...all, [k]: (all[k] ?? 0) + 1 }), {})
const topOf = (counts: Counts): [string, number] | undefined => Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
const waitOf = (o: Order): number => Math.max(0, (o.servedAt ?? o.at) - o.at)

/** Verres avec alcool déjà pris ou demandés avant cette commande, elle comprise : pour l'hôte qui sert. */
export const strongRank = (order: Order, orders: Order[]): number => {
  const strong = (o: Order) => alcoholOf(recipeOf(o.cocktail) ?? RECIPES[0]) > 0
  return strong(order) ? orders.filter((o) => o.name === order.name && o.at <= order.at && o.status !== 'cancelled' && strong(o)).length : 0
}

/** Jamais de prix pour qui boit le plus d'alcool : ça pousserait à boire. */
const awardsOf = (served: Order[]): Award[] => {
  const awards: Award[] = []
  const first = served.toSorted((a, b) => a.at - b.at)[0]
  if (first) awards.push({ title: 'Premier au bar', name: first.name, why: recipeOf(first.cocktail)?.name ?? '' })
  const soft = topOf(tally(served.filter((o) => alcoholOf(recipeOf(o.cocktail)!) === 0).map((o) => o.name)))
  if (soft) awards.push({ title: 'Roi ou reine du sans-alcool', name: soft[0], why: `${soft[1]} verre${soft[1] > 1 ? 's' : ''}, zéro mal de tête` })
  const patient = served.filter((o) => o.servedAt).toSorted((a, b) => waitOf(b) - waitOf(a))[0]
  if (patient && waitOf(patient) >= 60_000) awards.push({ title: 'Patience en or', name: patient.name, why: `${Math.round(waitOf(patient) / 60_000)} min d’attente` })
  return awards
}

/** Classement au nombre de verres servis, avec ou sans alcool ; à égalité, même rang. */
export const leaderboard = (orders: Order[]): { name: string; count: number; rank: number }[] => {
  const counts = Object.entries(tally(orders.filter((o) => o.status === 'served').map((o) => o.name)))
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
    soft: sum((r) => (isSoft(r) ? 1 : 0)),
    guests: new Set(served.map((o) => o.name)).size,
    ranking,
    alcohol: sum(alcoholOf),
    cost: sum((r) => costOf(r).price),
    bar: sum((r) => (isSoft(r) ? BAR.soft : BAR.strong)),
    bottles: INGREDIENTS.flatMap((i) => (i.proof && i.pack && needOf(i.id, counts) > 0 ? [{ name: i.name, count: needOf(i.id, counts) / i.pack.size }] : [])).sort((a, b) => b.count - a.count),
    litres: INGREDIENTS.reduce((total, i) => total + (i.unit === 'cl' ? needOf(i.id, counts) : 0), 0) / 100,
    cubes: totalIce(counts),
    lemons: Math.ceil(needOf('lemon', counts) / FUN.lemonCl),
    limes: Math.ceil(needOf('lime', counts) / FUN.limeCl),
    shakes: sum((r) => (r.ice.shaker > 0 ? 1 : 0)),
    wait: waits.length ? { average: waits.reduce((a, b) => a + b, 0) / waits.length, best: Math.min(...waits) } : undefined,
    rush: rush && { at: Number(rush[0]), count: rush[1] },
    awards: awardsOf(served),
  }
}
