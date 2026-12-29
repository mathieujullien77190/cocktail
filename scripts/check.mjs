// Contrôle des recettes et des calculs : npm run check
import assert from 'node:assert/strict'
import { INGREDIENTS, RECIPES, START_GLASSES, START_STOCK } from '../src/constants/index.ts'
import { costOf, glassesFrom, needOf, shoppingOf, standardDrinks, totalOf } from '../src/helpers/calc.ts'

const ids = INGREDIENTS.map((i) => i.id)
assert.equal(new Set(ids).size, ids.length, 'identifiant en double')
const used = new Set(RECIPES.flatMap((r) => r.lines.map((l) => l.id)))
for (const id of used) assert(ids.includes(id), `ingrédient inconnu : ${id}`)
for (const id of ids) assert(used.has(id), `ingrédient sans recette : ${id}`)
for (const id of Object.keys(START_STOCK)) assert(ids.includes(id), `réserve inconnue : ${id}`)
for (const i of INGREDIENTS) assert.equal(Boolean(i.pack), i.status !== 'missing', `${i.name} : statut et paquet ne vont pas ensemble`)

// Quatre Amarillo à 5 cl et quatre Bloody Mary à 4 cl : 36 cl de vodka, une bouteille.
assert.equal(needOf('vodka', START_GLASSES), 36)
const buy = (glasses, stock = {}) => Object.fromEntries(shoppingOf(glasses, stock).map((b) => [b.ingredient.id, b.packs]))
assert.equal(buy({ amarillo: 14 }).vodka, 1, '70 cl font 14 Amarillo')
assert.equal(buy({ amarillo: 15 }).vodka, 2)
assert.equal(buy({ 'clover-club': 6 }, { gin: 24 }).gin, 0, 'la réserve couvre le gin')
assert.equal(buy({ 'clover-club': 3 }).egg, 1)
assert.equal(shoppingOf({}, {}).length, 0)
const amarillo = RECIPES[0]
assert.equal(glassesFrom(amarillo.lines[0], 70), 14)
assert(Math.abs(standardDrinks(amarillo) - 2.004) < 0.01)

for (const r of RECIPES) console.log(r.name, costOf(r).price.toFixed(2), '€', standardDrinks(r).toFixed(1), 'verre(s) standard')
console.log('Départ :', totalOf(shoppingOf(START_GLASSES, START_STOCK)).toFixed(2), '€')
console.log('Tout est bon')
