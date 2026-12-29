import { signInAnonymously } from 'firebase/auth'
import { collection, deleteDoc, deleteField, doc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where, writeBatch, type DocumentData, type DocumentSnapshot, type Query } from 'firebase/firestore'
import { BAR_UID, HELPED, MAX_SHOWN, MAX_VISITS, PARTY_HOURS, STORAGE } from '@/constants'
import type { Blocked, Order, OrderStatus, Party, Rating, Visit } from '@/types'
import { thisDevice } from './device'
import { firebase } from './firebase'

type Stop = () => void
type Fail = (error: Error & { code?: string }) => void
/** `live` : reçu du serveur, et pas seulement gardé dans l'appareil. */
type OnOrders = (orders: Order[], live: boolean) => void

/** Écritures au plus dans un lot de Firestore. */
const BATCH = 500

const millis = (snap: DocumentSnapshot, field: string): number | undefined => snap.get(field, { serverTimestamps: 'estimate' })?.toMillis()

/** « ready » : ancien nom de « taken », gardé pour les commandes déjà en base. */
const orderOf = (snap: DocumentSnapshot<DocumentData>): Order => {
  const { uid, name, cocktail, status, paid } = snap.data() as Order
  return { id: snap.id, uid, name, cocktail, status: (status as string) === 'ready' ? 'taken' : status, at: millis(snap, 'at') ?? Date.now(), servedAt: millis(snap, 'servedAt'), paid, pending: snap.metadata.hasPendingWrites }
}

const partyOf = (snap: DocumentSnapshot<DocumentData>): Party => ({ code: snap.id, open: snap.get('open') === true, at: millis(snap, 'at') ?? Date.now() })

const watch = (source: Query, onOrders: OnOrders, onError: Fail): Stop =>
  onSnapshot(source, { includeMetadataChanges: true }, (snap) => onOrders(snap.docs.map(orderOf).sort((a, b) => a.at - b.at), !snap.metadata.fromCache), onError)

const orders = () => collection(firebase().db, 'orders')
const parties = () => collection(firebase().db, 'parties')
const ratings = () => collection(firebase().db, 'ratings')
const visits = () => collection(firebase().db, 'visits')
const members = () => collection(firebase().db, 'members')
const blocked = () => collection(firebase().db, 'blocked')

/** Comme dans les règles : une soirée se ferme seule au bout d'un jour. */
export const isOpen = (party: Party): boolean => party.open && Date.now() < party.at + PARTY_HOURS * 3_600_000

/** Pourquoi ça n'est pas passé, pour qui lit. */
export const reasonOf = (error: { code?: string }): string =>
  error.code === 'resource-exhausted' ? 'La limite gratuite du jour est atteinte : commandez à voix haute au bar.' : 'Ça n’est pas passé. Vérifie le réseau et réessaie, ou demande au bar.'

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

/** Le bon code donne accès à la soirée. Deux téléphones peuvent prendre le même pseudo : le journal le montre. */
export const joinParty = (uid: string, code: string, name: string): Promise<void> => setDoc(doc(members(), uid), { code, name })

/** Le téléphone garde son identifiant : ses commandes restent les siennes. */
export const leaveParty = (uid: string): Promise<void> => deleteDoc(doc(members(), uid))

/** Note une arrivée pour le bar. Numérotées, donc limitées ; un échec ne gêne pas l'invité. */
export const logVisit = async (uid: string, code: string, name: string): Promise<void> => {
  try {
    const n = Number(localStorage.getItem(STORAGE.visits) ?? 0)
    if (n >= MAX_VISITS) return
    localStorage.setItem(STORAGE.visits, String(n + 1))
    await setDoc(doc(visits(), `${uid}_${n}`), { uid, code, name, device: await thisDevice(), at: serverTimestamp() })
  } catch {
    // Journal seulement.
  }
}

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

/** Une note par cocktail et par appareil, changeable. Les règles vérifient que ce verre a été servi. */
export const rate = (uid: string, order: Order, stars: number): Promise<void> =>
  setDoc(doc(ratings(), `${uid}_${order.cocktail}`), { uid, name: order.name, cocktail: order.cocktail, stars, order: order.id })

/** Commandes numérotées pour cette personne ; celles du bar ne le sont pas. */
export const numbered = (name: string, list: Order[]): Order[] => list.filter((o) => o.id.startsWith(`${name}_`))

/** Numérotées à la suite, par personne : les règles vérifient que celle d'avant est servie ou annulée. */
export const nextId = (name: string, mine: Order[]): string => `${name}_${Math.max(0, ...mine.map((o) => Number(o.id.split('_')[1]))) + 1}`

export const send = (id: string, uid: string, name: string, code: string, cocktail: string): Promise<void> =>
  setDoc(doc(orders(), id), { uid, name, cocktail, code, status: 'todo', at: serverTimestamp() })

/** Pour rire : « payer » pour passer devant renvoie en fin de file. Les règles ne le permettent qu'une fois par commande. */
export const payToSkip = (id: string): Promise<void> => updateDoc(doc(orders(), id), { at: serverTimestamp(), paid: true })

export const cancel = (id: string): Promise<void> => updateDoc(doc(orders(), id), { status: 'cancelled' })

// Hôte

/** Le mot de passe est vérifié par les règles de la base ; ensuite, cet appareil reste du bar. */
export const joinBar = (uid: string, password: string): Promise<void> => setDoc(doc(firebase().db, 'hosts', uid), { password })

/** Tant que le serveur n'a pas vérifié le mot de passe, l'appareil n'a pas accès. */
const watchAccess = (list: string) => (uid: string, onAccess: (ok: boolean) => void, onError: Fail): Stop =>
  onSnapshot(doc(firebase().db, list, uid), { includeMetadataChanges: true }, (snap) => onAccess(snap.exists() && !snap.metadata.hasPendingWrites), onError)

export const watchHost = watchAccess('hosts')

/** Le journal a son propre code, vérifié de la même façon. */
export const joinLogs = (uid: string, password: string): Promise<void> => setDoc(doc(firebase().db, 'readers', uid), { password })
export const watchReader = watchAccess('readers')

export const watchOrders = (onOrders: OnOrders, onError: Fail): Stop => watch(query(orders(), orderBy('at', 'desc'), limit(MAX_SHOWN)), onOrders, onError)

/** La dernière soirée ouverte ; `null` : aucune. */
export const watchParties = (onParty: (party: Party | null) => void, onError: Fail): Stop =>
  onSnapshot(parties(), (snap) => onParty(snap.docs.map(partyOf).sort((a, b) => b.at - a.at)[0] ?? null), onError)

export const startParty = (code: string): Promise<void> => setDoc(doc(parties(), code), { open: true, at: serverTimestamp() })

/** Rouvrir repart pour un jour. */
export const setOpen = (code: string, open: boolean): Promise<void> => updateDoc(doc(parties(), code), open ? { open, at: serverTimestamp() } : { open })

/** Le bar commande pour quelqu'un : pas de numéro, donc pas de limite d'une à la fois. */
export const sendFor = (name: string, code: string, cocktail: string): Promise<void> =>
  send(`${BAR_UID}_${doc(orders()).id}`, BAR_UID, name, code, cocktail)

export const setStatus = (id: string, status: OrderStatus): Promise<void> =>
  updateDoc(doc(orders(), id), { status, servedAt: status === 'served' ? serverTimestamp() : deleteField() })

/** Change le code sans toucher aux commandes : qui a l'ancien ne peut plus commander. */
export const renewCode = async (old: string, code: string): Promise<void> => {
  if (code === old) return
  await startParty(code)
  await deleteDoc(doc(parties(), old))
}

export const watchBlocked = (onBlocked: (list: Blocked[]) => void, onError: Fail): Stop =>
  onSnapshot(blocked(), (snap) => onBlocked(snap.docs.map((d) => ({ uid: d.id, name: d.get('name') }))), onError)

export const watchVisits = (onVisits: (list: Visit[]) => void, onError: Fail): Stop =>
  onSnapshot(query(visits(), orderBy('at', 'desc'), limit(MAX_VISITS)), (snap) =>
    onVisits(snap.docs.map((d) => ({ id: d.id, uid: d.get('uid'), name: d.get('name'), device: d.get('device'), at: millis(d, 'at') ?? Date.now() }))), onError)

export const block = async (order: Order): Promise<void> => {
  await setDoc(doc(blocked(), order.uid), { name: order.name })
  await setStatus(order.id, 'cancelled')
}

export const unblock = (uid: string): Promise<void> => deleteDoc(doc(blocked(), uid))

/** Efface la soirée : son code d'abord, pour que plus rien n'arrive, puis les commandes, les notes et les pseudos. */
export const eraseParty = async (): Promise<void> => {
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
