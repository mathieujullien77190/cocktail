import { useState } from 'react'
import Keypad from '@/components/ui/Keypad'
import { CODE_SIZE } from '@/constants'
import { joinLogs } from '@/helpers/orders'
import type { LockProps } from './types'

/** Code vérifié par les règles de la base, demandé une seule fois par appareil. */
export const Lock = ({ uid }: LockProps) => {
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState<string>()
  const open = () => {
    setProblem(undefined)
    joinLogs(uid, code).catch((e: { code?: string }) => {
      setCode('')
      setProblem(e.code === 'permission-denied' ? 'Mauvais code.' : 'Ça n’est pas passé. Vérifie le réseau et réessaie.')
    })
  }
  return (
    <main className="entry">
      <h1>Journal</h1>
      <Keypad label="Code" value={code} onChange={setCode} />
      <button type="button" className="action main" disabled={code.length < CODE_SIZE} onClick={open}>Valider</button>
      {problem && <p role="alert" className="problem">{problem}</p>}
    </main>
  )
}
