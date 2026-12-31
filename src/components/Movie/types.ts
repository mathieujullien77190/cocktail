import type { Look, Recipe } from '@/types'

/** `tin` : shaker ou bol du blender, vu en coupe ; `glass` : le verre servi. */
export type Vessel = 'tin' | 'glass'
/** Une scène du film. `id` : ce qui se verse ; `amount` : combien, en cl ; `deco` : ce qui tombe sur le verre ou dedans. */
export type Scene = { kind: 'can' | 'pour' | 'ice' | 'shake' | 'blend' | 'serve' | 'muddle' | 'stir' | 'garnish' | 'done'; text: string; seconds: number; into: Vessel; id?: string; amount?: number; deco?: Look['deco'][number] }
export type MovieProps = { recipe: Recipe; onClose: () => void }
export type StageProps = { recipe: Recipe; scenes: Scene[]; index: number; /** Avancement de la scène, de 0 à 1. */ part: number }
export type TinProps = Pick<StageProps, 'recipe' | 'scenes' | 'index' | 'part'>
export type PourerProps = { id: string; part: number }
