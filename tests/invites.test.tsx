import { act, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import Order from '@/components/Order'
import { PHONE_NAMES, STORAGE } from '@/constants'
import { fake } from './fake-firebase'
import { screenIs, clipboard } from './setup'
import { article, button, change, click, stored, text, typeCode } from './tools'

const known = (code = '1234', name = 'Titi') => localStorage.setItem(STORAGE.guest, JSON.stringify({ name, code }))
/** Entre comme un invité déjà connu de ce téléphone. */
const enter = async (name = 'Titi') => {
  known('1234', name)
  fake.signedIn('moi')
  render(<Order />)
  await screen.findByRole('heading', { name })
  await waitFor(() => expect(fake.watching('ratings')).toBe(1))
  await act(async () => undefined)
}
const mine = () => screen.getByRole('heading', { name: 'Mes commandes' }).parentElement!
const status = (id: string, value: string, more = {}) => change(() => fake.seed(`orders/${id}`, { ...stored('moi', 'Titi', 'daiquiri'), status: value, ...more }))

beforeEach(() => fake.seed('parties/1234', { open: true, at: Date.now() }))

describe('entrée', () => {
  it('demande un pseudo de la liste et le code, puis de confirmer', async () => {
    render(<Order />)
    await screen.findByText('Un cocktail ?')
    for (const n of PHONE_NAMES) expect(button(n)).toBeTruthy()
    typeCode('1234')
    expect(button('Valider').hasAttribute('disabled')).toBe(true)
    click('Titi')
    click('Valider')
    click('Corriger')
    click('Manou')
    click('Valider')
    for (const n of ['Ellanou', 'Cyielou', 'Charlinou']) expect(screen.queryByRole('button', { name: n })).toBeNull()
    expect(text()).toContain('Tu es Manou ?')
    click('Confirmer')
    expect(button('Connexion…').hasAttribute('disabled')).toBe(true)
    await screen.findByRole('heading', { name: 'Manou' })
    expect(JSON.parse(localStorage.getItem(STORAGE.guest)!)).toEqual({ name: 'Manou', code: '1234' })
    expect(fake.get('members/moi')).toEqual({ code: '1234', name: 'Manou' })
    expect(fake.get('visits/moi_0')).toMatchObject({ name: 'Manou' })
  })
  it('verrouille chaque chiffre touché, et s’efface', async () => {
    render(<Order />)
    await screen.findByText('Un cocktail ?')
    click('1')
    expect(button('1').hasAttribute('disabled')).toBe(true)
    click('Effacer')
    expect(button('1').hasAttribute('disabled')).toBe(false)
    typeCode('5079')
    expect(button('1').hasAttribute('disabled')).toBe(true)
  })
  it('revient au pavé si la connexion échoue', async () => {
    fake.failNext('auth')
    render(<Order />)
    await screen.findByText('Un cocktail ?')
    click('Titi')
    typeCode('1234')
    click('Valider')
    click('Confirmer')
    await screen.findByText(/Connexion impossible/)
    expect(text()).toContain('Un cocktail ?')
  })
  it('refuse un code sans soirée, mais pas seulement parce que le réseau manque', async () => {
    known('9999')
    fake.signedIn('moi')
    fake.setMeta({ fromCache: true })
    render(<Order />)
    await act(async () => undefined)
    expect(text()).toContain('Chargement…')
    await change(() => fake.setMeta({ fromCache: false }))
    expect(text()).toContain('Aucune soirée avec ce code.')
  })
  it('préfère le code du lien à celui d’une ancienne soirée', async () => {
    known('9999')
    fake.signedIn('moi')
    location.hash = '#1234'
    render(<Order />)
    await screen.findByRole('heading', { name: 'Titi' })
  })
  it('attend le code du lien quand le téléphone n’en a pas', async () => {
    known('')
    fake.signedIn('moi')
    location.hash = '#1234'
    render(<Order />)
    expect(text()).toContain('Connexion…')
    await screen.findByRole('heading', { name: 'Titi' })
  })
  it('oublie un pseudo qui n’est plus dans la liste', async () => {
    localStorage.setItem(STORAGE.guest, JSON.stringify({ name: 'Inconnu', code: '1234' }))
    render(<Order />)
    await screen.findByText('Un cocktail ?')
    expect(PHONE_NAMES.every((n) => button(n).getAttribute('aria-pressed') === 'false')).toBe(true)
  })
})

describe('commander', () => {
  it('envoie une commande, l’affiche, et bloque les autres', async () => {
    await enter()
    expect(text()).toContain('Rien pour l’instant')
    click('Commander', article('Daiquiri'))
    await waitFor(() => expect(fake.get('orders/moi_1')).toMatchObject({ name: 'Titi', cocktail: 'daiquiri', code: '1234', status: 'todo' }))
    expect(document.querySelector('main')!.dataset.view).toBe('commandes')
    expect(mine().textContent).toContain('En attente')
    expect(text()).toContain('Une commande à la fois')
    expect(button('Commander', article('Planteur')).hasAttribute('disabled')).toBe(true)
  })
  it('estime l’attente avant et après la commande, file comprise', async () => {
    await enter()
    expect(article('Vodka Sunrise').textContent).toContain('Prêt dans ≈ 3 min, estimé')
    await change(() => fake.seed('orders/a_1', stored('a', 'Manou', 'daiquiri', 'todo', 100)))
    expect(article('Vodka Sunrise').textContent).toContain('≈ 9 min')
    click('Commander', article('Vodka Sunrise'))
    await waitFor(() => expect(mine().textContent).toContain('≈ 9 min'))
    expect(article('Vodka Sunrise').textContent).not.toContain('Prêt dans')
    await change(() => fake.drop('orders/a_1'))
    expect(mine().textContent).toContain('≈ 3 min')
  })
  it('suit la commande, et ne se débloque qu’une fois servie', async () => {
    await enter()
    await status('moi_1', 'taken')
    expect(mine().textContent).toContain('En préparation')
    expect(within(mine()).queryByRole('button', { name: 'Annuler' })).toBeNull()
    expect(button('Commander', article('Planteur')).hasAttribute('disabled')).toBe(true)
    await status('moi_1', 'served', { servedAt: Date.now() })
    expect(button('Commander', article('Planteur')).hasAttribute('disabled')).toBe(false)
  })
  it('annule tant que le bar n’a pas pris la commande ; elle reste affichée jusqu’à la suivante', async () => {
    await enter()
    await status('moi_1', 'todo')
    click('Annuler', mine())
    await waitFor(() => expect(mine().textContent).toContain('Annulée'))
    await status('moi_2', 'todo')
    expect(mine().textContent).not.toContain('Annulée')
  })
  it('montre ce que le bar a commandé pour ce pseudo, sans le bloquer', async () => {
    await enter()
    await change(() => fake.seed('orders/bar_1', stored('bar', 'Titi', 'licorne')))
    expect(mine().textContent).toContain('Cocktail inconnu')
    expect(within(mine()).queryByRole('button', { name: 'Annuler' })).toBeNull()
    expect(button('Commander', article('Planteur')).hasAttribute('disabled')).toBe(false)
  })
  it('dit que l’envoi est en cours, et que le réseau manque', async () => {
    await enter()
    await status('moi_1', 'todo')
    await change(() => fake.setMeta({ hasPendingWrites: true, fromCache: true }))
    expect(text()).toContain('Envoi en cours…')
    expect(text()).toContain('Pas de réseau')
  })
  it('s’arrête à vingt commandes, ou quand le bar ferme', async () => {
    await enter()
    for (let i = 1; i <= 20; i += 1) await status(`moi_${i}`, 'served', { servedAt: Date.now() })
    expect(text()).toContain('Limite atteinte : 20 commandes')
    await change(() => fake.seed('parties/1234', { open: false, at: Date.now() }))
    expect(text()).toContain('Le bar ne prend plus de commandes.')
  })
  it('dit quand une commande ne passe pas', async () => {
    await enter()
    fake.failNext('orders', 'resource-exhausted')
    click('Commander', article('Daiquiri'))
    await screen.findByText(/limite gratuite/)
  })
  it('garde les avertissements d’alcool et d’œuf cru avant le bouton', async () => {
    await enter()
    expect(article('Andrea’s Clover Club').textContent).toMatch(/cru/)
    expect(article('Daiquiri').textContent).toMatch(/enceinte/)
  })
  it('ressort quand la soirée disparaît', async () => {
    await enter()
    await change(() => fake.drop('parties/1234'))
    expect(text()).toContain('Aucune soirée avec ce code.')
  })
  it.each([false, true])('se déconnecte : le téléphone oublie, même (réseau coupé : %s)', async (cut) => {
    await enter()
    if (cut) fake.failNext('members')
    click('Me déconnecter')
    await screen.findByText('Un cocktail ?')
    expect(JSON.parse(localStorage.getItem(STORAGE.guest)!)).toEqual({ name: '', code: '' })
    expect(button('Titi').getAttribute('aria-pressed')).toBe('false')
    expect(button('Valider').hasAttribute('disabled')).toBe(true)
    expect(fake.paths('members')).toHaveLength(cut ? 1 : 0)
  })
})

describe('erreurs de lecture', () => {
  it.each(['parties', 'orders', 'ratings'])('les affiche : %s', async (name) => {
    await enter()
    await change(() => fake.breakWatch(name))
    expect(screen.getByRole('alert').textContent).toContain('Ça n’est pas passé')
  })
  it('les affiche même avant la carte', async () => {
    known()
    fake.signedIn('moi')
    fake.setMeta({ fromCache: true })
    fake.drop('parties/1234')
    render(<Order />)
    await act(async () => undefined)
    await change(() => fake.breakWatch('parties'))
    expect(text()).toContain('Ça n’est pas passé')
  })
  it('dit quand l’accès à la soirée est refusé', async () => {
    known()
    fake.signedIn('moi')
    fake.failNext('members')
    render(<Order />)
    await screen.findByText(/Ça n’est pas passé/)
  })
})

describe('réseau coupé', () => {
  it('laisse la carte sans réseau, à qui était déjà entré', async () => {
    known()
    fake.signedIn('moi')
    fake.failNext('members')
    fake.setMeta({ fromCache: true })
    render(<Order />)
    await screen.findByRole('heading', { name: 'Titi' })
    expect(text()).toContain('Pas de réseau')
  })
})

describe('commander pour qui n’a pas de téléphone', () => {
  it.each([['Flopidou', 'Ellanou'], ['Aliçou', 'Cyielou'], ['Jackou', 'Charlinou']])('%s commande pour %s, sans alcool, en plus de la sienne', async (name, other) => {
    await enter(name)
    click('Commander', article('Virgin Sunrise'))
    await waitFor(() => expect(fake.get('orders/moi_1')).toBeDefined())
    click(`Pour ${other}`)
    expect(button('Sans alcool seulement', article('Daiquiri')).hasAttribute('disabled')).toBe(true)
    click('Commander', article('Summertime'))
    await waitFor(() => expect(fake.get(`orders/${other}_1`)).toMatchObject({ uid: other, name: other, cocktail: 'summertime' }))
    expect(text()).toContain(`Une commande à la fois pour ${other}`)
    const hers = screen.getByRole('heading', { name: `Pour ${other}` }).parentElement!
    click('Annuler', hers)
    await waitFor(() => expect(hers.textContent).toContain('Annulée'))
    click('Pour moi')
    if (name !== 'Aliçou') expect(button('Commander', article('Daiquiri'))).toBeTruthy()
    await change(() => fake.seed(`orders/${other}_1`, stored(other, other, 'summertime', 'served', Date.now(), { servedAt: Date.now() })))
    expect(within(hers).queryByRole('button', { name: '5 sur 5' })).toBeNull()
  })
})

it('grise l’alcool sans le cacher, pour qui n’en prend pas', async () => {
  await enter('Aliçou')
  expect(button('Sans alcool seulement', article('Daiquiri')).hasAttribute('disabled')).toBe(true)
  expect(article('Daiquiri').className).toContain('refused')
  expect(button('Commander', article('Summertime')).hasAttribute('disabled')).toBe(false)
})

describe('étoiles', () => {
  const served = (id: string, cocktail: string) => change(() => fake.seed(`orders/${id}`, stored('moi', 'Titi', cocktail, 'served', Date.now(), { servedAt: Date.now() })))
  it('note en un clic, change la note, et montre la moyenne', async () => {
    await enter()
    await served('moi_1', 'summertime')
    click('4 sur 5', mine())
    await waitFor(() => expect(fake.get('ratings/moi_summertime')).toEqual({ uid: 'moi', name: 'Titi', cocktail: 'summertime', stars: 4, order: 'moi_1' }))
    expect(article('Summertime').textContent).toContain('★ 4 sur 5 (1 note)')
    await change(() => fake.seed('ratings/autre_summertime', { uid: 'autre', name: 'Manou', cocktail: 'summertime', stars: 5 }))
    expect(article('Summertime').textContent).toContain('★ 4,5 sur 5 (2 notes)')
    click('2 sur 5', mine())
    await waitFor(() => expect(article('Summertime').textContent).toContain('★ 3,5'))
  })
  it('ne se propose pas avant le service, et accepte un cocktail retiré de la carte', async () => {
    await enter()
    await status('moi_1', 'taken')
    expect(screen.queryByRole('button', { name: '5 sur 5' })).toBeNull()
    await served('moi_1', 'licorne')
    expect(button('5 sur 5')).toBeTruthy()
  })
  it('annonce un haut fait débloqué, une seule fois', async () => {
    await enter()
    const three = ['summertime', 'virgin-sunrise', 'virgin-colada']
    for (const [i, c] of three.entries()) await served(`moi_${i + 1}`, c)
    click('Stats')
    for (const c of three) await change(() => fake.seed(`ratings/moi_${c}`, { uid: 'moi', name: 'Titi', cocktail: c, stars: 5 }))
    expect(text()).toContain('Haut fait débloqué : Tout est parfait')
    click('Cocktails')
    expect(text()).not.toContain('Haut fait débloqué')
  })
  it('cache ce que sont les hauts faits pas encore débloqués', async () => {
    await enter()
    expect(screen.getByText('Hauts faits (0 sur 7)')).toBeTruthy()
    expect(screen.getAllByRole('img', { name: 'Haut fait caché' })).toHaveLength(7)
    expect(text()).not.toContain('Palais difficile')
  })
})

describe('stats', () => {
  it('ne lit toute la soirée qu’une fois l’onglet ouvert', async () => {
    await enter()
    const before = fake.watching('orders')
    click('Stats')
    await screen.findByRole('heading', { name: 'La soirée' })
    expect(fake.watching('orders')).toBe(before + 1)
    expect(text()).toContain('Il se remplit dès le premier verre servi.')
    await change(() => fake.breakWatch('orders'))
    expect(screen.getByRole('alert')).toBeTruthy()
  })
  it('montre les siennes, le classement, les notes et le repère santé', async () => {
    const at = Date.now()
    fake.seed('orders/a_1', stored('a', 'Manou', 'daiquiri', 'served', at, { servedAt: at + 1000 }))
    fake.seed('orders/a_2', stored('a', 'Manou', 'daiquiri', 'served', at, { servedAt: at + 1000 }))
    fake.seed('orders/moi_1', stored('moi', 'Titi', 'daiquiri', 'served', at, { servedAt: at + 1000 }))
    for (const [id, stars] of [['daiquiri', 5], ['planteur', 3], ['summertime', 3], ['licorne', 5]] as const) fake.seed(`ratings/a_${id}`, { uid: 'a', name: 'Manou', cocktail: id, stars })
    screenIs.wide = true
    await enter()
    const people = (await screen.findByRole('heading', { name: 'Classement des invités' })).nextElementSibling!
    expect([...people.children].map((li) => li.textContent)).toEqual(['1Manou2 verres', '2Titi1 verre'])
    expect(text()).toContain('Les mieux notés')
    expect(text()).toContain('Rhum')
    expect(text()).toContain('verres standard d’alcool par personne en moyenne')
    expect(text()).toContain('Qui a bu ne conduit pas')
    click('Copier le bilan')
    await screen.findByText('Bilan copié')
    expect(clipboard.text).toContain('Bilan de la soirée')
    clipboard.refuse = true
    click('Bilan copié')
    await screen.findByText('Copie refusée')
  })
  it('se passe du repère santé et des bouteilles sans alcool', async () => {
    fake.seed('orders/moi_1', stored('moi', 'Titi', 'summertime', 'served', Date.now(), { servedAt: Date.now() }))
    screenIs.wide = true
    await enter()
    await screen.findByRole('heading', { name: 'Classement des invités' })
    expect(text()).not.toContain('Bouteilles vidées')
  })
})
