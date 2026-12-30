import type { Ice, Ingredient, Unit } from '../types/index.ts'

const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const money = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const SYMBOLS: Unit[] = ['cl', 'g']

export const euros = (n: number): string => money.format(n)
export const decimal = (n: number): string => number.format(n)

export const quantity = (n: number, unit: Unit): string => {
  if (unit === 'blanc') n = Math.ceil(n - 1e-6)
  return `${number.format(n)} ${unit}${!SYMBOLS.includes(unit) && n >= 2 ? 's' : ''}`
}

export const glassWord = (n: number): string => `${n} verre${n >= 2 ? 's' : ''}`

/** Où vont les glaçons d'un verre. */
export const iceText = ({ shaker, glass }: Ice): string => [shaker && `${shaker} dans le shaker`, glass && `${glass} dans le verre`].filter(Boolean).join(' + ')

export const listText = (rows: { ingredient: Ingredient; packs: number }[]): string =>
  rows
    .map(({ ingredient, packs }) => (ingredient.pack ? `- ${packs} × ${ingredient.pack.name}, ${ingredient.pack.label}` : `- ${ingredient.name}`))
    .join('\n')

/** « 43 min », puis « 4h43min » à partir d'une heure. */
export const minutesText = (n: number): string => (n < 60 ? `${n} min` : `${Math.floor(n / 60)}h${n % 60 > 0 ? `${n % 60}min` : ''}`)
