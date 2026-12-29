import type { Shape } from '@/types'

export type Layer = { colour: string; share: number }
export type GlassProps = { shape: Shape; layers: Layer[]; id: string }
