import { minutesText } from '@/helpers/format'

export const minutes = (ms: number): string => {
  const n = Math.floor(ms / 60_000)
  return n < 1 ? 'à l’instant' : `il y a ${minutesText(n)}`
}

/** Lien des invités : le code est après #, il ne part pas dans les journaux du serveur. */
export const inviteUrl = (code: string): string => new URL(`./commande.html#${code}`, location.href).href
