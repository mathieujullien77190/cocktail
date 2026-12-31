import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '@/components/App'
import { AT_HOME, INGREDIENTS, START_GLASSES } from '@/constants'
import { costOf, shoppingOf, totalOf } from '@/helpers/calc'
import { recipeOf } from '@/helpers/stats'

describe('accueil', () => {
  it('ne montre que deux boutons : les commandes et le bar', () => {
    render(<App />)
    expect(screen.getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['Commandes', './commande.html'], ['Bar', './hote.html']])
    expect(document.body.textContent).toBe('CommandesBar')
  })
})

describe('prix', () => {
  it('fait le cocktail des restes sans rien acheter de plus', () => {
    const total = (n: number) => totalOf(shoppingOf({ ...START_GLASSES, 'fish-house-punch': n }, AT_HOME))
    expect(total(8)).toBeCloseTo(total(0))
    expect(total(9)).toBeGreaterThan(total(0))
  })
  it('signale un produit sans prix', () => {
    const nutmeg = INGREDIENTS.find((i) => i.id === 'nutmeg')!
    const { pack } = nutmeg
    delete nutmeg.pack
    expect(costOf(recipeOf('painkiller')!).partial).toBe(true)
    expect(shoppingOf({ painkiller: 1 }, {}).find((b) => b.ingredient === nutmeg)).toMatchObject({ packs: 0, cost: 0 })
    nutmeg.pack = pack
  })
})
