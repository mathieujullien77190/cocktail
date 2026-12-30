import { act, fireEvent, screen, within } from '@testing-library/react'
import { vi } from 'vitest'
import type { Order, OrderStatus, Rating } from '@/types'

/** Une commande déjà lue, pour les calculs. */
export const orderOf = (cocktail: string, more: Partial<Order> = {}): Order => ({ id: `ana_${cocktail}`, uid: 'ana', name: 'Thibou', cocktail, status: 'served', at: 0, servedAt: 60_000, pending: false, ...more })

export const ratingOf = (cocktail: string, stars: number, uid = 'moi'): Rating => ({ uid, name: 'Thibou', cocktail, stars })

/** Une commande telle qu'elle est dans la base. */
export const stored = (uid: string, name: string, cocktail: string, status: OrderStatus = 'todo', at = Date.now(), more = {}) => ({ uid, name, cocktail, code: '1234', status, at, ...more })

export const button = (name: string | RegExp, inside: HTMLElement = document.body) => within(inside).getByRole('button', { name })
export const click = (name: string | RegExp, inside?: HTMLElement) => fireEvent.click(button(name, inside))
export const typeCode = (code: string) => [...code].forEach((d) => click(d))

/** Répond comme le service qui situe une adresse internet. */
export const placed = (ip: string, more = {}) => vi.stubGlobal('fetch', async () => ({ json: async () => ({ ip, ...more }) }))

/** Change la fausse base, et laisse React se mettre à jour. */
export const change = (work: () => void) => act(async () => { work() })
export const text = () => document.body.textContent ?? ''
/** La carte d'un cocktail ; ouvre d'abord son onglet, avec ou sans alcool, chez l'invité. */
export const article = (name: string) => {
  const card = screen.getByRole('heading', { name, hidden: true }).closest('article')!
  const section = card.closest('section')
  if (section?.hidden) click(section.getAttribute('aria-label')!)
  return card
}
