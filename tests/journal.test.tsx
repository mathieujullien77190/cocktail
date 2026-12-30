import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Logs from '@/components/Logs'
import { fake } from './fake-firebase'
import { button, change, click, stored, text, typeCode } from './tools'

const visit = (n: number, more = {}) => fake.seed(`visits/a_${n}`, { uid: 'abcdef', name: 'Titi', code: '1234', device: 'iPhone, Safari', at: 1000 + n, ...more })

const lines = () => within(screen.getByRole('list')).getAllByRole('listitem')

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
    await screen.findByText('Connexions (4), commandes (0)')
    const [last, second, other, first] = lines()
    expect(first.textContent).toContain('TitiConnexion · iPhone, Safari · abcd')
    expect(other.textContent).not.toContain('téléphone')
    expect(second.textContent).toContain('Titi : 2e téléphone')
    expect(last.textContent).not.toContain('téléphone')
  })
  it('verrouille chaque chiffre touché, et s’efface', async () => {
    fake.signedIn('moi')
    render(<Logs />)
    await screen.findByText('Code')
    click('1')
    expect(button('1').hasAttribute('disabled')).toBe(true)
    click('Effacer')
    expect(button('1').hasAttribute('disabled')).toBe(false)
  })
  it.each([['permission-denied', 'Mauvais code.'], ['unavailable', 'pas de chance']])('explique un refus : %s', async (code, message) => {
    render(<Logs />)
    await screen.findByText('Code')
    typeCode('5079')
    fake.failNext('readers', code)
    click('Valider')
    expect((await screen.findByRole('alert')).textContent).toContain(message)
    if (code === 'unavailable') click('OK')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button('5').hasAttribute('disabled')).toBe(false)
  })
  it('mêle les commandes aux connexions, la dernière en haut', async () => {
    fake.signedIn('moi')
    fake.seed('readers/moi', {})
    visit(0)
    fake.seed('orders/Titi_1', stored('abcdef', 'Titi', 'daiquiri', 'served', 2000, { servedAt: 60_000 }))
    fake.seed('orders/Ellanou_1', stored('Ellanou', 'Ellanou', 'summertime', 'todo', 3000))
    fake.seed('orders/bar_1', stored('bar', 'Manou', 'licorne', 'cancelled', 4000))
    render(<Logs />)
    await screen.findByText('Connexions (1), commandes (3)')
    const [bar, kid, mine, arrival] = lines().map((l) => l.textContent)
    expect(bar).toContain('Manou : Cocktail inconnuAnnulée · commandé par le bar')
    expect(kid).toContain('Ellanou : SummertimeEn attente · commandé par un invité')
    expect(mine).toMatch(/Titi : DaiquiriServi, .+ · abcd/)
    expect(arrival).toContain('Connexion')
  })
  it('ne redemande pas le code, date ce que le serveur n’a pas daté, et dit une panne', async () => {
    fake.signedIn('moi')
    fake.seed('readers/moi', {})
    render(<Logs />)
    await screen.findByText('Rien pour l’instant.')
    await change(() => fake.seed('visits/a_0', { uid: 'abcdef', name: 'Titi', device: 'x' }))
    expect(text()).toContain('Connexions (1), commandes (0)')
    await change(() => fake.breakWatch('visits'))
    expect(screen.getByRole('alert')).toBeTruthy()
  })
})
