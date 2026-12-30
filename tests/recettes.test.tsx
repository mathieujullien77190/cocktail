import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '@/components/App'
import RecipeCard from '@/components/RecipeCard'
import Shopping from '@/components/Shopping'
import { AT_HOME, INGREDIENTS, RECIPES, START_GLASSES, STORAGE } from '@/constants'
import { shoppingOf, totalOf } from '@/helpers/calc'
import type { Buy } from '@/types'
import { article, button, click, text } from './tools'
import { clipboard } from './setup'

const stored = (key: string) => JSON.parse(localStorage.getItem(key)!)

describe('page des recettes', () => {
  it('s’ouvre sur huit verres de chaque, ou sur le nombre prévu', () => {
    render(<App />)
    for (const r of RECIPES) expect(within(article(r.name)).getByRole('status').textContent).toBe(String(r.start?.glasses ?? 8))
    expect(article('French 75').textContent).toContain('Prévu : 7 verres. Au-delà, il faudra peut-être')
    click('Un verre de plus', article('Caipirinha'))
    expect(within(article('Caipirinha')).getByRole('status').textContent).toBe('6')
  })
  it('dit par quoi un ingrédient est remplacé', () => {
    render(<App />)
    expect(article('Andrea’s Clover Club').textContent).toContain('Remplacé par Sirop de framboise Teisseire')
  })
  it('change un verre', () => {
    render(<App />)
    click('Un verre de plus', article('Daiquiri'))
    expect(stored(STORAGE.glasses).daiquiri).toBe(9)
    expect(text()).toContain('En tout : 111 verres et ≈')
    click('Un verre de moins', article('Daiquiri'))
    expect(stored(STORAGE.glasses).daiquiri).toBe(8)
  })
  it('descend à zéro, pas plus bas', () => {
    localStorage.setItem(STORAGE.glasses, JSON.stringify(Object.fromEntries(RECIPES.map((r) => [r.id, 0]))))
    render(<App />)
    expect(button('Un verre de moins', article('Daiquiri')).hasAttribute('disabled')).toBe(true)
    expect(text()).toContain('Rien à acheter')
  })
  it('passe des recettes aux courses', () => {
    const { container } = render(<App />)
    click('Courses')
    expect(container.querySelector('main')!.dataset.view).toBe('courses')
  })
  it('coche, décoche, et retient', () => {
    render(<App />)
    const box = screen.getAllByRole('checkbox')[0]
    fireEvent.click(box)
    expect(Object.keys(stored(STORAGE.done))).toHaveLength(1)
    fireEvent.click(box)
    expect(stored(STORAGE.done)).toEqual({})
    fireEvent.click(box)
    click('Tout décocher')
    expect(stored(STORAGE.done)).toEqual({})
  })
  it('n’affiche la soirée que si les commandes sont prêtes', async () => {
    render(<App />)
    expect(screen.getByRole('link', { name: 'commander' }).getAttribute('href')).toBe('./commande.html')
    vi.resetModules()
    vi.doMock('@/constants/firebase', () => ({ ORDERS_READY: false }))
    const { App: Closed } = await import('@/components/App/App')
    document.body.innerHTML = ''
    render(<Closed />)
    expect(screen.queryByRole('link', { name: 'commander' })).toBeNull()
    vi.doUnmock('@/constants/firebase')
  })
})

describe('courses', () => {
  it('copie la liste, ou dit que c’est refusé', async () => {
    render(<Shopping list={shoppingOf({ daiquiri: 8 }, {})} done={{}} onDone={() => undefined} />)
    click('Copier la liste')
    await screen.findByText('Liste copiée')
    expect(clipboard.text).toMatch(/^- 1 ×/)
    clipboard.refuse = true
    click('Copier la liste')
    await screen.findByText('Copie refusée par le navigateur')
  })
  it('donne le prix de chaque rayon, qui font ensemble le total', () => {
    const list = shoppingOf(Object.fromEntries(RECIPES.map((r) => [r.id, 8])), {})
    render(<Shopping list={list} done={{}} onDone={() => undefined} />)
    const sums = [...document.querySelectorAll('.aisle h3 span')].map((s) => Number(s.textContent!.replace(',', '.').replace(/[^0-9.]/g, '') || 0))
    expect(sums.length).toBeGreaterThan(2)
    expect(sums.reduce((a, b) => a + b, 0)).toBeCloseTo(list.reduce((sum, b) => sum + b.cost, 0))
  })
  it('dessine un citron pour les rondelles', () => {
    render(<Shopping list={shoppingOf({ 'french-75': 7 }, {})} done={{}} onDone={() => undefined} />)
    expect(screen.getByText('Citron jaune, pour la rondelle').closest('li')!.querySelector('.photo')!.textContent).toBe('🍋')
  })
  it('montre la photo du produit, un dessin pour un fruit, ou rien', () => {
    render(<Shopping list={shoppingOf({ 'clover-club': 8 }, {})} done={{}} onDone={() => undefined} />)
    const photo = (name: string) => screen.getByText(name).closest('li')!.querySelector('.photo')!
    expect(photo('Gin Bombay Sapphire').querySelector('img')!.src).toMatch(/^https:\/\/images\.openfoodfacts\.org\/.+\.200\.jpg$/)
    expect(photo('Framboises').innerHTML).toBe('')
    expect(photo('Cordial rose et framboise Belvoir').innerHTML).toBe('')
    expect(text()).toContain('Open Food Facts, licence CC BY-SA')
  })
  it('signale un produit sans prix, dans la recette et les courses', () => {
    const nutmeg = INGREDIENTS.find((i) => i.id === 'nutmeg')!
    const { pack } = nutmeg
    delete nutmeg.pack
    render(<App />)
    expect(article('Painkiller').textContent).toContain('sans ce qui n’a pas de prix')
    document.body.innerHTML = ''
    render(<Shopping list={shoppingOf({ painkiller: 1 }, {}).filter((b) => b.ingredient === nutmeg)} done={{}} onDone={() => undefined} />)
    expect(text()).toContain('Épicerie —')
    nutmeg.pack = pack
  })
  it('dit la quantité entière, et ce qu’on a déjà', () => {
    render(<Shopping list={shoppingOf({ 'clover-club': 8, 'french-75': 8 }, { gin: 35 })} done={{}} onDone={() => undefined} />)
    expect(text()).toContain('1 × Bombay Sapphire, 70 clil en faut 56 cl, on a déjà 35 cl')
    expect(text().match(/on a déjà/g)).toHaveLength(1)
  })
  it('montre à zéro, sans coche, ce qu’on ne rachète pas', () => {
    render(<Shopping list={shoppingOf({ caipirinha: 5 }, { cachaca: 25 })} done={{}} onDone={() => undefined} />)
    const row = screen.getByText('Cachaça').closest('li')!
    expect(row.textContent).toContain('0 × Aguacana, 70 clil en faut 25 cl, on a déjà 25 cl')
    expect(within(row).queryByRole('checkbox')).toBeNull()
    expect(text()).toContain('0 / 2 pris')
  })
  it('laisse les œufs à zéro : ils s’achètent à part', () => {
    render(<Shopping list={shoppingOf({ 'clover-club': 8 }, {})} done={{}} onDone={() => undefined} />)
    const row = screen.getByText('Œufs, pour le blanc').closest('li')!
    expect(row.textContent).toContain('0 × Œufs plein air')
    expect(row.textContent).toContain('à prendre à part')
    expect(within(row).queryByRole('checkbox')).toBeNull()
  })
  it('sépare ce qui est déjà là, ce qui n’a pas de prix et ce qui est introuvable', () => {
    const sold = INGREDIENTS.find((i) => i.pack)!
    const buy = (more: Partial<Buy>, item = {}): Buy => ({ ingredient: { ...sold, ...item }, need: 5, stock: 0, missing: 5, packs: 1, cost: 2, ...more })
    render(<Shopping done={{}} onDone={() => undefined} list={[
      buy({ missing: 0, stock: 9, packs: 0, cost: 0 }, { id: 'a', name: 'Déjà là' }),
      buy({ packs: 0 }, { id: 'b', name: 'Au rayon', pack: undefined, status: 'unpriced', note: undefined }),
      buy({ packs: 0 }, { id: 'c', name: 'Ailleurs', pack: undefined, status: 'missing', note: 'Chez le fleuriste' }),
    ]} />)
    for (const part of ['Déjà là 0 × ', 'Prix à voir en rayon', 'À trouver ailleurs', 'Chez le fleuriste']) expect(text()).toContain(part)
  })
})

describe('fiche', () => {
  it('garde ses avertissements', () => {
    render(<App />)
    for (const r of RECIPES.filter((x) => x.warning)) expect(article(r.name).textContent).toContain(r.warning!.text)
    expect(within(article('Daiquiri')).queryByRole('note')).toBeNull()
    expect(article('Summertime').textContent).toContain('Sans alcool')
  })
  it('marque les cocktails ajoutés après ceux de base', () => {
    render(<App />)
    for (const r of RECIPES) expect(within(article(r.name)).queryByText('Ajouté') !== null).toBe(Boolean(r.extra))
  })
  it('marque en rouge celui fait avec les restes, sans rien changer aux courses', () => {
    render(<App />)
    const card = article('Fish House Punch')
    expect(card.className).toContain('bonus')
    expect(card.textContent).toContain('Gratos')
    expect(card.textContent).not.toContain('€ le verre')
    const total = (n: number) => totalOf(shoppingOf({ ...START_GLASSES, 'fish-house-punch': n }, AT_HOME))
    expect(total(8)).toBeCloseTo(total(0))
    expect(total(9)).toBeGreaterThan(total(0))
  })
  it('dit ce que la réserve permet, et ce qui n’a pas de prix', () => {
    const base = RECIPES.find((r) => r.id === 'daiquiri')!
    const priceless = INGREDIENTS.find((i) => !i.pack)
    const recipe = { ...base, extra: undefined, garnish: 'Zeste', lines: [...base.lines, ...(priceless ? [{ id: priceless.id, amount: 1, garnish: true }] : [])] }
    render(<RecipeCard recipe={recipe} glasses={0} stock={{ [base.lines[0].id]: 50 }} onGlasses={() => undefined} />)
    expect(text()).toContain('en réserve')
    expect(text()).toContain('Déco : Zeste')
    if (priceless) expect(text()).toContain('sans ce qui n’a pas de prix')
  })
})
