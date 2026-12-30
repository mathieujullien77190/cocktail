import type { Cube, Room } from './types'

/** Pente du tas, en glaçons de moins par colonne en s'éloignant du milieu. */
const SLOPE = 0.7

/** Toujours le même hasard pour un même glaçon : le tas ne bouge pas quand il grandit. */
const chance = (n: number): number => { const x = Math.sin(n * 12.9898) * 43_758.5453; return x - Math.floor(x) }

/** Côté d'un glaçon pour que `count` d'entre eux montent jusqu'en haut, pointe du tas comprise. */
const sizeFor = (count: number, { width, height }: Room): number => {
  const rows = count / width
  return (Math.sqrt(1 + 4 * rows * Math.max(width / 2, height - (SLOPE * width) / 4)) - 1) / (2 * rows)
}

/** Des glaçons de taille fixe, chacun posé là où le tas est le plus bas. Ils ne rapetissent qu'au-delà de `full`, pour ne pas dépasser. */
export const pileOf = (count: number, full: number, room: Room): { size: number; height: number; cubes: Cube[] } => {
  const size = sizeFor(Math.max(count, full), room)
  const columns = Math.ceil(room.width / size)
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
