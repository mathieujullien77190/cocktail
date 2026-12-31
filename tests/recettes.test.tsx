import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '@/components/App'
import RecipeCard from '@/components/RecipeCard'
import { AT_HOME, INGREDIENTS, RECIPES, START_GLASSES, STORAGE } from '@/constants'
import { shoppingOf, totalOf } from '@/helpers/calc'
import { article, button, click, text } from './tools'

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
  })
  it('n’affiche la soirée que si les commandes sont prêtes', async () => {
    render(<App />)
    expect(screen.getByRole('link', { name: 'Commandes' }).getAttribute('href')).toBe('./commande.html')
    expect(screen.getByRole('link', { name: 'Bar' }).getAttribute('href')).toBe('./hote.html')
    expect(text()).not.toContain('Courses')
    vi.resetModules()
    vi.doMock('@/constants/firebase', () => ({ ORDERS_READY: false }))
    const { App: Closed } = await import('@/components/App/App')
    document.body.innerHTML = ''
    render(<Closed />)
    expect(screen.queryByRole('link', { name: 'Commandes' })).toBeNull()
    vi.doUnmock('@/constants/firebase')
  })
})

describe('fiche', () => {
  it('signale un produit sans prix', () => {
    const nutmeg = INGREDIENTS.find((i) => i.id === 'nutmeg')!
    const { pack } = nutmeg
    delete nutmeg.pack
    render(<App />)
    expect(article('Painkiller').textContent).toContain('sans ce qui n’a pas de prix')
    expect(shoppingOf({ painkiller: 1 }, {}).find((b) => b.ingredient === nutmeg)).toMatchObject({ packs: 0, cost: 0 })
    nutmeg.pack = pack
  })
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
