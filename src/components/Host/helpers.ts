import { minutesText } from '@/helpers/format'

export const minutes = (ms: number): string => {
  const n = Math.floor(ms / 60_000)
  return n < 1 ? 'à l’instant' : `il y a ${minutesText(n)}`
}

/** Lien des invités. */
export const inviteUrl = (): string => new URL('./commande.html', location.href).href
