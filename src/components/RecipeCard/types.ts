import type { Counts, Recipe } from '@/types'

export type RecipeCardProps = { recipe: Recipe; glasses: number; stock: Counts; onGlasses: (next: number) => void }
