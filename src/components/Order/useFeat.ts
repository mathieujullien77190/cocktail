import { useEffect, useRef, useState } from 'react'
import { achievementsOf } from '@/helpers/achievements'
import type { Order, Rating } from '@/types'

/** Annonce un haut fait débloqué, une seule fois, et jamais ceux d'avant l'ouverture de la page. */
export const useFeat = (orders: Order[], ratings: Rating[], loaded: boolean): [string | undefined, () => void] => {
  const [feat, setFeat] = useState<string>()
  const known = useRef<string[]>(undefined)
  const done = achievementsOf(orders, ratings).filter((a) => a.done)
  useEffect(() => {
    if (!loaded) return
    const fresh = done.find((a) => known.current && !known.current.includes(a.id))
    if (fresh) setFeat(`${fresh.icon} Haut fait débloqué : ${fresh.title}`)
    known.current = [...(known.current ?? []), ...done.map((a) => a.id)]
  }, [done.map((a) => a.id).join(), loaded])
  return [feat, () => setFeat(undefined)]
}
