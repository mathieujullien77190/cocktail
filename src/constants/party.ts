import type { OrderStatus } from '../types/index.ts'

/** Comme dans `firestore.rules`. */
export const MAX_ORDERS = 20
/** La base refuse les commandes d'une soirée plus vieille. */
export const PARTY_HOURS = 24
/** Commandes lues au plus par le bar, les dernières : protège le quota gratuit. */
export const MAX_SHOWN = 400

/** Pseudos proposés aux invités ; 20 lettres au plus, comme dans les règles. */
export const NAMES = ['Matou', 'Laurettou', 'Thibou', 'Flopidou', 'Manou', 'Ellanou', 'Cyrielou', 'Gregou', 'Alicianou', 'Aliçou', 'Jackou', 'Aurianou', 'Charlidou']

/** Sans téléphone : n'importe quel invité commande à leur place. Comme dans les règles. */
export const HELPED = ['Ellanou', 'Cyrielou', 'Charlidou', 'Alicianou']
/** Seulement un biberon de lait (`MILK`). Comme dans les règles. */
export const MILK_ONLY = ['Alicianou']
/** Sans alcool seulement : pour le reste, bouton en gris. Comme dans les règles. */
export const SOFT_ONLY = [...HELPED, 'Aliçou']
/** Pseudos à choisir sur son téléphone. */
export const PHONE_NAMES = NAMES.filter((n) => !HELPED.includes(n))

/** Au bar seulement : un verre rapide, sans savoir pour qui. Il compte dans la soirée, mais pas comme une personne. */
export const ANONYMOUS = 'Anonyme'

/** `uid` des commandes passées par le bar pour quelqu'un, comme dans les règles. */
export const BAR_UID = 'bar'

/** Connexions notées au plus par téléphone, comme dans les règles, et montrées au bar. */
export const MAX_VISITS = 100

/** Marge sur les temps de préparation, à sa demande : le bar n'est pas tenu par des pros. */
export const SLACK = 1.5

/** Cocktails différents à avoir bus, avec ou sans alcool, pour commander celui en rouge. */
export const UNLOCK = 4

/** Dit pour toute erreur du serveur ou de la page, en fenêtre, à sa demande. */
export const OOPS = 'Une erreur est survenue, pas de chance'

export const MAX_STARS = 5

/** Code du journal. */
export const CODE_SIZE = 4

/** Nom de la soirée dans la base. Les invités ne le voient pas : ils n'ont pas de code à donner. */
export const PARTY = '2026'

export const ORDER_STATUS: Record<OrderStatus, string> = { todo: 'En attente', taken: 'En préparation', served: 'Servi', cancelled: 'Annulée' }

export const GUEST_VIEWS = [{ id: 'cocktails', label: 'Cocktails' }, { id: 'commandes', label: 'Commandes' }, { id: 'bilan', label: 'Stats' }]
export const HOST_VIEWS = [{ id: 'commandes', label: 'Board' }, { id: 'prise', label: 'Commander' }]

/** Prix d'un verre dans un bar : supposés, pour comparer. */
export const BAR = { strong: 12, soft: 7 }

/** Pour les comparaisons du bilan : ordres de grandeur. */
export const FUN = { cubeGrams: 20, shakeSeconds: 12 }
/** Un tour du shaker de l'attente, en ms. S'arrête sur le verre fini : dans la feuille de style, il s'efface à 6,85 s pour recommencer. */
export const LOADING_TURN = 6400
