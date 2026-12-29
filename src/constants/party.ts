import type { OrderStatus } from '../types/index.ts'

/** Comme dans `firestore.rules`. */
export const MAX_ORDERS = 20
/** La base refuse les commandes d'une soirée plus vieille. */
export const PARTY_HOURS = 24
/** Commandes lues au plus par le bar, les dernières : protège le quota gratuit. */
export const MAX_SHOWN = 400

/** Pseudos proposés aux invités ; 20 lettres au plus, comme dans les règles. */
export const NAMES = ['Matou', 'Lorou', 'Titi', 'Flopidou', 'Manou', 'Ellanou', 'Cyielou', 'Gregou', 'Alicianou', 'Aliçou', 'Jackou', 'Aurianou', 'Charlinou']

/** `uid` des commandes passées par le bar pour quelqu'un, comme dans les règles. */
export const BAR_UID = 'bar'

export const CODE_SIZE = 4

export const ORDER_STATUS: Record<OrderStatus, string> = { todo: 'En attente', taken: 'En préparation', served: 'Servi', cancelled: 'Annulée' }

export const GUEST_VIEWS = [{ id: 'cocktails', label: 'Cocktails' }, { id: 'commandes', label: 'Commandes' }, { id: 'bilan', label: 'Stats' }]
export const HOST_VIEWS = [{ id: 'commandes', label: 'Commandes' }, { id: 'prise', label: 'Commander' }, { id: 'bilan', label: 'Bilan' }]

/** Prix d'un verre dans un bar : supposés, pour comparer. */
export const BAR = { strong: 12, soft: 7 }

/** Pour les comparaisons du bilan : ordres de grandeur. */
export const FUN = { cubeGrams: 20, shakeSeconds: 12, wineGrams: 74, beerGrams: 10, lemonCl: 4, limeCl: 2.5 }
