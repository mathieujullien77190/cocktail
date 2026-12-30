import type { Cube } from './types'

const WIDTH = 100
/** Surface à ne pas dépasser : au-delà, les glaçons rapetissent pour tenir derrière la page. */
const AREA = 11_000
const BIGGEST = 7.5
/** Pente du tas, en glaçons de moins par colonne en s'éloignant du milieu. */
const SLOPE = 0.7

/** Toujours le même hasard pour un même glaçon : le tas ne bouge pas quand il grandit. */
const chance = (n: number): number => { const x = Math.sin(n * 12.9898) * 43_758.5453; return x - Math.floor(x) }

/** Autant de glaçons que demandé, chacun posé là où le tas est le plus bas. */
export const pileOf = (count: number): { size: number; height: number; cubes: Cube[] } => {
  const columns = Math.ceil(WIDTH / Math.min(BIGGEST, Math.sqrt(AREA / Math.max(1, count))))
  const size = WIDTH / columns
  const heights = Array.from({ length: columns }, () => 0)
  const level = (c: number) => heights[c] + SLOPE * Math.abs(c - (columns - 1) / 2)
  const cubes = Array.from({ length: count }, (_, i) => {
    const c = heights.reduce((best, _, k) => (level(k) < level(best) ? k : best), 0)
    heights[c] += 1
    return { x: c * size + (chance(i + 1) - 0.5) * size * 0.3, y: heights[c] * size, turn: (chance(i + 501) - 0.5) * 36 }
  })
  return { size, height: (Math.max(...heights) + 1) * size, cubes }
}
