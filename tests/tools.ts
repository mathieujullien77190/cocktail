import { act, fireEvent, screen, within } from '@testing-library/react'
import type { Order, OrderStatus, Rating } from '@/types'

/** Une commande déjà lue, pour les calculs. */
export const orderOf = (cocktail: string, more: Partial<Order> = {}): Order => ({ id: `ana_${cocktail}`, uid: 'ana', name: 'Titi', cocktail, status: 'served', at: 0, servedAt: 60_000, pending: false, ...more })

export const ratingOf = (cocktail: string, stars: number, uid = 'moi'): Rating => ({ uid, name: 'Titi', cocktail, stars })

/** Une commande telle qu'elle est dans la base. */
export const stored = (uid: string, name: string, cocktail: string, status: OrderStatus | 'ready' = 'todo', at = Date.now(), more = {}) => ({ uid, name, cocktail, code: '1234', status, at, ...more })

export const button = (name: string | RegExp, inside: HTMLElement = document.body) => within(inside).getByRole('button', { name })
export const click = (name: string | RegExp, inside?: HTMLElement) => fireEvent.click(button(name, inside))
export const typeCode = (code: string) => [...code].forEach((d) => click(d))

/** Change la fausse base, et laisse React se mettre à jour. */
export const change = (work: () => void) => act(async () => { work() })
export const text = () => document.body.textContent ?? ''
export const article = (name: string) => screen.getByRole('heading', { name }).closest('article')!
