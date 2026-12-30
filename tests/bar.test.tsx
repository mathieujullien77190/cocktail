import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Host from '@/components/Host'
import { NAMES, RECIPES, STORAGE } from '@/constants'
import { fake } from './fake-firebase'
import { clipboard } from './setup'
import { button, change, click, stored, text, typeCode } from './tools'

/** Ouvre la page sur un appareil déjà du bar. */
const open = async (party = true) => {
  fake.signedIn('hote')
  fake.seed('hosts/hote', {})
  if (party) fake.seed('parties/1234', { open: true, at: Date.now() })
  render(<Host />)
  await screen.findByText(/En attente/)
}
const put = (id: string, name: string, cocktail: string, status = 'todo', more = {}) => change(() => fake.seed(`orders/${id}`, { ...stored(id.split('_')[0], name, cocktail), status, ...more }))
const row = (name: string) => [...document.querySelectorAll<HTMLElement>('.queue > li')].find((li) => li.textContent!.includes(`pour ${name}`))!
const statusOf = (id: string) => fake.get(`orders/${id}`)!.status

describe('mot de passe', () => {
  const ask = async () => {
    render(<Host />)
    const input = await screen.findByLabelText('Mot de passe du bar')
    expect(button('Voir les commandes').hasAttribute('disabled')).toBe(true)
    fireEvent.change(input, { target: { value: 'essai' } })
  }
  it('ouvre le bar une fois vérifié par le serveur, pas avant', async () => {
    await ask()
    fake.setMeta({ hasPendingWrites: true })
    click('Voir les commandes')
    await act(async () => undefined)
    expect(text()).toContain('Demandé une seule fois')
    await change(() => fake.setMeta({ hasPendingWrites: false }))
    expect(text()).toContain('En attente')
  })
  it.each([['permission-denied', 'Mauvais mot de passe.'], ['unavailable', 'Vérifie le réseau']])('explique un refus : %s', async (code, message) => {
    await ask()
    fake.failNext('hosts', code)
    click('Voir les commandes')
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain(message))
  })
  it('dit quand la connexion ou la lecture échoue', async () => {
    fake.failNext('auth')
    render(<Host />)
    await screen.findByText(/Ça n’est pas passé/)
  })
  it('dit quand l’appareil ne peut pas être vérifié', async () => {
    await open()
    await change(() => fake.breakWatch('hosts'))
    expect(text()).toContain('Ça n’est pas passé')
  })
})

describe('soirée', () => {
  it('s’ouvre avec un code, se ferme, se rouvre', async () => {
    await open(false)
    expect(text()).toContain('Ouvre d’abord une soirée')
    expect(button('Ouvrir la soirée').hasAttribute('disabled')).toBe(true)
    typeCode('5079')
    click('Ouvrir la soirée')
    await screen.findByText('5079')
    expect(text()).toContain('Board')
    click('Fermer les commandes')
    await screen.findByText(/commandes fermées/)
    click('Rouvrir pour 24 h')
    await screen.findByText(/commandes ouvertes/)
  })
  it('montre le carré au centre en touchant le code, un clic le cache', async () => {
    await open()
    const code = 'Code 1234, montrer le carré à scanner'
    click(code)
    expect(document.querySelector('.popup .qr svg')).not.toBeNull()
    click('Fermer le carré')
    expect(document.querySelector('.popup')).toBeNull()
    click(code)
    fireEvent.keyDown(button('Fermer le carré'), { key: 'a' })
    fireEvent.keyDown(button('Fermer le carré'), { key: 'Escape' })
    expect(document.querySelector('.popup')).toBeNull()
  })
  it('se déconnecte par la croix, après confirmation', async () => {
    await open()
    click('Déconnecter le bar')
    click('Rester')
    fake.failNext('hosts')
    click('Déconnecter le bar')
    click('Déconnecter')
    await screen.findByRole('alert')
    click('Déconnecter')
    await screen.findByLabelText('Mot de passe du bar')
    expect(fake.paths('hosts')).toEqual([])
  })
  it('copie le lien des invités', async () => {
    await open()
    click('Copier le lien')
    await screen.findByText('Lien copié')
    expect(clipboard.text).toMatch(/commande\.html#1234$/)
    clipboard.refuse = true
    click('Lien copié')
    await screen.findByText('Copie refusée par le navigateur.')
  })
  it('change de code', async () => {
    await open()
    click('Changer le code')
    typeCode('5678', )
    click('Enregistrer ce code')
    await screen.findByText('5678')
    expect(fake.paths('parties')).toEqual(['parties/5678'])
  })
  it('ne s’efface qu’après confirmation', async () => {
    await open()
    await put('a_1', 'Titi', 'daiquiri')
    click('Effacer la soirée')
    click('Garder')
    expect(fake.paths('orders')).toHaveLength(1)
    click('Effacer la soirée')
    click('Oui, tout effacer')
    await waitFor(() => expect([...fake.paths('orders'), ...fake.paths('parties')]).toEqual([]))
  })
  it('dit quand ça ne passe pas', async () => {
    await open()
    fake.failNext('parties')
    click('Fermer les commandes')
    await screen.findByRole('alert')
  })
})

describe('commandes', () => {
  it('prend, rend à la file, puis sert', async () => {
    await open()
    await put('a_1', 'Titi', 'daiquiri')
    expect(document.title).toBe('(1) Bar')
    click('Prendre', row('Titi'))
    await screen.findByText('En préparation (1)')
    expect(row('Titi').querySelector('details')!.open).toBe(true)
    fireEvent.click(within(row('Titi')).getByLabelText('Annuler : En préparation'))
    await waitFor(() => expect(statusOf('a_1')).toBe('todo'))
    click('Prendre', row('Titi'))
    await screen.findByText('En préparation (1)')
    click('Servi', row('Titi'))
    await screen.findByText('Servis (1)')
    expect(fake.get('orders/a_1')!.servedAt).toBeDefined()
    expect(document.title).toBe('Bar')
  })
  it('supprime une commande servie et sa note, après confirmation', async () => {
    fake.seed('ratings/a_daiquiri', { uid: 'a', name: 'Titi', cocktail: 'daiquiri', stars: 5, order: 'a_1' })
    fake.seed('ratings/b_daiquiri', { uid: 'b', name: 'Manou', cocktail: 'daiquiri', stars: 3, order: 'b_1' })
    await open()
    await put('a_1', 'Titi', 'daiquiri', 'served', { servedAt: Date.now() })
    click('Supprimer', row('Titi'))
    click('Non', row('Titi'))
    expect(statusOf('a_1')).toBe('served')
    click('Supprimer', row('Titi'))
    click('Oui, supprimer', row('Titi'))
    await waitFor(() => expect(fake.get('orders/a_1')).toBeUndefined())
    expect(fake.paths('ratings')).toEqual(['ratings/b_daiquiri'])
    expect(text()).not.toContain('Servis (')
  })
  it('refuse une commande', async () => {
    await open()
    await put('a_1', 'Titi', 'daiquiri')
    click('Refuser', row('Titi'))
    await waitFor(() => expect(statusOf('a_1')).toBe('cancelled'))
  })
  it('résume la file, et compte les verres avec alcool de chacun', async () => {
    await open()
    const at = Date.now() - 600_000
    for (const [i, status] of ['served', 'served', 'todo'].entries()) await put(`a_${i + 1}`, 'Titi', 'daiquiri', status, { at: at + i, servedAt: at + 9 })
    await put('b_1', 'Manou', 'licorne')
    await put('c_1', 'Gregou', 'planteur')
    expect(text()).toContain('1 Daiquiri, 1 Inconnu, 1 Planteur')
    expect(text()).toContain('3e verre avec alcool')
    expect(text()).toContain('1er verre avec alcool')
    expect(row('Manou').textContent).toContain('Cocktail inconnu')
    expect(text()).toContain('il y a 9 min')
  })
  it('montre la recette et ses avertissements', async () => {
    await open()
    for (const [i, r] of RECIPES.entries()) await put(`a${i}_1`, NAMES[0], r.id)
    for (const r of RECIPES) {
      expect(text()).toContain(r.steps[0])
      if (r.warning) expect(text()).toContain(r.warning.text)
    }
  })
  it('bloque un invité, puis le débloque', async () => {
    await open()
    await put('a_1', 'Titi', 'daiquiri')
    click('Bloquer Titi')
    await screen.findByText('Bloqués (1)')
    expect(statusOf('a_1')).toBe('cancelled')
    fake.failNext('blocked')
    click('Débloquer')
    await screen.findByRole('alert')
    click('Débloquer')
    await waitFor(() => expect(fake.paths('blocked')).toEqual([]))
  })
  it('dit quand un bouton ne passe pas, et quand le réseau manque', async () => {
    await open()
    await put('a_1', 'Titi', 'daiquiri')
    fake.failNext('orders')
    click('Prendre', row('Titi'))
    await screen.findByRole('alert')
    await change(() => fake.breakWatch('orders', 'resource-exhausted'))
    expect(text()).toContain('limite gratuite')
    await change(() => fake.setMeta({ fromCache: true }))
    expect(text()).toContain('Pas de réseau')
  })
})

describe('commander pour quelqu’un', () => {
  const take = () => document.querySelector<HTMLElement>('.take')!
  it('demande qui et quoi, puis envoie', async () => {
    await open()
    click('Commander')
    expect(document.querySelector('main')!.dataset.view).toBe('prise')
    expect(button('Choisis qui et quoi').hasAttribute('disabled')).toBe(true)
    click('Titi', take())
    expect(button('Pour Titi : quel cocktail ?')).toBeTruthy()
    click('Daiquiri', take())
    click('Commander : Daiquiri pour Titi')
    await screen.findByText('Choisis qui et quoi')
    expect(document.querySelector('main')!.dataset.view).toBe('commandes')
    const [path] = fake.paths('orders')
    expect(path).toMatch(/^orders\/bar_[A-Za-z0-9]{20}$/)
    expect(fake.get(path)).toMatchObject({ uid: 'bar', name: 'Titi', cocktail: 'daiquiri', code: '1234', status: 'todo' })
    expect(screen.queryByRole('button', { name: 'Bloquer Titi' })).toBeNull()
    click('Planteur', take())
    expect(button('Planteur : pour qui ?')).toBeTruthy()
  })
  it('ne propose que du sans-alcool pour Ellanou', async () => {
    await open()
    click('Daiquiri', take())
    click('Ellanou', take())
    expect(button('Pour Ellanou : quel cocktail ?')).toBeTruthy()
    expect(button('Daiquiri', take()).hasAttribute('disabled')).toBe(true)
    click('Summertime', take())
    click('Titi', take())
    click('Ellanou', take())
    expect(button('Commander : Summertime pour Ellanou')).toBeTruthy()
  })
  it('n’a rien pour Alicianou', async () => {
    await open()
    click('Summertime', take())
    click('Alicianou', take())
    expect(button('Alicianou : que du lait !').hasAttribute('disabled')).toBe(true)
    expect(button('Summertime', take()).hasAttribute('disabled')).toBe(true)
  })
  it('dit pourquoi si c’est refusé', async () => {
    await open()
    click('Titi', take())
    click('Daiquiri', take())
    fake.failNext('orders')
    click('Commander : Daiquiri pour Titi')
    await screen.findByRole('alert')
  })
  it('oublie un onglet qui n’existe plus', async () => {
    localStorage.setItem(STORAGE.bar, '"bilan"')
    await open()
    expect(document.querySelector('main')!.dataset.view).toBe('commandes')
  })
})
