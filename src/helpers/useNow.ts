import { useEffect, useState } from 'react'

/** L'heure, rafraîchie de temps en temps : pour les minutes d'attente. */
export const useNow = (every = 20_000): number => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(timer)
  }, [every])
  return now
}
