// Fausse base en mémoire : le vrai `helpers/orders.ts` tourne dessus, sans réseau ni émulateur.
// Elle n'applique pas les règles de sécurité : elles ont leur propre essai, `npm run check:rules`.

type Data = Record<string, unknown>
type Filter = { field: string; value: unknown }
type Target = { collection: string; id?: string; filters: Filter[]; max?: number }
type Watcher = { target: Target; next: (snap: unknown) => void; error: (e: Error) => void }

const NOW = Symbol('serverTimestamp')
const REMOVE = Symbol('deleteField')

const docs = new Map<string, Data>()
let watchers: Watcher[] = []
let failures: { collection: string; code: string }[] = []
let serial = 0
let listeners: ((user: unknown) => void)[] = []
/** Vient du serveur, ou seulement gardé dans l'appareil. */
const meta = { hasPendingWrites: false, fromCache: false }
const auth = { currentUser: null as { uid: string } | null, authStateReady: async () => undefined }

const timestamp = (ms: number) => ({ toMillis: () => ms })
const snapOf = (collection: string, id: string) => {
  const data = docs.get(`${collection}/${id}`)
  return { id, ref: { collection, id, filters: [] }, exists: () => data !== undefined, data: () => data, get: (field: string) => data?.[field], metadata: { ...meta } }
}
const read = (target: Target) => {
  if (target.id !== undefined) return snapOf(target.collection, target.id)
  const found = [...docs.keys()]
    .filter((path) => path.startsWith(`${target.collection}/`) && target.filters.every((f) => [f.value].flat().includes(docs.get(path)![f.field])))
    .slice(0, target.max)
    .map((path) => snapOf(target.collection, path.split('/')[1]))
  return { docs: found, metadata: { ...meta } }
}
const emit = () => watchers.forEach((w) => w.next(read(w.target)))
const guard = (collection: string) => {
  const i = failures.findIndex((f) => f.collection === collection)
  if (i >= 0) throw Object.assign(new Error('refusé'), { code: failures.splice(i, 1)[0].code })
}
const put = (path: string, data: Data) => {
  const kept = Object.entries(data).filter(([, v]) => v !== REMOVE)
  docs.set(path, Object.fromEntries(kept.map(([k, v]) => [k, v === NOW ? timestamp(Date.now()) : v])))
}

/** Ce que les tests règlent et regardent. */
export const fake = {
  opened: [] as unknown[],
  emulators: 0,
  reset: () => {
    docs.clear()
    watchers = []
    failures = []
    listeners = []
    auth.currentUser = null
    Object.assign(meta, { hasPendingWrites: false, fromCache: false })
  },
  signedIn: (uid: string) => { auth.currentUser = { uid } },
  /** `at` et `servedAt` en millisecondes. */
  seed: (path: string, data: Data) => {
    docs.set(path, Object.fromEntries(Object.entries(data).map(([k, v]) => [k, ['at', 'servedAt'].includes(k) ? timestamp(v as number) : v])))
    emit()
  },
  drop: (path: string) => { docs.delete(path); emit() },
  setMeta: (next: Partial<typeof meta>) => { Object.assign(meta, next); emit() },
  get: (path: string) => docs.get(path),
  paths: (collection: string) => [...docs.keys()].filter((p) => p.startsWith(`${collection}/`)),
  /** La prochaine écriture dans cette collection est refusée. */
  failNext: (collection: string, code = 'unavailable') => { failures.push({ collection, code }) },
  /** Toutes les écoutes de cette collection tombent en erreur. */
  breakWatch: (collection: string, code = 'permission-denied') =>
    watchers.filter((w) => w.target.collection === collection).forEach((w) => w.error(Object.assign(new Error('coupé'), { code }))),
  watching: (collection: string) => watchers.filter((w) => w.target.collection === collection).length,
}

// firebase/app
export const initializeApp = (config: unknown) => { fake.opened.push(config); return {} }

// firebase/auth
export const getAuth = () => auth
export const connectAuthEmulator = () => { fake.emulators += 1 }
export const signInAnonymously = async () => {
  guard('auth')
  auth.currentUser = { uid: 'moi' }
  listeners.forEach((l) => l(auth.currentUser))
}
export const onAuthStateChanged = (_: unknown, listener: (user: unknown) => void) => {
  listeners.push(listener)
  queueMicrotask(() => listener(auth.currentUser))
  return () => { listeners = listeners.filter((l) => l !== listener) }
}

// firebase/firestore
export const initializeFirestore = () => ({})
export const persistentLocalCache = () => ({})
export const persistentMultipleTabManager = () => ({})
export const connectFirestoreEmulator = () => { fake.emulators += 1 }
export const serverTimestamp = () => NOW
export const deleteField = () => REMOVE
export const collection = (_: unknown, name: string): Target => ({ collection: name, filters: [] })
export const doc = (parent: Partial<Target>, a?: string, b?: string): Target => {
  if (parent.collection) return { collection: parent.collection, id: a ?? `auto${String((serial += 1)).padStart(16, '0')}`, filters: [] }
  return { collection: a!, id: b, filters: [] }
}
export const where = (field: string, _: '==' | 'in', value: unknown) => (t: Target): Target => ({ ...t, filters: [...t.filters, { field, value }] })
export const orderBy = () => (t: Target): Target => t
export const limit = (max: number) => (t: Target): Target => ({ ...t, max })
export const query = (target: Target, ...parts: ((t: Target) => Target)[]): Target => parts.reduce((t, part) => part(t), target)
export const getDocs = async (target: Target) => { guard(target.collection); return read(target) }
export const onSnapshot = (target: Target, ...rest: unknown[]) => {
  const [next, error] = rest.filter((r) => typeof r === 'function') as [Watcher['next'], Watcher['error']]
  const watcher = { target, next, error }
  watchers.push(watcher)
  queueMicrotask(() => { if (watchers.includes(watcher)) next(read(target)) })
  return () => { watchers = watchers.filter((w) => w !== watcher) }
}
export const setDoc = async ({ collection: c, id }: Target, data: Data) => { guard(c); put(`${c}/${id}`, data); emit() }
export const updateDoc = async ({ collection: c, id }: Target, data: Data) => { guard(c); put(`${c}/${id}`, { ...docs.get(`${c}/${id}`), ...data }); emit() }
export const deleteDoc = async ({ collection: c, id }: Target) => { guard(c); docs.delete(`${c}/${id}`); emit() }
export const writeBatch = () => {
  const steps: { collection: string; run: () => void }[] = []
  const batch = {
    set: ({ collection: c, id }: Target, data: Data) => { steps.push({ collection: c, run: () => put(`${c}/${id}`, data) }); return batch },
    delete: ({ collection: c, id }: Target) => { steps.push({ collection: c, run: () => docs.delete(`${c}/${id}`) }); return batch },
    commit: async () => { steps.forEach((s) => guard(s.collection)); steps.forEach((s) => s.run()); emit() },
  }
  return batch
}
