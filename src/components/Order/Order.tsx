import { useEffect, useState } from 'react'
import Loading from '@/components/ui/Loading'
import Oops from '@/components/ui/Oops'
import { PHONE_NAMES, STORAGE } from '@/constants'
import { enter, leaveParty } from '@/helpers/orders'
import { useStored } from '@/helpers/useStored'
import { useUser } from '@/helpers/useUser'
import { Entry } from './Entry'
import { codeFrom } from './helpers'
import { Menu } from './Menu'
import type { Guest } from './types'

/** Page des invités : un pseudo, gardé d'une fois sur l'autre, le code de la soirée, puis la carte. */
export const Order = () => {
  const user = useUser()
  const [guest, setGuest] = useStored<Guest>(STORAGE.guest, { name: '', code: '' })
  const [linked] = useState(() => codeFrom(location.hash))
  const [inside, setInside] = useState(PHONE_NAMES.includes(guest.name) && (linked || codeFrom(guest.code)) !== '')
  const [problem, setProblem] = useState<string>()
  const [failed, setFailed] = useState(false)

  // Un nouveau lien remplace le code de la soirée d'avant.
  useEffect(() => {
    if (linked && linked !== guest.code) setGuest({ ...guest, code: linked })
  }, [])

  if (user === undefined || (inside && linked && guest.code === '')) return <main><Loading text="Connexion…" /></main>
  if (user && inside)
    return <Menu uid={user.uid} guest={guest} onLeave={(why) => { setProblem(why); setInside(false) }}
      onLogout={() => {
        // Même sans réseau, ce téléphone oublie tout de suite.
        leaveParty(user.uid).catch(() => undefined)
        setProblem(undefined)
        setGuest({ name: '', code: '' })
        setInside(false)
      }} />
  return (
    <>
      <Entry
        guest={guest}
        problem={problem}
        onEnter={(next) => {
          setProblem(undefined)
          setGuest(next)
          return enter().then(
            () => { setInside(true); return true },
            () => { setFailed(true); return false },
          )
        }}
      />
      {failed && <Oops onClose={() => setFailed(false)} />}
    </>
  )
}
