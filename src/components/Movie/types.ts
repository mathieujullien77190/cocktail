import type { Look, Recipe } from '@/types'

/** Une scène du film : `amount` en cl, pour une bouteille qu'on verse ; `deco`, pour ce qui tombe sur le verre. */
export type Scene = { kind: 'can' | 'pour' | 'ice' | 'shake' | 'glass' | 'serve' | 'garnish' | 'done'; text: string; seconds: number; id?: string; amount?: number; deco?: Look['deco'][number] }
export type MovieProps = { recipe: Recipe; onClose: () => void }
export type StageProps = { recipe: Recipe; scenes: Scene[]; index: number; /** Avancement de la scène, de 0 à 1. */ part: number }
export type PourerProps = { id: string; colour: string; part: number; /** Surface du liquide, où finit le filet. */ surface: number }
