import type { Visit } from '@/types'

/** De quoi distinguer deux téléphones à l'œil. */
export const signature = (uid: string): string => uid.slice(0, 4)

/** Rang de ce téléphone parmi ceux qui ont pris le même pseudo, dans l'ordre d'arrivée : 1, sauf partage. */
export const phoneRank = (visit: Visit, all: Visit[]): number => {
  const phones = new Set(all.filter((v) => v.name === visit.name).sort((a, b) => a.at - b.at).map((v) => v.uid))
  return [...phones].indexOf(visit.uid) + 1
}

export const moment = (at: number): string => new Date(at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
