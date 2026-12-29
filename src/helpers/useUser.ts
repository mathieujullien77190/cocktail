import { useEffect, useState } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { firebase } from './firebase'

/** `undefined` : pas encore su ; `null` : pas connecté. */
export const useUser = (): User | null | undefined => {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  useEffect(() => onAuthStateChanged(firebase().auth, setUser), [])
  return user
}
