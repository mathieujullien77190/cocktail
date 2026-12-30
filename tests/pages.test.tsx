import { act, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { text } from './tools'

beforeEach(() => {
  vi.resetModules()
  document.body.innerHTML = '<div id="root"></div>'
})
afterEach(() => vi.doUnmock('@/constants/firebase'))

describe('les quatre pages', () => {
  it.each([['main', 'Cocktails'], ['commande', 'Un cocktail ?'], ['hote', 'Mot de passe du bar'], ['journal', 'Journal']])('%s s’ouvre', async (page, seen) => {
    await act(async () => { await import(`../src/${page}.tsx`) })
    await waitFor(() => expect(text()).toContain(seen))
  })
  it.each(['commande', 'hote', 'journal'])('%s prévient quand la base n’est pas prête', async (page) => {
    vi.doMock('@/constants/firebase', () => ({ ORDERS_READY: false }))
    await act(async () => { await import(`../src/${page}.tsx`) })
    expect(screen.getByRole('heading').textContent).toBe('Bientôt')
  })
  it('ne mène au journal que depuis le bar', () => {
    const files = import.meta.glob(['../src/**/*.{ts,tsx}', '../*.html', '../README.md', '../public/*.{js,json,webmanifest}'], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>
    const naming = Object.entries(files).filter(([, body]) => /journal(\.html|\.tsx)/.test(body)).map(([path]) => path)
    expect(naming.sort()).toEqual(['../journal.html', '../src/components/Host/PartyPanel.tsx'])
    expect(files['../journal.html']).toContain('noindex')
  })
  it('se garde hors réseau, seulement une fois en ligne, et sans bloquer si c’est refusé', async () => {
    const register = vi.fn(async () => { throw new Error('refusé') })
    Object.defineProperty(navigator, 'serviceWorker', { value: { register }, configurable: true })
    vi.stubEnv('PROD', true)
    await act(async () => { await import('../src/main.tsx') })
    expect(register).toHaveBeenCalledWith('./sw.js')
    Reflect.deleteProperty(navigator, 'serviceWorker')
  })
})
