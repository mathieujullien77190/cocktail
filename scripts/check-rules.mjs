// Règles de la base, essayées sur la fausse base locale : npm run check:rules (demande Java)
import assert from 'node:assert/strict'
import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth'
import { collection, connectFirestoreEmulator, deleteDoc, deleteField, doc, getDoc, getDocs, getFirestore, query, serverTimestamp, setDoc, setLogLevel, terminate, updateDoc, where } from 'firebase/firestore'

setLogLevel('silent')
const PROJECT = 'demo-cocktail'
const someone = async (name) => {
  const app = initializeApp({ projectId: PROJECT, apiKey: 'demo' }, name)
  const auth = getAuth(app)
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  const db = getFirestore(app)
  connectFirestoreEmulator(db, '127.0.0.1', 8085)
  return { db, uid: (await signInAnonymously(auth)).user.uid }
}
const [ana, bob, host] = await Promise.all(['ana', 'bob', 'host'].map(someone))
const no = (work, why) => assert.rejects(work, { code: 'permission-denied' }, why)

// Le mot de passe se crée à la main dans la console : ici, en administrateur de la fausse base.
const PASSWORD = 'essai-local'
const saved = await fetch(`http://127.0.0.1:8085/v1/projects/${PROJECT}/databases/(default)/documents/secrets/bar`, { method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { password: { stringValue: PASSWORD } } }) })
assert(saved.ok)

const CODE = 'ABC234'
const orderOf = (who, more = {}) => ({ uid: who.uid, name: 'Ana', cocktail: 'daiquiri', code: CODE, status: 'todo', at: serverTimestamp(), ...more })
const put = (who, n, more, uid = who.uid) => setDoc(doc(who.db, 'orders', `${uid}_${n}`), orderOf(who, more))
const at = (who, id) => doc(who.db, 'orders', id)

await no(setDoc(doc(ana.db, 'hosts', ana.uid), {}), 'pas de bar sans mot de passe')
await no(setDoc(doc(ana.db, 'hosts', ana.uid), { password: 'faux' }), 'mauvais mot de passe')
await no(getDoc(doc(ana.db, 'secrets', 'bar')), 'le mot de passe ne se lit pas')
await no(setDoc(doc(ana.db, 'hosts', host.uid), { password: PASSWORD }), 'pas pour l’appareil d’un autre')
await setDoc(doc(host.db, 'hosts', host.uid), { password: PASSWORD })
await no(getDoc(doc(host.db, 'secrets', 'bar')), 'même le bar ne le relit pas')
await no(getDoc(doc(ana.db, 'hosts', host.uid)), 'ni par le document du bar')
await no(setDoc(doc(ana.db, 'parties', CODE), { open: true, at: serverTimestamp() }), 'un invité n’ouvre pas de soirée')
await no(put(ana, 1), 'soirée inconnue')
await setDoc(doc(host.db, 'parties', CODE), { open: false, at: serverTimestamp() })
await no(put(ana, 1), 'soirée fermée')
await updateDoc(doc(host.db, 'parties', CODE), { open: true })
assert((await getDoc(doc(ana.db, 'parties', CODE))).exists())
await no(getDocs(collection(ana.db, 'parties')), 'les codes ne se cherchent pas')

for (const [why, more] of Object.entries({ 'pseudo vide': { name: '  ' }, 'pseudo trop long': { name: 'x'.repeat(21) }, 'déjà servi': { status: 'served' }, 'heure inventée': { at: new Date(0) }, 'champ en plus': { note: 'x' }, 'pour un autre': { uid: bob.uid }, 'mauvais code': { code: 'ZZZ999' } })) await no(put(ana, 1, more), why)
await no(put(ana, 1, {}, bob.uid), 'au numéro d’un autre')
await no(put(ana, 2), 'numéro sauté')

await put(ana, 1)
await no(put(ana, 2), 'une seule commande à la fois')
await no(put(ana, 1), 'une commande ne se change pas')
await no(updateDoc(at(ana, `${ana.uid}_1`), { status: 'ready' }), 'l’invité ne change pas l’état')
await no(getDoc(at(bob, `${ana.uid}_1`)), 'pas la commande d’un autre')
await no(deleteDoc(at(bob, `${ana.uid}_1`)), 'pas d’annulation pour un autre')
await no(getDocs(collection(ana.db, 'orders')), 'pas toutes les commandes')
assert.equal((await getDocs(query(collection(ana.db, 'orders'), where('uid', '==', ana.uid)))).size, 1)
await deleteDoc(at(ana, `${ana.uid}_1`))
await put(ana, 1)

await no(updateDoc(at(host, `${ana.uid}_1`), { name: 'Autre' }), 'l’hôte ne change que l’état')
await updateDoc(at(host, `${ana.uid}_1`), { status: 'ready', servedAt: deleteField() })
await no(deleteDoc(at(ana, `${ana.uid}_1`)), 'trop tard pour annuler')
await put(ana, 2)
await no(updateDoc(at(host, `${ana.uid}_1`), { status: 'served' }), 'servi sans heure')
await updateDoc(at(host, `${ana.uid}_1`), { status: 'served', servedAt: serverTimestamp() })
await updateDoc(at(host, `${ana.uid}_1`), { status: 'ready', servedAt: deleteField() })
await put(bob, 1)
assert.equal((await getDocs(collection(host.db, 'orders'))).size, 3)
for (const d of (await getDocs(collection(host.db, 'orders'))).docs) await deleteDoc(d.ref)
await deleteDoc(doc(host.db, 'parties', CODE))

console.log('Règles : tout est bon')
await Promise.all([ana, bob, host].map((w) => terminate(w.db)))
process.exit(0)
