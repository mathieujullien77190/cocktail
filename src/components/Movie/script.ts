import { LOOKS } from '@/constants/looks'
import { ingredientOf } from '@/helpers/calc'
import { quantity } from '@/helpers/format'
import type { Line, Look, Recipe } from '@/types'
import type { Scene, Vessel } from './types'

/** Couleur de ce qui coule. */
export const LIQUIDS: Record<string, string> = {
  vodka: '#e3ecef', gin: '#d3ecf0', rum: '#b8702c', whiteRum: '#eef0ea', cachaca: '#e9eedd', cognac: '#a85a1e', champagne: '#f3e3a3', coconut: '#fbf6ec', cane: '#ecd9a8', cordial: '#d9365f', grenadine: '#c81e3a',
  orange: '#f58a1f', pineappleJuice: '#f7cf46', apricot: '#f29a38', mango: '#f7b21b', peach: '#f0793f', tomato: '#c8321f', lemon: '#f3e55b', lime: '#b9d65a', worcester: '#4a2511', tabasco: '#d3321c', vanilla: '#3a2416', celerySalt: '#7c8a4a', sugar: '#ffffff', egg: '#f7f0d8',
}

const DECO: Record<string, Look['deco'][number]> = { nutmeg: 'nutmeg', orangeSlice: 'orange', lemonSlice: 'lemonSlice', limeFruit: 'limeSlice', mint: 'mint', raspberry: 'raspberry', celery: 'celery' }

const textOf = ({ id, amount, text }: Line): string => {
  const { name, unit } = ingredientOf(id)
  return `${text ?? quantity(amount, unit)} · ${name}`
}

/** Verse ces ingrédients, un par un : les quantités viennent de la recette, jamais recopiées ici. `how` : une précision, à la suite. */
const pour = (recipe: Recipe, into: Vessel, ids: string[], how = ''): Scene[] =>
  ids.map((id) => {
    const line = recipe.lines.find((l) => l.id === id)!
    return { kind: 'pour', into, id, amount: ingredientOf(id).unit === 'cl' ? line.amount : 0, text: textOf(line) + how, seconds: 2.6 }
  })
const act = (kind: Scene['kind'], into: Vessel, text: string, seconds: number): Scene => ({ kind, into, text, seconds })
const tinIce = ({ ice }: Recipe): Scene => act('ice', 'tin', `${ice.shaker} glaçons dans le shaker`, 2.2)
const glassIce = ({ ice }: Recipe, text = `${ice.glass} glaçons dans le verre`): Scene => act('ice', 'glass', text, 2.4)
const shake = (text = 'Ferme, puis shake fort'): Scene => act('shake', 'tin', text, 4)
const serve = (text: string): Scene => act('serve', 'glass', text, 3.4)
const stir = act('stir', 'glass', 'Remue', 2.6)
const SLOWLY = ', doucement, en dernier : ne remue plus'

/** Avant la déco, dans l'ordre des étapes de chaque recette (`steps`). */
const FILMS: Record<string, (r: Recipe) => Scene[]> = {
  painkiller: (r) => [act('can', 'tin', 'Secoue bien la crème de coco avant de l’ouvrir', 2.6), ...pour(r, 'tin', ['rum', 'pineappleJuice', 'orange', 'coconut', 'cane']), tinIce(r), shake(), glassIce(r, 'Remplis le verre de glace pilée'), serve('Verse sur la glace')],
  summertime: (r) => [...pour(r, 'tin', ['apricot', 'peach', 'mango']), ...pour(r, 'tin', ['vanilla'], ' : gratte les grains'), act('blend', 'tin', 'Retire la gousse, puis mixe', 4), glassIce(r), serve('Verse sur la glace')],
  'virgin-sunrise': (r) => [glassIce(r), ...pour(r, 'glass', ['orange', 'lemon']), stir, ...pour(r, 'glass', ['grenadine'], SLOWLY)],
  'virgin-colada': (r) => [...pour(r, 'tin', ['pineappleJuice', 'coconut', 'cane']), tinIce(r), shake('Ferme, puis shake fort, pour la mousse'), glassIce(r, `${r.ice.glass} glaçons neufs dans le verre`), serve('Verse sur les glaçons')],
  'rose-des-vergers': (r) => [...pour(r, 'tin', ['cordial', 'peach', 'pineappleJuice', 'lemon']), tinIce(r), shake('Ferme, puis shake'), glassIce(r, `${r.ice.glass} glaçons neufs dans le verre`), serve('Verse sur les glaçons')],
  'planteur-doux': (r) => [glassIce(r), ...pour(r, 'glass', ['mango', 'orange', 'pineappleJuice', 'lime']), stir, ...pour(r, 'glass', ['grenadine'], SLOWLY)],
  'bloody-mary': (r) => [glassIce(r), ...pour(r, 'glass', ['celerySalt', 'vodka', 'tomato', 'lemon', 'worcester', 'tabasco']), stir],
  barbotage: (r) => [tinIce(r), ...pour(r, 'tin', ['cognac', 'lemon', 'grenadine', 'orange']), shake('Ferme et agite une dizaine de secondes, sans le champagne'), serve('Verse dans le verre'), ...pour(r, 'glass', ['champagne'], ', dans le verre seulement')],
  'clover-club': (r) => [tinIce(r), ...pour(r, 'tin', ['gin', 'cordial', 'lemon', 'lime', 'sugar', 'egg']), shake('Ferme et frappe fort, pour la mousse'), serve('Filtre dans le verre froid')],
  caipirinha: (r) => [
    ...r.lines.filter((l) => l.id === 'limeFruit').map((l): Scene => ({ ...act('garnish', 'glass', `${textOf(l)}, au fond du verre`, 2), id: l.id, deco: 'lime' })),
    ...pour(r, 'glass', ['sugar']), act('muddle', 'glass', 'Pile sans insister : la peau rend amer', 3.4), glassIce(r, 'Ajoute la glace, pilée si possible'), ...pour(r, 'glass', ['cachaca']), stir,
  ],
  daiquiri: (r) => [...pour(r, 'tin', ['whiteRum', 'lime', 'cane']), tinIce(r), shake(), serve('Filtre dans le verre froid')],
  planteur: (r) => [glassIce(r), ...pour(r, 'glass', ['rum', 'orange', 'pineappleJuice', 'lime', 'grenadine']), stir],
  'vodka-sunrise': (r) => [glassIce(r), ...pour(r, 'glass', ['vodka', 'orange']), stir, ...pour(r, 'glass', ['grenadine'], SLOWLY)],
  'french-75': (r) => [...pour(r, 'tin', ['gin', 'lemon', 'cane']), tinIce(r), shake('Ferme et shake, sans le champagne'), serve('Filtre dans la flûte'), ...pour(r, 'glass', ['champagne'], ', doucement, dans la flûte seulement')],
  'fish-house-punch': (r) => [...pour(r, 'tin', ['whiteRum', 'cognac', 'peach', 'orange', 'lemon', 'cane']), tinIce(r), shake('Ferme et shake, sans la grenadine'), glassIce(r, `${r.ice.glass} glaçons neufs dans le verre`), serve('Verse sur les glaçons'), ...pour(r, 'glass', ['grenadine'], ', doucement, en dernier')],
}
export const isFilmed = (id: string): boolean => id in FILMS

/** Le film d'une recette, scène par scène. */
export const scenesOf = (recipe: Recipe): Scene[] => [
  ...FILMS[recipe.id](recipe),
  ...recipe.lines.filter((l) => l.garnish).map((l): Scene => ({ ...act('garnish', 'glass', textOf(l), 1.8), id: l.id, deco: DECO[l.id] })),
  act('done', 'glass', `${recipe.name} : c’est prêt !`, 4),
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

/** Couleur à mi-chemin, `#rrggbb`. */
const blend = (a: string, b: string, x: number): string =>
  '#' + [1, 3, 5].map((i) => [a, b].map((c) => parseInt(c.slice(i, i + 2), 16))).map(([p, q]) => Math.round(p + (q - p) * x).toString(16).padStart(2, '0')).join('')

/** Ce que des liquides donnent ensemble, selon leurs quantités. */
export const mixOf = (scenes: Scene[]): string => {
  let volume = 0
  return scenes.reduce((colour, { id, amount }) => {
    if (!id || !amount) return colour
    volume += amount
    return blend(colour, LIQUIDS[id], amount / volume)
  }, '#ffffff')
}

const volumeOf = (scenes: Scene[]): number => scenes.reduce((sum, s) => sum + (s.amount ?? 0), 0)

/** Le verre à un moment : rempli de 0 à 1, ses couleurs du haut vers le bas, et `ready` une fois tout versé et remué. */
export const glassAt = (recipe: Recipe, scenes: Scene[], index: number, part: number): { level: number; fill: string[]; ready: boolean } => {
  const { fill } = LOOKS[recipe.id]
  const last = scenes.findLastIndex((s) => s.into === 'glass' && ['pour', 'serve', 'stir'].includes(s.kind))
  const after = (i: number) => {
    const served = scenes.findIndex((s) => s.kind === 'serve') <= i
    const inside = scenes.slice(0, i + 1).filter((s) => s.kind === 'pour' && (s.into === 'glass' || served))
    return { volume: volumeOf(inside), fill: i >= last ? fill : fill.map(() => mixOf(inside)) }
  }
  const [old, next] = [after(index - 1), after(index)]
  const x = between(part, 0.25, 0.82)
  return {
    level: (old.volume + (next.volume - old.volume) * x) / volumeOf(scenes),
    fill: old.volume > 0 ? next.fill.map((c, i) => blend(old.fill[i], c, x)) : next.fill,
    ready: index > last,
  }
}
