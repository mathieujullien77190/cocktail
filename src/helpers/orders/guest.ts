// L'invité.
import { deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { HELPED, MAX_SHOWN } from '@/constants'
import type { Order, Party, Rating } from '@/types'
import { partyOf, watch, orders, parties, ratings, members, type Stop, type Fail, type OnOrders } from './base'

/** La dernière soirée ouverte par le bar, sans code à donner ; `null` : aucune. */
export const watchParty = (onParty: (party: Party | null) => void, onError: Fail): Stop =>
  onSnapshot(query(parties(), orderBy('at', 'desc'), limit(1)), (snap) => {
    // Hors réseau, « absente du téléphone » ne veut pas dire « pas de soirée ».
    if (snap.docs.length > 0) onParty(partyOf(snap.docs[0]))
    else if (!snap.metadata.fromCache) onParty(null)
  }, onError)

export const watchMine = (uid: string, onOrders: OnOrders, onError: Fail): Stop => watch(query(orders(), where('uid', '==', uid)), onOrders, onError)

/** Tout ce qui est commandé pour ce pseudo : par ce téléphone, un autre, ou le bar. */
export const watchFor = (name: string, onOrders: OnOrders, onError: Fail): Stop =>
  watch(query(orders(), where('name', '==', name), limit(MAX_SHOWN)), onOrders, onError)

/** Les commandes de qui n'a pas de téléphone, qui que ce soit qui les ait passées. */
export const watchHelped = (onOrders: OnOrders, onError: Fail): Stop =>
  watch(query(orders(), where('name', 'in', HELPED), limit(MAX_SHOWN)), onOrders, onError)

/** Ce que le bar a encore à faire, pour estimer l'attente. */
export const watchQueue = (onOrders: OnOrders, onError: Fail): Stop =>
  watch(query(orders(), where('status', 'in', ['todo', 'taken']), limit(MAX_SHOWN)), onOrders, onError)

export const watchRatings = (onRatings: (list: Rating[]) => void, onError: Fail): Stop =>
  onSnapshot(query(ratings(), limit(MAX_SHOWN)), (snap) => onRatings(snap.docs.map((d) => d.data() as Rating)), onError)

/** Choisir un pseudo donne accès à la soirée. Deux téléphones peuvent prendre le même pseudo : le journal le montre. */
export const joinParty = (uid: string, code: string, name: string): Promise<void> => setDoc(doc(members(), uid), { code, name })

/** Le téléphone garde son identifiant : ses commandes restent les siennes. */
export const leaveParty = (uid: string): Promise<void> => deleteDoc(doc(members(), uid))

/** Commandes numérotées pour cette personne ; celles du bar ne le sont pas. */
export const numbered = (name: string, list: Order[]): Order[] => list.filter((o) => o.id.startsWith(`${name}_`))

/** Numérotées à la suite, par personne : les règles vérifient que celle d'avant est servie ou annulée. */
export const nextId = (name: string, mine: Order[]): string => `${name}_${Math.max(0, ...mine.map((o) => Number(o.id.split('_')[1]))) + 1}`

export const send = (id: string, uid: string, name: string, code: string, cocktail: string): Promise<void> =>
  setDoc(doc(orders(), id), { uid, name, cocktail, code, status: 'todo', at: serverTimestamp() })

/** Pour rire : « payer » pour passer devant renvoie en fin de file. Les règles ne le permettent qu'une fois par commande. */
export const payToSkip = (id: string): Promise<void> => updateDoc(doc(orders(), id), { at: serverTimestamp(), paid: true })

export const cancel = (id: string): Promise<void> => updateDoc(doc(orders(), id), { status: 'cancelled' })

/** Une note par cocktail et par appareil, changeable. Les règles vérifient que ce verre a été servi. */
export const rate = (uid: string, order: Order, stars: number): Promise<void> =>
  setDoc(doc(ratings(), `${uid}_${order.cocktail}`), { uid, name: order.name, cocktail: order.cocktail, stars, order: order.id })
