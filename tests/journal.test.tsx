import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Logs from '@/components/Logs'
import { fake } from './fake-firebase'
import { button, change, click, text, typeCode } from './tools'

const visit = (n: number, more = {}) => fake.seed(`visits/a_${n}`, { uid: 'abcdef', name: 'Titi', code: '1234', device: 'iPhone, Safari', at: 1000 + n, ...more })

describe('journal', () => {
  it('demande son code, puis montre les connexions', async () => {
    visit(0)
    visit(1, { name: 'Manou' })
    visit(2, { uid: 'ghijkl' })
    visit(3)
    render(<Logs />)
    await screen.findByText('Code')
    expect(button('Valider').hasAttribute('disabled')).toBe(true)
    typeCode('5079')
    click('Valider')
    await screen.findByText('Connexions (4)')
    const [first, other, second, again] = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(first.textContent).toContain('TitiiPhone, Safari · abcd')
    expect(other.textContent).not.toContain('téléphone')
    expect(second.textContent).toContain('Titi : 2e téléphone')
    expect(again.textContent).not.toContain('téléphone')
  })
  it.each([['permission-denied', 'Mauvais code.'], ['unavailable', 'Vérifie le réseau']])('explique un refus : %s', async (code, message) => {
    render(<Logs />)
    await screen.findByText('Code')
    typeCode('5079')
    fake.failNext('readers', code)
    click('Valider')
    expect((await screen.findByRole('alert')).textContent).toContain(message)
    expect(button('5').hasAttribute('disabled')).toBe(false)
  })
  it('ne redemande pas le code, date ce que le serveur n’a pas daté, et dit une panne', async () => {
    fake.signedIn('moi')
    fake.seed('readers/moi', {})
    render(<Logs />)
    await screen.findByText('Aucune connexion pour l’instant.')
    await change(() => fake.seed('visits/a_0', { uid: 'abcdef', name: 'Titi', device: 'x' }))
    expect(text()).toContain('Connexions (1)')
    await change(() => fake.breakWatch('visits'))
    expect(screen.getByRole('alert')).toBeTruthy()
  })
})
