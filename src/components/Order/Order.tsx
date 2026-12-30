import { useEffect, useState } from 'react'
import Loading from '@/components/ui/Loading'
import Oops from '@/components/ui/Oops'
import { LOADING_TURN, PHONE_NAMES, STORAGE } from '@/constants'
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
  // Le shaker fait au moins un tour, même si la carte est prête avant. Un refus l'arrête.
  const [shaking, setShaking] = useState(inside)

  // Un nouveau lien remplace le code de la soirée d'avant.
  useEffect(() => {
    if (linked && linked !== guest.code) setGuest({ ...guest, code: linked })
  }, [])
  useEffect(() => {
    if (!shaking) return
    const timer = setTimeout(() => setShaking(false), LOADING_TURN)
    return () => clearTimeout(timer)
  }, [shaking])

  const page = () => {
    if (user === undefined || (inside && linked && guest.code === '')) return <main><Loading text="Connexion…" /></main>
    if (user && inside)
      return <Menu uid={user.uid} guest={guest} onLeave={(why) => { setProblem(why); setShaking(false); setInside(false) }}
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
            setShaking(true)
            return enter().then(
              () => { setInside(true); return true },
              () => { setShaking(false); setFailed(true); return false },
            )
          }}
        />
        {failed && <Oops onClose={() => setFailed(false)} />}
      </>
    )
  }
  return <>{page()}{shaking && <div className="splash"><Loading text="Connexion…" /></div>}</>
}
