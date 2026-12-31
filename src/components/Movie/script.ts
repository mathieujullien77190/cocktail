import { ingredientOf } from '@/helpers/calc'
import { quantity } from '@/helpers/format'
import type { Line, Look, Recipe } from '@/types'
import type { Scene } from './types'

/** Recettes qui ont leur film : un essai avec une seule. Les scènes supposent un shaker, un verre droit et de la glace pilée. */
const FILMED = ['painkiller']
export const isFilmed = (id: string): boolean => FILMED.includes(id)

/** Couleur de ce qui coule. */
export const LIQUIDS: Record<string, string> = { rum: '#b8702c', pineappleJuice: '#f7cf46', orange: '#f58a1f', coconut: '#fbf6ec', cane: '#ecd9a8' }

const DECO: Record<string, Look['deco'][number]> = { nutmeg: 'nutmeg', orangeSlice: 'orange', mint: 'mint' }

const textOf = ({ id, amount, text }: Line): string => {
  const { name, unit } = ingredientOf(id)
  return `${text ?? quantity(amount, unit)} · ${name}`
}

/** Le film d'une recette, scène par scène : les quantités viennent de la recette, jamais recopiées ici. */
export const scenesOf = ({ name, lines, ice }: Recipe): Scene[] => [
  { kind: 'can', text: 'Secoue bien la crème de coco avant de l’ouvrir', seconds: 2.6 },
  ...lines.filter((l) => !l.garnish).map((l): Scene => ({ kind: 'pour', id: l.id, amount: l.amount, text: textOf(l), seconds: 2.6 })),
  { kind: 'ice', text: `${ice.shaker} glaçons dans le shaker`, seconds: 2.2 },
  { kind: 'shake', text: 'Ferme, puis shake fort', seconds: 4 },
  { kind: 'glass', text: 'Remplis le verre de glace pilée', seconds: 2.6 },
  { kind: 'serve', text: 'Verse sur la glace', seconds: 3.4 },
  ...lines.filter((l) => l.garnish).map((l): Scene => ({ kind: 'garnish', deco: DECO[l.id], text: textOf(l), seconds: 1.8 })),
  { kind: 'done', text: `${name} : c’est prêt !`, seconds: 4 },
]

export const lengthOf = (scenes: Scene[]): number => scenes.reduce((sum, s) => sum + s.seconds, 0)

/** La scène en cours à un moment du film, en secondes ; à la fin, il recommence. */
export const sceneAt = (scenes: Scene[], time: number): { index: number; part: number } => {
  let left = time % lengthOf(scenes)
  const index = scenes.findIndex((s) => {
    if (left < s.seconds) return true
    left -= s.seconds
    return false
  })
  return { index, part: left / scenes[index].seconds }
}

/** Avancement de 0 à 1 entre deux moments d'une scène, sans à-coup. */
export const between = (part: number, from: number, to: number): number => {
  const x = Math.min(1, Math.max(0, (part - from) / (to - from)))
  return x * x * (3 - 2 * x)
}
