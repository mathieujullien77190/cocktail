import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { fake } from './fake-firebase'

vi.mock('firebase/app', () => import('./fake-firebase'))
vi.mock('firebase/auth', () => import('./fake-firebase'))
vi.mock('firebase/firestore', () => import('./fake-firebase'))

/** Ce que jsdom n'a pas. */
export const screenIs = { wide: false }
export const clipboard = { text: '', refuse: false }
window.scrollTo = () => undefined
window.matchMedia = () => ({ matches: screenIs.wide }) as MediaQueryList
Object.defineProperty(navigator, 'clipboard', {
  value: { writeText: async (text: string) => { if (clipboard.refuse) throw new Error('refusé'); clipboard.text = text } },
})

beforeEach(() => {
  fake.reset()
  localStorage.clear()
  location.hash = ''
  screenIs.wide = false
  Object.assign(clipboard, { text: '', refuse: false })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})
