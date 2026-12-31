import type { Look, Shape } from '@/types'

export type GlassProps = { shape: Shape; look: Look; id: string }
export type GlassDrawingProps = GlassProps & { level?: number; iced?: number }
export type DecoProps = { names: Look['deco']; behind?: boolean; /** Hauteur de la boisson. */ top: number; /** Bord droit du verre. */ rim: number; /** Hauteur du bord. */ edge: number }
