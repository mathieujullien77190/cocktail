import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { fake } from './fake-firebase'

vi.mock('firebase/app', () => import('./fake-firebase'))
vi.mock('firebase/auth', () => import('./fake-firebase'))
vi.mock('firebase/firestore', () => import('./fake-firebase'))

/** Ce que jsdom n'a pas. */
export const clipboard = { text: '', refuse: false }
window.scrollTo = () => undefined
Object.defineProperty(navigator, 'clipboard', {
  value: { writeText: async (text: string) => { if (clipboard.refuse) throw new Error('refusé'); clipboard.text = text } },
})

beforeEach(() => {
  fake.reset()
  localStorage.clear()
  // Jamais de vrai réseau dans les tests.
  vi.stubGlobal('fetch', async () => { throw new Error('pas de réseau') })
  location.hash = ''
  Object.assign(clipboard, { text: '', refuse: false })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
