import { useEffect, useState } from 'react'
import { enter, reasonOf, watchReader, watchVisits } from '@/helpers/orders'
import { useUser } from '@/helpers/useUser'
import type { Visit } from '@/types'
import { Lock } from './Lock'
import { VisitList } from './VisitList'

/** Page sans aucun lien vers elle. Ce qui protège, c'est le code, vérifié par les règles : le dépôt est public. */
export const Logs = () => {
  const user = useUser()
  const uid = user?.uid
  const [reader, setReader] = useState<boolean>()
  const [visits, setVisits] = useState<Visit[]>()
  const [problem, setProblem] = useState<string>()
  const fail = (e: { code?: string }) => setProblem(reasonOf(e))

  useEffect(() => {
    if (user === null) enter().catch(fail)
  }, [user])
  useEffect(() => {
    if (uid) return watchReader(uid, setReader, fail)
  }, [uid])
  useEffect(() => {
    if (reader) return watchVisits(setVisits, fail)
  }, [reader])

  if (problem) return <main><p role="alert" className="problem">{problem}</p></main>
  if (uid && reader === false) return <Lock uid={uid} />
  if (!visits) return <main><p>Chargement…</p></main>
  return (
    <main>
      <h1>Journal</h1>
      <h2>Connexions ({visits.length})</h2>
      <VisitList list={visits} />
    </main>
  )
}
