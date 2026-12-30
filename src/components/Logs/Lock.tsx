import { useState } from 'react'
import Keypad from '@/components/ui/Keypad'
import Oops from '@/components/ui/Oops'
import { CODE_SIZE } from '@/constants'
import { joinLogs, reasonOf } from '@/helpers/orders'
import type { LockProps } from './types'

/** Code vérifié par les règles de la base, demandé une seule fois par appareil. */
export const Lock = ({ uid }: LockProps) => {
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(false)
  const [problem, setProblem] = useState<string>()
  const open = () => {
    setWrong(false)
    joinLogs(uid, code).catch((e: { code?: string }) => {
      setCode('')
      if (e.code === 'permission-denied') setWrong(true)
      else setProblem(reasonOf(e))
    })
  }
  return (
    <main className="entry">
      <h1>Journal</h1>
      <Keypad label="Code" value={code} onChange={setCode} />
      <button type="button" className="action main" disabled={code.length < CODE_SIZE} onClick={open}>Valider</button>
      {wrong && <p role="alert" className="problem">Mauvais code.</p>}
      {problem && <Oops text={problem} onClose={() => setProblem(undefined)} />}
    </main>
  )
}
