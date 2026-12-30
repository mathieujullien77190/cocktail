// Le bar.
import { deleteDoc, deleteField, doc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore'
import { BAR_UID, MAX_SHOWN } from '@/constants'
import type { Blocked, Order, OrderStatus, Party } from '@/types'
import { firebase } from '../firebase'
import { BATCH, partyOf, watch, watchAccess, orders, parties, ratings, visits, members, blocked, type Stop, type Fail, type OnOrders } from './base'
import { send } from './guest'

/** Le mot de passe est vérifié par les règles de la base ; ensuite, cet appareil reste du bar. */
export const joinBar = (uid: string, password: string): Promise<void> => setDoc(doc(firebase().db, 'hosts', uid), { password })

/** Effacement en cours : se déconnecter au milieu le couperait, faute de droits. */
let erasing: Promise<void> = Promise.resolve()

/** Cet appareil n'est plus du bar : le mot de passe est redemandé. */
export const leaveBar = async (uid: string): Promise<void> => {
  await erasing.catch(() => undefined)
  await deleteDoc(doc(firebase().db, 'hosts', uid))
}

export const watchHost = watchAccess('hosts')

export const watchOrders = (onOrders: OnOrders, onError: Fail): Stop => watch(query(orders(), orderBy('at', 'desc'), limit(MAX_SHOWN)), onOrders, onError)

/** La dernière soirée ouverte ; `null` : aucune. */
export const watchParties = (onParty: (party: Party | null) => void, onError: Fail): Stop =>
  onSnapshot(parties(), (snap) => onParty(snap.docs.map(partyOf).sort((a, b) => b.at - a.at)[0] ?? null), onError)

export const startParty = (code: string, out: string[] = []): Promise<void> => setDoc(doc(parties(), code), { open: true, at: serverTimestamp(), out })

/** Un cocktail fini, ou de retour : les invités ne peuvent plus le commander. */
export const setOut = ({ code, out }: Party, cocktail: string, gone: boolean): Promise<void> =>
  updateDoc(doc(parties(), code), { out: gone ? [...out, cocktail] : out.filter((id) => id !== cocktail) })

/** Rouvrir repart pour un jour. */
export const setOpen = (code: string, open: boolean): Promise<void> => updateDoc(doc(parties(), code), open ? { open, at: serverTimestamp() } : { open })

/** Le bar commande pour quelqu'un : pas de numéro, donc pas de limite d'une à la fois. */
export const sendFor = (name: string, code: string, cocktail: string): Promise<void> =>
  send(`${BAR_UID}_${doc(orders()).id}`, BAR_UID, name, code, cocktail)

export const setStatus = (id: string, status: OrderStatus): Promise<void> =>
  updateDoc(doc(orders(), id), { status, servedAt: status === 'served' ? serverTimestamp() : deleteField() })

/** Efface une commande et la note de ce verre : elle disparaît des stats, du classement et du journal. */
export const removeOrder = async (id: string): Promise<void> => {
  const { docs } = await getDocs(query(ratings(), where('order', '==', id)))
  const batch = writeBatch(firebase().db).delete(doc(orders(), id))
  for (const d of docs) batch.delete(d.ref)
  await batch.commit()
}

/** Change le code sans toucher aux commandes : qui a l'ancien ne peut plus commander. */
export const renewCode = async ({ code: old, out }: Party, code: string): Promise<void> => {
  if (code === old) return
  await startParty(code, out)
  await deleteDoc(doc(parties(), old))
}

export const watchBlocked = (onBlocked: (list: Blocked[]) => void, onError: Fail): Stop =>
  onSnapshot(blocked(), (snap) => onBlocked(snap.docs.map((d) => ({ uid: d.id, name: d.get('name') }))), onError)

export const block = async (order: Order): Promise<void> => {
  await setDoc(doc(blocked(), order.uid), { name: order.name })
  await setStatus(order.id, 'cancelled')
}

export const unblock = (uid: string): Promise<void> => deleteDoc(doc(blocked(), uid))

const eraseAll = async (): Promise<void> => {
  const { db } = firebase()
  for (const source of [parties(), orders(), ratings(), members(), visits(), blocked()]) {
    const { docs } = await getDocs(source)
    for (let i = 0; i < docs.length; i += BATCH) {
      const batch = writeBatch(db)
      for (const d of docs.slice(i, i + BATCH)) batch.delete(d.ref)
      await batch.commit()
    }
  }
}

/** Efface la soirée : son code d'abord, pour que plus rien n'arrive, puis les commandes, les notes et les pseudos. */
export const eraseParty = (): Promise<void> => (erasing = eraseAll())
