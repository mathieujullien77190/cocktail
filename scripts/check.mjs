// Contrôle des recettes et des calculs : npm run check
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { alreadyHad, lockOf } from '../src/helpers/bonus.ts'
import { isForbidden } from '../src/helpers/refusal.ts'
import { leftOf } from '../src/helpers/left.ts'
import { BAR, HELPED, MILK, MILK_ONLY, NAMES, PHONE_NAMES, SOFT_ONLY, INGREDIENTS, RECIPES, START_GLASSES, AT_HOME } from '../src/constants/index.ts'
import { costOf, glassesFrom, needOf, shoppingOf, standardDrinks, totalOf, withNew } from '../src/helpers/calc.ts'
import { achievementsOf } from '../src/helpers/achievements.ts'
import { leaderboard, scoresOf, statsOf, strongRank } from '../src/helpers/stats.ts'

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
assert.equal(buy({ 'clover-club': 3 }).egg, 0, 'œufs achetés à part')
assert.equal(shoppingOf({}, {}).length, 0)
assert.deepEqual(withNew({}), START_GLASSES)
assert.deepEqual([START_GLASSES.caipirinha, START_GLASSES.barbotage, START_GLASSES['french-75']], [5, 4, 7], 'nombres choisis avec lui')
assert.equal(shoppingOf(withNew({}), AT_HOME).find((b) => b.ingredient.id === 'cachaca').packs, 0, 'la cachaça de la maison suffit')
assert.equal(shoppingOf(withNew({}), AT_HOME).find((b) => b.ingredient.id === 'champagne').packs, 1)
assert.equal(withNew({ painkiller: 0, daiquiri: 4 }).planteur, 8)
assert.equal(withNew({ painkiller: 0, daiquiri: 4 }).painkiller, 0)
const mary = RECIPES.find((r) => r.id === 'bloody-mary')
assert.equal(glassesFrom(mary.lines[0], 70), 17)
assert(Math.abs(standardDrinks(mary) - 1.184) < 0.01)

assert(new Set(NAMES).size === NAMES.length && NAMES.every((n) => n.length <= 20), 'pseudos')

// Les règles redisent ces listes : un cocktail sans alcool ajouté doit y aller aussi, puis se publier.
const rules = readFileSync('firestore.rules', 'utf8')
const listed = (start) => [...rules.slice(rules.indexOf(start)).match(/\[(.*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
assert.deepEqual(listed('data().name in softOnly()').sort(), RECIPES.filter((r) => standardDrinks(r) === 0).map((r) => r.id).sort(), 'cocktails sans alcool des règles')
assert.deepEqual(listed('function guests()'), PHONE_NAMES, 'pseudos à choisir des règles')
assert.deepEqual(listed('function helped()'), HELPED, 'pseudos sans téléphone des règles')
assert.deepEqual(listed('function milkOnly()'), MILK_ONLY, 'pseudos sans cocktail des règles')
assert.deepEqual(listed('function softOnly()'), SOFT_ONLY, 'pseudos sans alcool des règles')
assert(RECIPES.every((r) => standardDrinks(r) > 0 || !r.lines.some((l) => l.id === 'egg')), 'œuf cru dans un cocktail sans alcool')

assert(!RECIPES.includes(MILK) && !isForbidden('Alicianou', MILK) && isForbidden('Thibou', MILK) && rules.includes(`data().cocktail == '${MILK.id}'`), 'biberon de lait')
assert(RECIPES.every((r) => isForbidden('Alicianou', r)), 'que du lait')

// Bilan : seuls les verres servis comptent.
const served = (n, uid, cocktail, at, wait) => ({ id: `${uid}_${n}`, uid, name: uid, cocktail, status: 'served', at, servedAt: at + wait, pending: false })
const night = [served(1, 'ana', 'bloody-mary', 0, 120_000), served(2, 'ana', 'summertime', 600_000, 60_000), served(1, 'bob', 'bloody-mary', 700_000, 300_000), { ...served(2, 'bob', 'daiquiri', 900_000, 0), status: 'todo' }]
const stats = statsOf(night)
assert.equal(stats.glasses, 3)
assert.equal(stats.guests, 2)
assert.equal(stats.bar, 2 * BAR.strong + BAR.soft)
assert.equal(stats.ranking[0].recipe.id, 'bloody-mary')
assert.equal(stats.wait.average, 160_000)
assert.equal(stats.rush.count, 3)
assert.equal(strongRank(night[3], night), 2)
assert.equal(strongRank(night[1], night), 0)
assert.equal(statsOf([]).glasses, 0)
assert.deepEqual(leaderboard(night), [{ name: 'ana', count: 2, rank: 1 }, { name: 'bob', count: 1, rank: 2 }])
const note = (cocktail, stars, uid = 'ana') => ({ uid, name: uid, cocktail, stars })
assert.deepEqual(scoresOf([note('daiquiri', 5), note('daiquiri', 2, 'bob')]), { daiquiri: { count: 2, average: 3.5 } })
const feats = (orders, ratings) => achievementsOf(orders, ratings).filter((a) => a.done).map((a) => a.id)
assert.deepEqual(feats([], []), [])
assert(feats([], ['daiquiri', 'planteur', 'summertime'].map((c) => note(c, 5))).includes('perfect'))
assert(!feats([], [note('daiquiri', 5), note('planteur', 5), note('summertime', 4)]).includes('perfect'))

for (const r of RECIPES) console.log(r.name, costOf(r).price.toFixed(2), '€', standardDrinks(r).toFixed(1), 'verre(s) standard')
// Celui à débloquer : fait avec les restes, il ne change rien au total.
const punch = (n) => totalOf(shoppingOf({ ...START_GLASSES, 'fish-house-punch': n }, AT_HOME))
assert.equal(punch(0).toFixed(2), punch(8).toFixed(2), 'le cocktail en rouge doit rester gratuit')
const drunk = (ids) => ids.map((cocktail, i) => ({ id: `Thibou_${i}`, cocktail, status: 'served' }))
const bonus = RECIPES.find((r) => r.bonus)
const four = RECIPES.filter((r) => !r.bonus).slice(0, 4).map((r) => r.id)
assert(lockOf(bonus, drunk(four.slice(1))), 'trois ne suffisent pas')
assert(lockOf(bonus, drunk([...four.slice(1), four[1], bonus.id])), 'quatre différents, sans le compter lui')
assert.equal(lockOf(bonus, drunk(four)), undefined)
assert(alreadyHad(bonus, drunk([bonus.id])), 'une seule fois')
assert.equal(leftOf(drunk(['daiquiri', 'daiquiri'])).find((l) => l.recipe.id === 'daiquiri').left, 6)

console.log('Départ :', totalOf(shoppingOf(withNew({}), AT_HOME)).toFixed(2), '€')
console.log('Tout est bon')
