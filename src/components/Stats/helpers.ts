import { FUN, RECIPES } from '@/constants'
import { decimal, euros, glassWord, minutesText } from '@/helpers/format'
import type { Stats } from '@/helpers/stats'
import type { Fact } from './types'

const plural = (n: number, word: string): string => `${decimal(n)} ${word}${n >= 2 ? 's' : ''}`
const minutes = (ms: number): string => (ms < 60_000 ? `${Math.round(ms / 1000)} s` : minutesText(Math.round(ms / 60_000)))
/** Avec les secondes : « 1 min 24 s ». */
const exact = (seconds: number): string => [seconds >= 60 && minutesText(Math.floor(seconds / 60)), seconds % 60 > 0 && `${seconds % 60} s`].filter(Boolean).join(' ')
const clock = (at: number): string => new Date(at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

const saved = (s: Stats): string => `Ici : ${euros(s.cost)}. Économisé : ${euros(s.bar - s.cost)}, mais payé : 0 €, car tout est gratos`

/** Les chiffres du bilan, avec leur comparaison. */
export const factsOf = (s: Stats): Fact[] => {
  const kilos = (s.cubes * FUN.cubeGrams) / 1000
  const facts: Fact[] = [
    { value: glassWord(s.glasses), label: `servis à ${plural(s.guests, 'personne')}` },
    { value: euros(s.bar), label: 'au bar, à peu près', joke: saved(s) },
    { value: `${decimal(s.litres)} l`, label: 'de liquide versé' },
    { value: plural(s.cubes, 'glaçon'), label: `≈ ${decimal(kilos)} kg de glace` },
  ]
  if (s.shakes > 0) facts.push({ value: exact(s.shakes * FUN.shakeSeconds), label: 'à secouer le shaker', joke: `${glassWord(s.shakes)} au shaker, ${FUN.shakeSeconds} s chacun : le reste se fait sans` })
  if (s.lemonCl > 0) facts.push({ value: `${decimal(s.lemonCl)} cl`, label: 'de jus de citron', joke: 'jaune et vert' })
  if (s.wait) facts.push({ value: minutes(s.wait.average), label: 'd’attente en moyenne', joke: `record du bar : ${minutes(s.wait.best)}` })
  if (s.rush) facts.push({ value: clock(s.rush.at), label: 'le quart d’heure de folie', joke: `${plural(s.rush.count, 'commande')} d’un coup` })
  return facts
}

/** Les mêmes chiffres, pour une seule personne. */
export const personalFacts = (s: Stats): Fact[] => {
  const [favourite] = s.ranking
  const facts: Fact[] = [
    { value: glassWord(s.glasses), label: 'servis' },
    { value: `${s.ranking.length} sur ${RECIPES.length}`, label: 'cocktails de la carte goûtés' },
    { value: euros(s.bar), label: 'au bar, à peu près', joke: saved(s) },
    { value: `${decimal(s.litres * 100)} cl`, label: 'de liquide, en tout' },
    { value: plural(s.cubes, 'glaçon'), label: 'utilisés' },
  ]
  if (favourite && favourite.count > 1) facts.push({ value: favourite.recipe.name, label: 'le préféré', joke: `${favourite.count} fois` })
  if (s.wait) facts.push({ value: minutes(s.wait.average), label: 'd’attente en moyenne' })
  return facts
}
