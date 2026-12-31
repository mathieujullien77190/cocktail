import { useEffect, useState } from 'react'
import { LOADING_TURN } from '@/constants'
import { enter, watchParty } from '@/helpers/orders'
import type { Party } from '@/types'

/** La soirée, lue avant de demander un pseudo : commandes désactivées, il n'y en a pas besoin. `known` : lue, ou trop longue à venir. */
export const useCard = (user: { uid: string } | null | undefined): { party: Party | null; known: boolean } => {
  const [party, setParty] = useState<Party | null>(null)
  const [known, setKnown] = useState(false)
  const uid = user?.uid
  useEffect(() => {
    // Un échec ici n'est pas dit : l'entrée réessaie, et le dira.
    if (user === null) enter().catch(() => setKnown(true))
  }, [user])
  useEffect(() => {
    if (uid) return watchParty((found) => { setParty(found); setKnown(true) }, () => setKnown(true))
  }, [uid])
  useEffect(() => {
    const timer = setTimeout(() => setKnown(true), LOADING_TURN)
    return () => clearTimeout(timer)
  }, [])
  return { party, known }
}
