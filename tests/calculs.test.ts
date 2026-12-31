import { describe, expect, it } from 'vitest'
import { pileOf } from '@/components/ui/IcePile/helpers'
import { ANONYMOUS, AT_HOME, BAR, INGREDIENTS, MILK, NAMES, RECIPES, SLACK, START_GLASSES } from '@/constants'
import { achievementsOf } from '@/helpers/achievements'
import { alcoholOf, costOf, glassesFrom, iceOf, ingredientOf, needOf, shoppingOf, standardDrinks, totalIce, totalOf, withNew } from '@/helpers/calc'
import { isBatched, lineText } from '@/helpers/batch'
import { decimal, euros, glassWord, iceText, quantity } from '@/helpers/format'
import { LOOKS } from '@/constants/looks'
import { leaderboard, recipeOf, scoresOf, statsOf, strongRank } from '@/helpers/stats'
import { waitFor, waitOf, waitText } from '@/helpers/wait'
import { factsOf, personalFacts } from '@/components/Stats/helpers'
import { minutes } from '@/components/Host/helpers'
import type { Recipe } from '@/types'
import { orderOf, ratingOf } from './tools'

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ')
const mary = RECIPES.find((r) => r.id === 'bloody-mary')!

describe('recettes et courses', () => {
  it('ne cite que des ingrédients connus', () => {
    for (const r of RECIPES) for (const l of r.lines) expect(ingredientOf(l.id).id).toBe(l.id)
    expect(() => ingredientOf('licorne')).toThrow('Ingrédient inconnu : licorne')
  })
  it('additionne les besoins de toutes les recettes', () => {
    expect(needOf('vodka', { 'bloody-mary': 8 })).toBe(32)
    expect(needOf('vodka', {})).toBe(0)
  })
  it('achète des paquets entiers, réserve déduite', () => {
    const packs = (glasses: Record<string, number>, stock = {}) => Object.fromEntries(shoppingOf(glasses, stock).map((b) => [b.ingredient.id, b.packs]))
    expect(packs({ 'bloody-mary': 17 }).vodka).toBe(1)
    expect(packs({ 'bloody-mary': 18 }).vodka).toBe(2)
    expect(packs({ 'clover-club': 6 }, { gin: 24 }).gin).toBe(0)
    expect(shoppingOf({}, {})).toEqual([])
  })
  it('compte zéro pour ce qui n’a pas de prix', () => {
    const list = shoppingOf(START_GLASSES, {})
    for (const b of list.filter((x) => !x.ingredient.pack)) expect(b).toMatchObject({ packs: 0, cost: 0 })
    expect(totalOf(list)).toBeCloseTo(list.reduce((sum, b) => sum + b.cost, 0))
  })
  it('donne son nombre de départ à un nouveau cocktail', () => {
    expect(withNew({})).toEqual(START_GLASSES)
    expect(START_GLASSES).toMatchObject({ painkiller: 8, 'virgin-colada': 6, caipirinha: 5, barbotage: 4, 'french-75': 7 })
    expect(withNew({ painkiller: 0, daiquiri: 4 })).toMatchObject({ painkiller: 0, planteur: 8 })
  })
  it('laisse dépasser le nombre prévu, et achète alors une bouteille', () => {
    const cachaca = (caipirinha: number) => shoppingOf(withNew({ caipirinha }), AT_HOME).find((b) => b.ingredient.id === 'cachaca')
    expect(cachaca(5)).toMatchObject({ need: 25, packs: 0 })
    expect(cachaca(6)).toMatchObject({ need: 30, packs: 1 })
  })
  it('calcule verres, prix, glaçons et alcool', () => {
    expect(glassesFrom(mary.lines[0], 70)).toBe(17)
    expect(costOf(mary).price).toBeGreaterThan(0)
    const free: Recipe = { ...mary, lines: INGREDIENTS.filter((i) => !i.pack).slice(0, 1).map((i) => ({ id: i.id, amount: 1 })) }
    if (free.lines.length) expect(costOf(free)).toEqual({ price: 0, partial: true })
    expect(standardDrinks(mary)).toBeCloseTo(1.18, 2)
    expect(alcoholOf(recipeOf('summertime')!)).toBe(0)
    expect(totalIce({ 'bloody-mary': 2 })).toBe(2 * iceOf(mary))
  })
  it('dessine chaque cocktail, avec la déco de sa recette seulement', () => {
    expect(Object.keys(LOOKS).sort()).toEqual([...RECIPES, MILK].map((r) => r.id).sort())
    const from: Record<string, string> = { orange: 'orangeSlice', salt: 'celerySalt', lime: 'limeFruit', limeSlice: 'limeFruit' }
    for (const r of RECIPES) {
      expect(LOOKS[r.id].fill.length).toBeGreaterThan(1)
      for (const d of LOOKS[r.id].deco) expect(r.lines.map((l) => l.id)).toContain(from[d] ?? d)
    }
  })
  it('dessine la glace de la recette : pilée, en glaçons, ou rien', () => {
    for (const r of RECIPES) {
      const crushed = /glace,? pilée/.test([r.glass, ...r.steps].join(' '))
      expect([r.id, LOOKS[r.id].ice]).toEqual([r.id, r.ice.glass === 0 ? undefined : crushed ? 'crushed' : 'cubes'])
    }
  })
  it('empile autant de glaçons que demandé, de plus en plus haut, presque jusqu’en haut à la fin', () => {
    const room = { width: 390, height: 2400 }
    const piles = [0, 1, 12, 300, 787].map((count) => ({ count, ...pileOf(count, 787, room) }))
    for (const { count, cubes, size } of piles) {
      expect(cubes).toHaveLength(count)
      expect(size).toBe(piles[0].size)
    }
    const heights = piles.map((p) => p.height)
    expect(heights).toEqual([...heights].sort((a, b) => a - b))
    expect(heights[4]).toBeGreaterThan(2400 * 0.85)
    for (const h of [heights[4], pileOf(2361, 787, room).height]) expect(h).toBeLessThanOrEqual(2400)
  })
  it('garde des constantes cohérentes', () => {
    expect(new Set(NAMES).size).toBe(NAMES.length)
    expect(NAMES.every((n) => n.length <= 20)).toBe(true)
    expect(Object.keys(AT_HOME).every((id) => INGREDIENTS.some((i) => i.id === id))).toBe(true)
  })
})

describe('textes', () => {
  it('écrit prix, quantités et accords', () => {
    expect(plain(euros(1.5))).toBe('1,50 €')
    expect(decimal(1.25)).toBe('1,3')
    expect(quantity(4, 'cl')).toBe('4 cl')
    expect(quantity(1.2, 'blanc')).toBe('2 blancs')
    expect(quantity(1, 'blanc')).toBe('1 blanc')
    expect([glassWord(1), glassWord(2)]).toEqual(['1 verre', '2 verres'])
    expect(iceText({ shaker: 5, glass: 3 })).toBe('5 dans le shaker + 3 dans le verre')
    expect(iceText({ shaker: 0, glass: 3 })).toBe('3 dans le verre')
  })
  it('dit depuis combien de temps', () => {
    expect(minutes(59_000)).toBe('à l’instant')
    expect(minutes(125_000)).toBe('il y a 2 min')
    expect([59, 60, 283].map((n) => minutes(n * 60_000))).toEqual(['il y a 59 min', 'il y a 1h', 'il y a 4h43min'])
  })
})

describe('stats', () => {
  const night = [
    orderOf('bloody-mary', { name: 'Thibou', at: 0, servedAt: 120_000 }),
    orderOf('summertime', { name: 'Thibou', at: 600_000, servedAt: 660_000 }),
    orderOf('bloody-mary', { name: 'Manou', at: 700_000, servedAt: 1_000_000 }),
    orderOf('daiquiri', { name: 'Manou', at: 900_000, status: 'todo', servedAt: undefined }),
    orderOf('licorne', { name: 'Thibou', at: 950_000, status: 'cancelled' }),
  ]
  const stats = statsOf(night)
  it('ne compte que les verres servis', () => {
    expect(stats).toMatchObject({ glasses: 3, guests: 2, bar: 2 * BAR.strong + BAR.soft, wait: { average: 160_000, best: 60_000 }, rush: { count: 3 } })
    expect(stats.ranking[0]).toMatchObject({ count: 2, recipe: { id: 'bloody-mary' } })
  })
  it('retient le quart d’heure le plus chargé', () => {
    const quarter = 15 * 60_000
    expect(statsOf([0, quarter, quarter + 1].map((at) => orderOf('daiquiri', { at }))).rush).toEqual({ at: quarter, count: 2 })
  })
  it('reste vide sans verre servi', () => {
    expect(statsOf([])).toMatchObject({ glasses: 0, wait: undefined, rush: undefined })
  })
  it('compte les verres avec alcool de la personne, même commandés par le bar', () => {
    expect(strongRank(night[3], night)).toBe(2)
    expect(strongRank({ ...night[3], uid: 'bar' }, night)).toBe(2)
    expect(strongRank(night[1], night)).toBe(0)
    expect(strongRank(orderOf('licorne'), [])).toBe(0)
  })
  it('classe au nombre de verres, ex æquo compris', () => {
    const extra = [...night, orderOf('summertime', { name: 'Laurettou' })]
    expect(leaderboard(extra)).toEqual([{ name: 'Thibou', count: 2, rank: 1 }, { name: 'Laurettou', count: 1, rank: 2 }, { name: 'Manou', count: 1, rank: 2 }])
  })
  it('compte les verres anonymes, mais pas comme une personne', () => {
    const quick = orderOf('daiquiri', { id: 'bar_x', uid: 'bar', name: ANONYMOUS })
    expect(statsOf([quick])).toMatchObject({ glasses: 1, guests: 0 })
    expect(leaderboard([quick])).toEqual([])
    expect(strongRank(quick, [quick])).toBe(0)
  })
  it('fait la moyenne des notes', () => {
    expect(scoresOf([ratingOf('daiquiri', 5), ratingOf('daiquiri', 2, 'autre'), ratingOf('planteur', 3)])).toEqual({ daiquiri: { count: 2, average: 3.5 }, planteur: { count: 1, average: 3 } })
  })
  it('écrit les chiffres, avec leurs accords', () => {
    const many = factsOf(statsOf([...night, ...['daiquiri', 'clover-club', 'daiquiri', 'daiquiri', 'daiquiri', 'bloody-mary', 'bloody-mary'].map((c) => orderOf(c))])).map((f) => `${f.value} ${f.label} ${f.joke}`).join('\n')
    expect(many).toMatch(/\d cl de jus de citron/)
    const shaken = (n: number) => factsOf(statsOf([orderOf('planteur'), ...Array.from({ length: n }, () => orderOf('daiquiri'))])).find((f) => f.label === 'à secouer le shaker')!
    expect(shaken(1).value).toBe('12 s')
    expect(shaken(5).value).toBe('1 min')
    expect(shaken(7)).toMatchObject({ value: '1 min 24 s', joke: '7 verres au shaker, 12 s chacun : le reste se fait sans' })
    expect(factsOf(statsOf([orderOf('daiquiri', { servedAt: undefined })])).map((f) => f.label)).not.toContain('d’attente en moyenne')
    expect(factsOf(statsOf([])).map((f) => f.label)).not.toContain('à secouer le shaker')
  })
  it('écrit les chiffres d’une personne', () => {
    expect(personalFacts(statsOf([orderOf('daiquiri'), orderOf('daiquiri')])).some((f) => f.label === 'le préféré' && f.joke === '2 fois')).toBe(true)
    expect(personalFacts(statsOf([orderOf('daiquiri', { servedAt: undefined })])).map((f) => f.label)).not.toContain('le préféré')
  })
})

describe('attente', () => {
  const [slow, quick] = [recipeOf('clover-club')!, recipeOf('vodka-sunrise')!]
  const todo = (id: string, cocktail: string, at: number, status: 'todo' | 'taken' = 'todo') => orderOf(cocktail, { id, at, status, servedAt: undefined })
  const queue = [todo('a', 'clover-club', 1), todo('b', 'vodka-sunrise', 2), todo('c', 'licorne', 3)]
  it('ajoute la file, le verre et la marge', () => {
    expect(waitFor(quick, []).minutes).toBe(Math.ceil(quick.prep * SLACK))
    expect(waitFor(quick, queue).minutes).toBe(Math.ceil((slow.prep + quick.prep + 3 + quick.prep) * SLACK))
  })
  it('ne compte que ce qui passe devant', () => {
    expect(waitOf(queue[0], queue).minutes).toBe(Math.ceil(slow.prep * SLACK))
    expect(waitOf(queue[1], queue).minutes).toBe(Math.ceil((slow.prep + quick.prep) * SLACK))
    expect(waitOf(queue[0], [queue[0], todo('d', 'vodka-sunrise', 9, 'taken')]).minutes).toBe(Math.ceil((slow.prep + quick.prep) * SLACK))
  })
  it('compte les personnes devant, une fois chacune', () => {
    const named = queue.map((o, i) => ({ ...o, name: ['Thibou', 'Manou', 'Thibou'][i] }))
    expect(waitFor(quick, named).people).toBe(2)
    expect(waitOf(named[1], named).people).toBe(1)
    expect([waitText({ minutes: 5, people: 3 }), waitText({ minutes: 5, people: 0 })]).toEqual(['≈ 5 min / 3 pers.', '≈ 5 min'])
    expect(waitText({ minutes: 75, people: 9 })).toBe('≈ 1h15min / 9 pers.')
  })
  it('ne garde que la préparation une fois prise', () => expect(waitOf(todo('b', 'vodka-sunrise', 2, 'taken'), queue).minutes).toBe(Math.ceil(quick.prep * SLACK)))
  it('annonce 15 min pour le Fish House Punch, sans faire attendre les autres', () => {
    const punch = recipeOf('fish-house-punch')!
    expect(waitFor(punch, []).minutes).toBe(15)
    expect(waitOf(todo('p', punch.id, 1, 'taken'), []).minutes).toBe(15)
    expect(waitFor(quick, [todo('p', punch.id, 1)]).minutes).toBe(Math.ceil((punch.prep + quick.prep) * SLACK))
    expect(waitOf(queue[2], []).minutes).toBe(Math.ceil(3 * SLACK))
  })
  it('suppose un temps plausible pour chaque cocktail', () => expect(RECIPES.every((r) => r.prep >= 1 && r.prep <= 10)).toBe(true))
})

describe('hauts faits', () => {
  const done = (...args: Parameters<typeof achievementsOf>) => achievementsOf(...args).filter((a) => a.done).map((a) => a.id)
  const noon = new Date(2026, 0, 1, 12).getTime()
  const at = (cocktail: string, more = {}) => orderOf(cocktail, { at: noon, servedAt: noon + 60_000, ...more })
  const soft = ['summertime', 'virgin-sunrise', 'virgin-colada']
  it('n’en donne aucun au départ', () => expect(done([], [])).toEqual([]))
  it('« Tout est parfait » : cinq étoiles partout, trois notes au moins', () => {
    expect(done([], soft.map((c) => ratingOf(c, 5)))).toContain('perfect')
    expect(done([], soft.slice(1).map((c) => ratingOf(c, 5)))).not.toContain('perfect')
    expect(done([], soft.map((c, i) => ratingOf(c, i ? 5 : 4)))).not.toContain('perfect')
  })
  it('« Palais difficile » : une étoile', () => expect(done([], [ratingOf('daiquiri', 1)])).toEqual(['harsh']))
  it('« Critique officiel » : tout noter', () => {
    const notes = soft.map((c) => ratingOf(c, 3))
    expect(done(soft.map((c) => at(c)), notes)).toContain('critic')
    expect(done([...soft, 'daiquiri'].map((c) => at(c)), notes)).not.toContain('critic')
  })
  it('« Arc-en-ciel » et « Capitaine de soirée » : le sans-alcool', () => {
    expect(done(soft.map((c) => at(c)), [])).toEqual(['colours', 'driver'])
    expect(done([at('summertime'), at('daiquiri')], [])).toEqual([])
  })
  it('« Zen » : plus de dix minutes d’attente', () => {
    expect(done([at('daiquiri', { servedAt: noon + 11 * 60_000 })], [])).toEqual(['patient'])
    expect(done([at('daiquiri', { servedAt: undefined })], [])).toEqual([])
  })
  it('« Oiseau de nuit » : n’importe quel verre après minuit', () => {
    const late = { at: new Date(2026, 0, 1, 1).getTime(), servedAt: undefined }
    expect(done([orderOf('summertime', late)], [])).toEqual(['night'])
    expect(done([orderOf('daiquiri', late)], [])).toContain('night')
  })
})

describe('plusieurs verres à la fois', () => {
  const line = (id: string, of: string) => RECIPES.find((r) => r.id === of)!.lines.find((l) => l.id === id)!
  it('seulement au shaker ou au blender', () => {
    expect(RECIPES.filter((r) => !isBatched(r)).map((r) => r.method)).toEqual(Array(6).fill('Directement au verre'))
  })
  it('multiplie les mesures, celles du livre aussi', () => {
    expect(lineText(line('vanilla', 'summertime'), 1, false)).toBe('½ gousse')
    expect([2, 3, 4].map((n) => lineText(line('vanilla', 'summertime'), n, false))).toEqual(['1 gousse', '1 ½ gousse', '2 gousses'])
    expect(lineText(line('orange', 'barbotage'), 2, false)).toBe('4 maxis (16 cl)')
    expect(lineText(line('cognac', 'barbotage'), 3, false)).toBe('3 babys (6 cl)')
    expect(lineText(line('sugar', 'clover-club'), 4, false)).toBe('4 cuillères de bar')
    expect(lineText(line('cane', 'painkiller'), 4, false)).toBe('4 cl, à ton goût')
  })
  it('dit par verre ce qui ne va pas au shaker', () => {
    expect(lineText(line('champagne', 'french-75'), 3, true)).toBe('6 cl par verre')
    expect(lineText(line('champagne', 'barbotage'), 1, true)).toBe('compléter, ≈ 8 cl')
  })
})
