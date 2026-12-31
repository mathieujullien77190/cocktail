// Ce que les trois pages partagent : collections, lecture des documents, connexion.
import { signInAnonymously } from 'firebase/auth'
import { collection, doc, onSnapshot, type DocumentData, type DocumentSnapshot, type Query } from 'firebase/firestore'
import { OOPS, PARTY_HOURS } from '@/constants'
import type { Order, Party } from '@/types'
import { firebase } from '../firebase'

export type Stop = () => void
export type Fail = (error: Error & { code?: string }) => void
/** `live` : reçu du serveur, et pas seulement gardé dans l'appareil. */
export type OnOrders = (orders: Order[], live: boolean) => void

/** Écritures au plus dans un lot de Firestore. */
export const BATCH = 500

export const millis = (snap: DocumentSnapshot, field: string): number | undefined => snap.get(field, { serverTimestamps: 'estimate' })?.toMillis()

export const orderOf = (snap: DocumentSnapshot<DocumentData>): Order => {
  const { uid, name, cocktail, status, paid } = snap.data() as Order
  return { id: snap.id, uid, name, cocktail, status, at: millis(snap, 'at') ?? Date.now(), servedAt: millis(snap, 'servedAt'), paid, pending: snap.metadata.hasPendingWrites }
}

export const partyOf = (snap: DocumentSnapshot<DocumentData>): Party => ({ code: snap.id, open: snap.get('open') === true, at: millis(snap, 'at') ?? Date.now(), out: snap.get('out') ?? [], menu: snap.get('menu') === true, network: snap.get('network') })

export const watch = (source: Query, onOrders: OnOrders, onError: Fail): Stop =>
  onSnapshot(source, { includeMetadataChanges: true }, (snap) => onOrders(snap.docs.map(orderOf).sort((a, b) => a.at - b.at), !snap.metadata.fromCache), onError)

/** Tant que le serveur n'a pas vérifié le mot de passe, l'appareil n'a pas accès. */
export const watchAccess = (list: string) => (uid: string, onAccess: (ok: boolean) => void, onError: Fail): Stop =>
  onSnapshot(doc(firebase().db, list, uid), { includeMetadataChanges: true }, (snap) => onAccess(snap.exists() && !snap.metadata.hasPendingWrites), onError)

export const orders = () => collection(firebase().db, 'orders')
export const parties = () => collection(firebase().db, 'parties')
export const ratings = () => collection(firebase().db, 'ratings')
export const visits = () => collection(firebase().db, 'visits')
export const members = () => collection(firebase().db, 'members')
export const blocked = () => collection(firebase().db, 'blocked')

/** Comme dans les règles : une soirée se ferme seule au bout d'un jour. */
export const isOpen = (party: Party): boolean => party.open && Date.now() < party.at + PARTY_HOURS * 3_600_000

/** Pourquoi ça n'est pas passé, pour qui lit. */
export const reasonOf = (error: { code?: string }): string =>
  error.code === 'resource-exhausted' ? 'La limite gratuite du jour est atteinte : commandez à voix haute au bar.' : OOPS

/** Connexion sans compte, gardée par le navigateur. */
export const enter = async (): Promise<void> => {
  const { auth } = firebase()
  await auth.authStateReady()
  if (!auth.currentUser) await signInAnonymously(auth)
}
