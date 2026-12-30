// Le journal des connexions.
import { doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { MAX_VISITS, STORAGE } from '@/constants'
import type { Visit } from '@/types'
import { thisDevice } from '../device'
import { firebase } from '../firebase'
import { thisPlace } from '../place'
import { millis, parties, watchAccess, visits, type Stop, type Fail } from './base'

/** Note une arrivée pour le bar. Numérotées, donc limitées ; un échec ne gêne pas l'invité. */
export const logVisit = async (uid: string, code: string, name: string): Promise<void> => {
  try {
    const n = Number(localStorage.getItem(STORAGE.visits) ?? 0)
    if (n >= MAX_VISITS) return
    localStorage.setItem(STORAGE.visits, String(n + 1))
    const [device, here] = await Promise.all([thisDevice(), thisPlace()])
    await setDoc(doc(visits(), `${uid}_${n}`), { uid, code, name, device, ...here, at: serverTimestamp() })
  } catch {
    // Journal seulement.
  }
}

/** Retient le réseau du bar : le journal dit qui est sur le même wifi. */
export const markNetwork = async (code: string): Promise<void> => {
  const here = await thisPlace()
  // Journal seulement : la soirée a pu être effacée entre-temps.
  if (here) await updateDoc(doc(parties(), code), { network: here.network }).catch(() => undefined)
}

/** Le journal a son propre code, vérifié de la même façon. */
export const joinLogs = (uid: string, password: string): Promise<void> => setDoc(doc(firebase().db, 'readers', uid), { password })

export const watchReader = watchAccess('readers')

export const watchVisits = (onVisits: (list: Visit[]) => void, onError: Fail): Stop =>
  onSnapshot(query(visits(), orderBy('at', 'desc'), limit(MAX_VISITS)), (snap) =>
    onVisits(snap.docs.map((d) => ({ id: d.id, uid: d.get('uid'), name: d.get('name'), device: d.get('device'), place: d.get('place'), network: d.get('network'), at: millis(d, 'at') ?? Date.now() }))), onError)
