import type { OrderStatus } from '../types/index.ts'

/** Comme dans `firestore.rules`. */
export const MAX_NAME = 20
export const CODE_SIZE = 6

/** Sans I, O, 0 ni 1, qui se confondent. */
export const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const ORDER_STATUS: Record<OrderStatus, string> = { todo: 'À faire', ready: 'Prêt', served: 'Servi' }

export const HOST_VIEWS = [{ id: 'commandes', label: 'Commandes' }, { id: 'bilan', label: 'Bilan' }]

/** Prix d'un verre dans un bar : supposés, pour comparer. */
export const BAR = { strong: 12, soft: 7 }

/** Pour les comparaisons du bilan : ordres de grandeur. */
export const FUN = { cubeGrams: 20, shakeSeconds: 12, glassCm: 12, giraffeCm: 550, wineGrams: 74, beerGrams: 10, lemonCl: 4, limeCl: 2.5 }
