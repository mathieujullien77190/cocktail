import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore } from 'firebase/firestore'
import { FIREBASE_CONFIG } from '@/constants/firebase'

const open = (): { auth: Auth; db: Firestore } => {
  const local = import.meta.env.DEV
  const app = initializeApp(local ? { projectId: 'demo-cocktail', apiKey: 'demo', authDomain: 'localhost' } : (FIREBASE_CONFIG ?? {}))
  const auth = getAuth(app)
  // Gardé dans l'appareil : sans réseau, les commandes restent affichées et repartent au retour, même après un rechargement.
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
  if (local) {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, 'localhost', 8085)
  }
  return { auth, db }
}

let opened: ReturnType<typeof open> | undefined

/** Ouvre Firebase une seule fois, au premier besoin. */
export const firebase = (): ReturnType<typeof open> => (opened ??= open())
