import { signInAnonymously } from 'firebase/auth'
import { collection, deleteDoc, deleteField, doc, getDocs, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch, type DocumentData, type DocumentSnapshot, type Query } from 'firebase/firestore'
import { CODE_LETTERS, CODE_SIZE } from '@/constants'
import type { Order, OrderStatus, Party } from '@/types'
import { firebase } from './firebase'

type Stop = () => void
type Fail = (error: Error) => void
/** `live` : reçu du serveur, et pas seulement gardé dans l'appareil. */
type OnOrders = (orders: Order[], live: boolean) => void

/** Écritures au plus dans un lot de Firestore. */
const BATCH = 500

const millis = (snap: DocumentSnapshot, field: string): number | undefined => snap.get(field, { serverTimestamps: 'estimate' })?.toMillis()

const orderOf = (snap: DocumentSnapshot<DocumentData>): Order => {
  const { uid, name, cocktail, status } = snap.data() as Order
  return { id: snap.id, uid, name, cocktail, status, at: millis(snap, 'at') ?? Date.now(), servedAt: millis(snap, 'servedAt'), pending: snap.metadata.hasPendingWrites }
}

const partyOf = (snap: DocumentSnapshot<DocumentData>): Party => ({ code: snap.id, open: snap.get('open') === true, at: millis(snap, 'at') ?? Date.now() })

const watch = (source: Query, onOrders: OnOrders, onError: Fail): Stop =>
  onSnapshot(source, { includeMetadataChanges: true }, (snap) => onOrders(snap.docs.map(orderOf).sort((a, b) => a.at - b.at), !snap.metadata.fromCache), onError)

const orders = () => collection(firebase().db, 'orders')
const parties = () => collection(firebase().db, 'parties')

/** Connexion sans compte, gardée par le navigateur. */
export const enter = async (): Promise<void> => {
  const { auth } = firebase()
  await auth.authStateReady()
  if (!auth.currentUser) await signInAnonymously(auth)
}

// Invité

/** `null` : aucune soirée avec ce code. */
export const watchParty = (code: string, onParty: (party: Party | null) => void, onError: Fail): Stop =>
  onSnapshot(doc(parties(), code), (snap) => {
    // Hors réseau, « absente du téléphone » ne veut pas dire « code faux ».
    if (snap.exists()) onParty(partyOf(snap))
    else if (!snap.metadata.fromCache) onParty(null)
  }, onError)

export const watchMine = (uid: string, onOrders: OnOrders, onError: Fail): Stop => watch(query(orders(), where('uid', '==', uid)), onOrders, onError)

/** Commandes numérotées à la suite : les règles vérifient que celle d'avant est préparée. */
export const nextId = (uid: string, mine: Order[]): string => `${uid}_${Math.max(0, ...mine.map((o) => Number(o.id.split('_')[1]))) + 1}`

export const send = (id: string, uid: string, name: string, code: string, cocktail: string): Promise<void> =>
  setDoc(doc(orders(), id), { uid, name, cocktail, code, status: 'todo', at: serverTimestamp() })

export const cancel = (id: string): Promise<void> => deleteDoc(doc(orders(), id))

// Hôte

/** Le mot de passe est vérifié par les règles de la base ; ensuite, cet appareil reste du bar. */
export const joinBar = (uid: string, password: string): Promise<void> => setDoc(doc(firebase().db, 'hosts', uid), { password })

export const watchHost = (uid: string, onHost: (host: boolean) => void, onError: Fail): Stop =>
  // Tant que le serveur n'a pas vérifié le mot de passe, l'appareil n'est pas du bar.
  onSnapshot(doc(firebase().db, 'hosts', uid), { includeMetadataChanges: true }, (snap) => onHost(snap.exists() && !snap.metadata.hasPendingWrites), onError)

export const watchOrders = (onOrders: OnOrders, onError: Fail): Stop => watch(orders(), onOrders, onError)

/** La dernière soirée ouverte ; `null` : aucune. */
export const watchParties = (onParty: (party: Party | null) => void, onError: Fail): Stop =>
  onSnapshot(parties(), (snap) => onParty(snap.docs.map(partyOf).sort((a, b) => b.at - a.at)[0] ?? null), onError)

export const startParty = (): Promise<void> => {
  const code = Array.from(crypto.getRandomValues(new Uint8Array(CODE_SIZE)), (n) => CODE_LETTERS[n % CODE_LETTERS.length]).join('')
  return setDoc(doc(parties(), code), { open: true, at: serverTimestamp() })
}

export const setOpen = (code: string, open: boolean): Promise<void> => updateDoc(doc(parties(), code), { open })

export const setStatus = (id: string, status: OrderStatus): Promise<void> =>
  updateDoc(doc(orders(), id), { status, servedAt: status === 'served' ? serverTimestamp() : deleteField() })

/** Efface la soirée : son code d'abord, pour que plus rien n'arrive, puis les commandes et les prénoms. */
export const eraseParty = async (): Promise<void> => {
  const { db } = firebase()
  for (const source of [parties(), orders()]) {
    const { docs } = await getDocs(source)
    for (let i = 0; i < docs.length; i += BATCH) {
      const batch = writeBatch(db)
      for (const d of docs.slice(i, i + BATCH)) batch.delete(d.ref)
      await batch.commit()
    }
  }
}
