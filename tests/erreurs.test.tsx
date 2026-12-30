import { cleanup, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Guard from '@/components/Guard'
import { change, click, text } from './tools'

const OOPS = 'Une erreur est survenue, pas de chance'
const Broken = () => { throw new Error('cassé') }

it('remplace l’écran blanc quand l’affichage plante', () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  render(<Guard><Broken /></Guard>)
  expect(screen.getByRole('dialog', { name: OOPS })).toBeTruthy()
  // Le navigateur simulé ne sait pas recharger : il le dit, sans planter.
  click('Recharger la page')
  quiet.mockRestore()
})

it('montre une erreur que personne n’a traitée, et laisse la page', async () => {
  render(<Guard><p>La carte</p></Guard>)
  await change(() => window.dispatchEvent(new ErrorEvent('error', { message: 'ResizeObserver loop' })))
  expect(screen.queryByRole('dialog')).toBeNull()
  for (const event of [new Event('unhandledrejection'), new ErrorEvent('error', { error: new Error('cassé') })]) {
    await change(() => window.dispatchEvent(event))
    expect(screen.getByRole('dialog', { name: OOPS })).toBeTruthy()
    expect(text()).toContain('La carte')
    click('OK')
    expect(screen.queryByRole('dialog')).toBeNull()
  }
  cleanup()
  await change(() => window.dispatchEvent(new Event('unhandledrejection')))
  expect(text()).toBe('')
})
