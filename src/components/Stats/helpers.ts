import { BAR, FUN, RECIPES } from '@/constants'
import { decimal, euros, glassWord } from '@/helpers/format'
import type { Stats } from '@/helpers/stats'
import type { Fact } from './types'

const plural = (n: number, word: string): string => `${decimal(n)} ${word}${n >= 2 ? 's' : ''}`
const minutes = (ms: number): string => (ms < 60_000 ? `${Math.round(ms / 1000)} s` : `${Math.round(ms / 60_000)} min`)
const clock = (at: number): string => new Date(at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

/** Les chiffres du bilan, avec leur comparaison. */
export const factsOf = (s: Stats): Fact[] => {
  const kilos = (s.cubes * FUN.cubeGrams) / 1000
  const tower = (s.glasses * FUN.glassCm) / 100
  const facts: Fact[] = [
    { value: glassWord(s.glasses), label: `servis à ${plural(s.guests, 'personne')}`, joke: `dont ${s.soft} sans alcool` },
    { value: euros(s.bar), label: 'au bar, à peu près', joke: `Ici : ${euros(s.cost)}. Économisé : ${euros(s.bar - s.cost)}` },
    { value: `${decimal(s.alcohol / 7.89)} cl`, label: 'd’alcool pur, tous ensemble', joke: `soit ${plural(s.alcohol / FUN.wineGrams, 'bouteille')} de vin, ou ${plural(s.alcohol / FUN.beerGrams, 'demi')} de bière` },
    { value: `${decimal(s.litres)} l`, label: 'de liquide versé' },
    { value: plural(s.cubes, 'glaçon'), label: `≈ ${decimal(kilos)} kg de glace` },
    { value: `${decimal(tower)} m`, label: 'de verres empilés', joke: `${decimal(tower / (FUN.giraffeCm / 100))} girafe${tower / (FUN.giraffeCm / 100) >= 2 ? 's' : ''} de haut` },
  ]
  if (s.shakes > 0) facts.push({ value: minutes(s.shakes * FUN.shakeSeconds * 1000), label: 'à secouer le shaker', joke: 'séance de sport validée' })
  if (s.lemons + s.limes > 0) facts.push({ value: plural(s.lemons + s.limes, 'citron'), label: 'pressés ou pilés', joke: `${s.lemons} jaune${s.lemons > 1 ? 's' : ''}, ${s.limes} vert${s.limes > 1 ? 's' : ''}` })
  if (s.wait) facts.push({ value: minutes(s.wait.average), label: 'd’attente en moyenne', joke: `record du bar : ${minutes(s.wait.best)}` })
  if (s.rush) facts.push({ value: clock(s.rush.at), label: 'le quart d’heure de folie', joke: `${plural(s.rush.count, 'commande')} d’un coup` })
  return facts
}

/** Les mêmes chiffres, pour une seule personne. */
export const personalFacts = (s: Stats): Fact[] => {
  const [favourite] = s.ranking
  const facts: Fact[] = [
    { value: glassWord(s.glasses), label: 'servis', joke: `dont ${s.soft} sans alcool` },
    { value: `${s.ranking.length} sur ${RECIPES.length}`, label: 'cocktails de la carte goûtés' },
    { value: euros(s.bar), label: 'au bar, à peu près', joke: `Ici : ${euros(s.cost)}. Économisé : ${euros(s.bar - s.cost)}` },
    { value: `${decimal(s.litres * 100)} cl`, label: 'de liquide, en tout' },
    { value: plural(s.cubes, 'glaçon'), label: 'utilisés' },
  ]
  if (favourite && favourite.count > 1) facts.push({ value: favourite.recipe.name, label: 'le préféré', joke: `${favourite.count} fois` })
  if (s.wait) facts.push({ value: minutes(s.wait.average), label: 'd’attente en moyenne' })
  return facts
}

export const averageDrinks = (s: Stats): number => (s.guests ? s.alcohol / 10 / s.guests : 0)

export const reportText = (s: Stats): string =>
  [
    'Bilan de la soirée',
    ...factsOf(s).map((f) => `- ${f.value} ${f.label}${f.joke ? ` (${f.joke})` : ''}`),
    'Classement : ' + s.ranking.map(({ recipe, count }) => `${recipe.name} ${count}`).join(', '),
    ...s.awards.map((a) => `${a.title} : ${a.name} (${a.why})`),
    `Prix de bar supposés : ${BAR.strong} € avec alcool, ${BAR.soft} € sans.`,
  ].join('\n')
