/** BPHS ch.43 v51-78 in our own words. v57 and v58 are not included (U-050). */
import type { Cond, Yoga } from '../yogaConditions'
import type { Nature } from '../shared'

const KENDRA = [1, 4, 7, 10], KONA = [1, 4, 5, 7, 9, 10]
const all = (...of: Cond[]): Cond => ({ type: 'all', of })
const any = (...of: Cond[]): Cond => ({ type: 'any', of })
const not = (of: Cond): Cond => ({ type: 'not', of })
const every = (nature: Nature, houses: number[]): Cond => ({ type: 'every', nature, houses })
const lordInHouses = (lord: number, houses: number[]): Cond => ({ type: 'in', who: [lord], houses })
const helped = any({ type: 'influenced', who: 1, by: 'benefic' }, { type: 'influenced', who: 8, by: 'benefic' })
const bereft = all(not({ type: 'dignified', who: 1 }), not({ type: 'strong', who: 1 }), not({ type: 'dignified', who: 8 }), not({ type: 'strong', who: 8 }))
const hurt = (who: number | 'mars' | 'saturn'): Cond => any({ type: 'combust', who }, { type: 'influenced', who, by: 'malefic' })

export const CLASSES: [string, string][] = [
  ['Balarishta', '8 years'], ['Yogarishta', '20 years'], ['Short', '32 years'], ['Medium', '64 years'],
  ['Long', '120 years'], ['Super-natural (Divya)', '1000 years'], ['Unlimited', 'beyond that, won only by merit'],
]

export const CH43_YOGAS: Yoga[] = []
const y = (verses: string, result: string, formed: string, when: Cond) =>
  CH43_YOGAS.push({ id: `43-${verses}-${CH43_YOGAS.length}`, verses, result, formed, when })

y('55', 'Unlimited life', 'Cancer rises with Jupiter and the Moon in it, Venus and Mercury in angles, the rest in 3, 6 or 11.',
  all({ type: 'risingSign', sign: 3 }, { type: 'in', who: ['jupiter', 'moon'], houses: [1] }, { type: 'in', who: ['venus', 'mercury'], houses: KENDRA }, { type: 'in', who: ['sun', 'mars', 'saturn'], houses: [3, 6, 11] }))
y('56', 'Super-natural life span (1000 years)', 'Benefics in angles or trines, malefics in 3, 6 or 11, and the 8th sign owned by a benefic.',
  all(every('benefic', KONA), every('malefic', [3, 6, 11]), { type: 'houseLordIs', house: 8, nature: 'benefic' }))
y('60', 'Full life span', 'A benefic in an angle, and the ascendant lord with or aspected by a benefic.',
  all({ type: 'some', nature: 'benefic', houses: KENDRA }, { type: 'influenced', who: 1, by: 'benefic' }))
y('61', 'Full life span', 'Ascendant lord in an angle with or aspected by Jupiter and Venus.',
  all(lordInHouses(1, KENDRA), { type: 'influenced', who: 1, by: 'jupiter' }, { type: 'influenced', who: 1, by: 'venus' }))
y('62', 'Full life span', 'Three planets exalted, among them the lords of the ascendant and 8th; no malefic in the 8th.',
  all({ type: 'exaltedCount', min: 3 }, { type: 'exalted', who: 1 }, { type: 'exalted', who: 8 }, not({ type: 'some', nature: 'malefic', houses: [8] })))
y('63', 'Long life', 'Three planets in the 8th in exaltation, own or friendly signs, with a strong ascendant lord.',
  all({ type: 'dignifiedIn', house: 8, min: 3 }, { type: 'strong', who: 1 }))
y('64', 'Long life', 'Saturn or the ascendant lord together with an exalted planet.', any({ type: 'withExalted', who: 'saturn' }, { type: 'withExalted', who: 1 }))
y('65', 'Long life', 'Malefics in 3, 6 or 11 and benefics in angles.', all(every('malefic', [3, 6, 11]), every('benefic', KENDRA)))
y('66', 'Full life span', 'Benefics in 6, 7 or 8 and malefics in 3 or 11.', all(every('benefic', [6, 7, 8]), every('malefic', [3, 11])))
y('67', 'Full life span', "The 8th lord a friend of the Sun, malefics in 6 or 12, ascendant lord in an angle.",
  all({ type: 'sunSees', who: 8, as: 'friend' }, { type: 'every', nature: 'malefic', houses: [6, 12], except: 1 }, lordInHouses(1, KENDRA)))
y('68', 'Long life', 'A malefic in the 8th while the 10th lord is exalted.', all({ type: 'some', nature: 'malefic', houses: [8] }, { type: 'exalted', who: 10 }))
y('69', 'Long life', 'A dual sign rises and its lord is in an angle, a trine or exalted.',
  all({ type: 'risingDual' }, any(lordInHouses(1, KONA), { type: 'exalted', who: 1 })))
y('70', 'Long life', 'A dual sign rises, its lord is strong, and two malefics are in angles from that lord.',
  all({ type: 'risingDual' }, { type: 'strong', who: 1 }, { type: 'fromPlanet', who: 1, nature: 'malefic', houses: KENDRA, min: 2 }))
for (const [result, where, houses] of [['Long life', 'an angle', KENDRA], ['Medium life', 'a Panaphara house (2, 5, 8, 11)', [2, 5, 8, 11]], ['Short life', 'an Apoklima house (3, 6, 9, 12)', [3, 6, 9, 12]]] as const)
  y('71-73', result, `The stronger of the ascendant and 8th lords is in ${where}.`, { type: 'strongerIn', a: 1, b: 8, houses: [...houses] })
for (const [result, as, text] of [['Long life', 'friend', 'a friend of'], ['Medium life', 'neutral', 'neutral to'], ['Short life', 'enemy', 'an enemy of']] as const)
  y('71-73', result, `The ascendant lord is ${text} the Sun.`, { type: 'sunSees', who: 1, as })
y('74', 'Short life', 'Mars and the 3rd lord, or the 8th lord and Saturn, each combust or with or aspected by a malefic.',
  any(all(hurt('mars'), hurt(3)), all(hurt(8), hurt('saturn'))))
y('75', 'Short life', 'Ascendant lord in 6, 8 or 12 with a malefic and no benefic company or aspect.',
  all(lordInHouses(1, [6, 8, 12]), { type: 'influenced', who: 1, by: 'malefic', mode: 'with' }, not({ type: 'influenced', who: 1, by: 'benefic' })))
y('76', 'Short life', 'Malefics in angles without benefic company or aspect, and the ascendant lord not strong.',
  all({ type: 'some', nature: 'malefic', houses: KENDRA, noBenefic: true }, not({ type: 'strong', who: 1 })))
y('77', 'Short life', 'Malefics in both the 2nd and 12th without benefic company or aspect.',
  all({ type: 'some', nature: 'malefic', houses: [2], noBenefic: true }, { type: 'some', nature: 'malefic', houses: [12], noBenefic: true }))
y('78', 'Short life', 'Ascendant and 8th lords without dignity or strength, and unhelped.', all(bereft, not(helped)))
y('78', 'Medium life', 'Ascendant and 8th lords without dignity or strength, but helped by a benefic.', all(bereft, helped))