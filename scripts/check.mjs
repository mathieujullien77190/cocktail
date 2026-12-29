// Contrôle des recettes et des calculs : npm run check
import assert from 'node:assert/strict'
import { INGREDIENTS, RECIPES, START_GLASSES, AT_HOME } from '../src/constants/index.ts'
import { costOf, glassesFrom, needOf, shoppingOf, standardDrinks, totalOf } from '../src/helpers/calc.ts'

const ids = INGREDIENTS.map((i) => i.id)
assert.equal(new Set(ids).size, ids.length, 'identifiant en double')
const used = new Set(RECIPES.flatMap((r) => r.lines.map((l) => l.id)))
for (const id of used) assert(ids.includes(id), `ingrédient inconnu : ${id}`)
for (const id of ids) assert(used.has(id), `ingrédient sans recette : ${id}`)
for (const id of Object.keys(AT_HOME)) assert(ids.includes(id), `réserve inconnue : ${id}`)
for (const i of INGREDIENTS) assert.equal(Boolean(i.pack), !['missing', 'unpriced'].includes(i.status), `${i.name} : statut et paquet ne vont pas ensemble`)

// Huit Bloody Mary à 4 cl : 32 cl de vodka.
assert.equal(needOf('vodka', { 'bloody-mary': 8 }), 32)
const buy = (glasses, stock = {}) => Object.fromEntries(shoppingOf(glasses, stock).map((b) => [b.ingredient.id, b.packs]))
assert.equal(buy({ 'bloody-mary': 17 }).vodka, 1, '70 cl font 17 Bloody Mary')
assert.equal(buy({ 'bloody-mary': 18 }).vodka, 2)
assert.equal(buy({ 'clover-club': 6 }, { gin: 24 }).gin, 0, 'la réserve couvre le gin')
assert.equal(buy({ 'clover-club': 3 }).egg, 1)
assert.equal(shoppingOf({}, {}).length, 0)
const mary = RECIPES.find((r) => r.id === 'bloody-mary')
assert.equal(glassesFrom(mary.lines[0], 70), 17)
assert(Math.abs(standardDrinks(mary) - 1.262) < 0.01)

for (const r of RECIPES) console.log(r.name, costOf(r).price.toFixed(2), '€', standardDrinks(r).toFixed(1), 'verre(s) standard')
console.log('Départ :', totalOf(shoppingOf(START_GLASSES, AT_HOME)).toFixed(2), '€')
console.log('Tout est bon')
