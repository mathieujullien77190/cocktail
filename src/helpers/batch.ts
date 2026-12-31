import type { Line, Recipe } from '../types/index.ts'
import { ingredientOf } from './calc.ts'
import { quantity } from './format.ts'

/** Combien de verres à la fois, au shaker ou au blender. Au verre, on les fait un par un. */
export const BATCHES = [1, 2, 3, 4]
export const isBatched = ({ method }: Recipe): boolean => method === 'Shaker' || method === 'Blender'

/** Les mesures du livre, fois `times` : « ½ gousse » donne « 1 ½ gousse », « 1 trait » donne « 3 traits ». */
const timesText = (text: string, times: number): string =>
  text.replace(/(\d+|½) (\p{L}+)/gu, (_, count: string, word: string) => {
    const n = (count === '½' ? 0.5 : Number(count)) * times
    return `${n % 1 ? `${Math.floor(n)} ½` : n} ${n < 2 || word === 'cl' || word.endsWith('s') ? word : `${word}s`}`
  })

/** Une ligne de la recette pour `times` verres. `apart` : versé dans chaque verre, donc dit par verre. */
export const lineText = ({ id, amount, text }: Line, times: number, apart: boolean): string => {
  const { unit } = ingredientOf(id)
  if (times === 1) return text ?? quantity(amount, unit)
  if (apart) return `${text ?? quantity(amount, unit)} par verre`
  return text ? timesText(text, times) : quantity(amount * times, unit)
}
