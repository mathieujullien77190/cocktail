// Le journal des connexions.
import { doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore'
import { MAX_VISITS, STORAGE } from '@/constants'
import type { Visit } from '@/types'
import { thisDevice } from '../device'
import { firebase } from '../firebase'
import { millis, watchAccess, visits, type Stop, type Fail } from './base'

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

/** Le journal a son propre code, vérifié de la même façon. */
export const joinLogs = (uid: string, password: string): Promise<void> => setDoc(doc(firebase().db, 'readers', uid), { password })

export const watchReader = watchAccess('readers')

export const watchVisits = (onVisits: (list: Visit[]) => void, onError: Fail): Stop =>
  onSnapshot(query(visits(), orderBy('at', 'desc'), limit(MAX_VISITS)), (snap) =>
    onVisits(snap.docs.map((d) => ({ id: d.id, uid: d.get('uid'), name: d.get('name'), device: d.get('device'), at: millis(d, 'at') ?? Date.now() }))), onError)
