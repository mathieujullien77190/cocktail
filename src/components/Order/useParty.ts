import { useEffect, useState } from 'react'
import { joinParty, logVisit, reasonOf, watchFor, watchHelped, watchMine, watchParty, watchQueue, watchRatings } from '@/helpers/orders'
import type { Order, Party, Rating } from '@/types'
import type { Guest, PartyView } from './types'

/** Entre dans la soirée et suit tout ce que la carte montre. */
export const useParty = (uid: string, guest: Guest, onLeave: (problem: string) => void): PartyView => {
  const [party, setParty] = useState<Party>()
  const [mine, setMine] = useState<Order[]>()
  const [forMe, setForMe] = useState<Order[]>([])
  const [queue, setQueue] = useState<Order[]>([])
  const [helped, setHelped] = useState<Order[]>([])
  const [ratings, setRatings] = useState<Rating[]>()
  const [member, setMember] = useState(false)
  const [live, setLive] = useState(true)
  const [problem, setProblem] = useState<string>()
  const fail = (e: { code?: string }) => setProblem(reasonOf(e))

  useEffect(() => watchParty(guest.code, (found) => (found ? setParty(found) : onLeave('Aucune soirée avec ce code.')), fail), [guest.code])
  useEffect(() => watchMine(uid, (orders, fresh) => { setMine(orders); setLive(fresh) }, fail), [uid])

  const found = Boolean(party)
  useEffect(() => {
    if (!found) return
    joinParty(uid, guest.code, guest.name).then(() => {
      setMember(true)
      void logVisit(uid, guest.code, guest.name)
    }, fail)
  }, [found, uid, guest.code, guest.name])
  useEffect(() => {
    if (!member) return
    const stops = [watchFor(guest.name, setForMe, fail), watchHelped(setHelped, fail), watchQueue(setQueue, fail), watchRatings(setRatings, fail)]
    return () => stops.forEach((stop) => stop())
  }, [member, guest.name])

  // Les siennes, celles d'un autre téléphone au même pseudo, et celles que le bar a passées.
  const all = [...new Map([...(mine ?? []).filter((o) => o.name === guest.name), ...forMe].map((o) => [o.id, o])).values()].sort((a, b) => a.at - b.at)
  // Sans réseau, un invité déjà entré garde sa carte.
  const ready = mine !== undefined && (member || !live)
  return { party: ready ? party : undefined, all, queue, helped, ratings, member, live, problem, setProblem }
}
