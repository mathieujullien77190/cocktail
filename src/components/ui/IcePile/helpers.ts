import type { Cube, Room } from './types'

/** Pente de la pyramide du haut, en glaçons de moins par colonne en s'éloignant du milieu. */
const SLOPE = 2

/** Toujours le même hasard pour un même glaçon : le tas ne bouge pas quand il grandit. */
const chance = (n: number): number => { const x = Math.sin(n * 12.9898) * 43_758.5453; return x - Math.floor(x) }

/** Nombre impair, pour une pointe d'un seul glaçon : ceux des bords peuvent être coupés, ou laisser un petit vide. */
const columnsOf = (size: number, width: number): number => 2 * Math.ceil(((0.94 * width) / size - 1) / 2) + 1

/** Le plus grand côté pour que `count` glaçons tiennent, pointe comprise. */
const sizeFor = (count: number, { width, height }: Room): number => {
  let size = width / 3
  const tip = (columns: number) => (count / columns + (SLOPE * columns) / 4 + 2) * size
  while (size > 1 && tip(columnsOf(size, width)) > height) size *= 0.99
  return size
}

/** Des glaçons de taille fixe, chacun posé là où le tas est le plus bas. Ils ne rapetissent qu'au-delà de `full`, pour ne pas dépasser. */
export const pileOf = (count: number, full: number, room: Room): { size: number; height: number; cubes: Cube[] } => {
  const size = sizeFor(Math.max(count, full), room)
  const columns = columnsOf(size, room.width)
  const left = (room.width - columns * size) / 2
  const heights = Array.from({ length: columns }, () => 0)
  const level = (c: number) => heights[c] + SLOPE * Math.abs(c - (columns - 1) / 2)
  const cubes = Array.from({ length: count }, (_, i) => {
    const c = heights.reduce((best, _, k) => (level(k) < level(best) ? k : best), 0)
    heights[c] += 1
    return { x: left + c * size + (chance(i + 1) - 0.5) * size * 0.3, y: heights[c] * size, turn: (chance(i + 501) - 0.5) * 36 }
  })
  return { size, height: (Math.max(...heights) + 0.5) * size, cubes }
}
