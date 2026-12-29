import { useEffect, useState } from 'react'

const read = <T,>(key: string, start: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? start : (JSON.parse(raw) as T)
  } catch {
    return start
  }
}

/** Un état gardé dans ce navigateur. */
export const useStored = <T,>(key: string, start: T): [T, (next: T) => void] => {
  const [value, setValue] = useState<T>(() => read(key, start))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Stockage refusé : la page marche, sans mémoire.
    }
  }, [key, value])
  return [value, setValue]
}
