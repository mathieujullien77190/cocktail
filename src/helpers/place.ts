import type { Place } from '@/types'

/** En IPv4 seulement : là, tous les appareils d'un même wifi ont la même adresse. */
const SERVICE = 'https://ipv4.geojs.io/v1/ip/geo.json'
const WAIT = 4000
/** Comme dans les règles. */
const MAX = 60

/** Empreinte courte d'une adresse : de quoi comparer deux réseaux, sans garder ni pouvoir retrouver l'adresse. */
export const networkOf = (ip: string): string =>
  ([...ip].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16_777_619) >>> 0, 2_166_136_261) % 65_536).toString(16).padStart(4, '0')

/** Ville et opérateur, à peu près, d'après l'adresse internet ; rien si le service ne répond pas. */
export const thisPlace = async (): Promise<Place | undefined> => {
  try {
    const { ip, city, organization_name: carrier } = await (await fetch(SERVICE, { signal: AbortSignal.timeout(WAIT) })).json()
    return { place: [city, carrier].filter(Boolean).join(', ').slice(0, MAX), network: networkOf(ip) }
  } catch {
    return undefined
  }
}
