import { useEffect, useState } from 'react'
import Loading from '@/components/ui/Loading'
import Oops from '@/components/ui/Oops'
import { LOADING_TURN, PHONE_NAMES, STORAGE } from '@/constants'
import { enter, leaveParty } from '@/helpers/orders'
import { useStored } from '@/helpers/useStored'
import { useUser } from '@/helpers/useUser'
import { Card } from './Card'
import { Entry } from './Entry'
import { Menu } from './Menu'
import type { Guest } from './types'
import { useCard } from './useCard'

/** Page des invités : un pseudo, gardé d'une fois sur l'autre, puis la carte. */
export const Order = () => {
  const user = useUser()
  const card = useCard(user)
  const [guest, setGuest] = useStored<Guest>(STORAGE.guest, { name: '' })
  const [inside, setInside] = useState(PHONE_NAMES.includes(guest.name))
  const [problem, setProblem] = useState<string>()
  const [failed, setFailed] = useState(false)
  // Le shaker fait au moins un tour, même si la carte est prête avant. Un refus l'arrête.
  const [shaking, setShaking] = useState(inside)

  useEffect(() => {
    if (!shaking) return
    const timer = setTimeout(() => setShaking(false), LOADING_TURN)
    return () => clearTimeout(timer)
  }, [shaking])

  const page = () => {
    if (card.party?.menu) return <Card party={card.party} />
    if (user === undefined || (!inside && !card.known)) return <main><Loading text="Connexion…" /></main>
    if (user && inside)
      return <Menu uid={user.uid} guest={guest} onLeave={(why) => { setProblem(why); setShaking(false); setInside(false) }}
        onLogout={() => {
          // Même sans réseau, ce téléphone oublie tout de suite.
          leaveParty(user.uid).catch(() => undefined)
          setProblem(undefined)
          setGuest({ name: '' })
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
