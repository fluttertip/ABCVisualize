// src/bphs/rules/ch17.ts
/** BPHS ch.17 (Santhanam): effects of the sixth house, in our own words. Male wording as in the book (U-011). */
import type { HCond, HouseRule, Who } from '../houseConditions'
import { GRAHAS, GRAHA_ORDER, GrahaId } from '../../lib/constants'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const withPlanet = (who: Who, planet: GrahaId): HCond => ({ type: 'with', who, planet })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `17-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const exchange = (a: number, b: number) => all(inH(a, b), inH(b, a))

/** v2. One of the houses in the verse is unreadable (U-181). */
export const CH17_ULCERS: HouseRule[] = [
  r('v2', '2', 'The 6th lord is in the 6th or the ascendant.', 'Ulcers or bruises on the body.', inH(6, 6, 1)),
]

/** v3-5 for the native: the body part of each planet (translator's note, U-183). */
const PART: Record<GrahaId, string> = { sun: 'head', moon: 'face', mars: 'neck', mercury: 'navel', jupiter: 'nose', venus: 'eyes', saturn: 'feet', rahu: 'abdomen', ketu: 'abdomen' }
export const CH17_SELF: HouseRule[] = GRAHA_ORDER.map((p) => {
  const node = p === 'rahu' || p === 'ketu'
  const tests: HCond[] = [inH(p, 6, 8), { type: 'with', who: p, lordOf: [6] }]
  if (!node) tests.push({ type: 'samePlanet', a: 6, b: p })
  return r(`self-${p}`, '3-5', `${GRAHAS[p].name} ${node ? 'is' : 'rules the 6th, is'} in the 6th or 8th, or is with the 6th lord.`, `Trouble in the ${PART[p]}.`, any(...tests))
})

/** v3-5 for relatives. Who stands for whom comes from notes in the ch.14 and ch.17 texts (U-184). */
export interface Relative { name: string; house: number; karaka: GrahaId }
export const RELATIVES: Relative[] = [
  { name: 'younger brothers and sisters', house: 3, karaka: 'mars' },
  { name: 'the mother', house: 4, karaka: 'moon' },
  { name: 'children', house: 5, karaka: 'jupiter' },
  { name: 'the spouse', house: 7, karaka: 'venus' },
  { name: 'the father', house: 9, karaka: 'sun' },
  { name: 'elder brothers and sisters', house: 11, karaka: 'jupiter' },
]
export interface RelativeRule extends HouseRule { who: Who }
export const CH17_RELATIVES: RelativeRule[] = RELATIVES.flatMap((rel) => ([rel.karaka, rel.house] as Who[]).map((who) => ({
  ...r(`rel-${rel.house}-${who}`, '3-5',
    `${typeof who === 'number' ? `The ${who}th lord` : `${GRAHAS[who].name}, significator,`} is with the 6th lord or in the 6th or 8th.`.replace('3th', '3rd'),
    `Ulcers or bruises to ${rel.name}`, any(inH(who, 6, 8), { type: 'with', who, lordOf: [6] })),
  who,
})))
export const partOf = (id: GrahaId) => PART[id]

export const CH17_FACE: HouseRule[] = [
  r('v6', '6', 'The ascendant lord is in a sign of Mars or Mercury and Mercury aspects it.', 'Diseases of the face.',
    all({ type: 'inSigns', who: 1, signs: [0, 7, 2, 5] }, { type: 'aspected', who: 1, planet: 'mercury' })),
]

const marsOrMercuryRises: HCond = { type: 'risingSign', signs: [0, 7, 2, 5] }
const whiteBase = (other: GrahaId) => all(inH('moon', 1), not({ type: 'risingSign', signs: [3] }), withPlanet('moon', other))

export const CH17_SKIN: HouseRule[] = [
  r('v7-lord', '7-8½', 'Mars or Mercury rules the ascendant and is with the Moon, Rahu and Saturn.', 'Leprosy.',   // U-186
    all(marsOrMercuryRises, withPlanet(1, 'moon'), withPlanet(1, 'rahu'), withPlanet(1, 'saturn'))),
  r('v7-white', '7-8½', 'The Moon is with Rahu in the ascendant, which is not Cancer.', 'White leprosy.', whiteBase('rahu')),
  r('v7-black', '7-8½', 'The Moon is with Saturn in the ascendant, which is not Cancer.', 'Black leprosy.', whiteBase('saturn')),
  r('v7-blood', '7-8½', 'The Moon is with Mars in the ascendant, which is not Cancer.', 'Blood leprosy.', whiteBase('mars')),
]

/** v9-12½: the 6th and 8th lords with a third planet in one house. */
const THIRD: [GrahaId, string][] = [
  ['sun', 'Fever and tumours.'], ['mars', 'Swelling and hardening of blood vessels, wounds and weapon injuries.'], ['mercury', 'Bilious diseases.'],
  ['jupiter', 'Any disease is destroyed.'], ['venus', 'Diseases through women.'], ['saturn', 'Windy (Vata) diseases.'],
  ['rahu', "Danger from people of what the book calls low caste."], ['ketu', 'Diseases of the navel.'], ['moon', 'Danger from water, and phlegm disorders.'],
]
export const diseasesIn = (house: number): HouseRule[] => THIRD.map(([p, effect]) =>
  r(`v9-${house}-${p}`, '9-12½', `The 6th and 8th lords and ${GRAHAS[p].name} are in house ${house}.`, effect,
    all(inH(6, house), inH(8, house), inH(p, house), not({ type: 'samePlanet', a: 6, b: p }), not({ type: 'samePlanet', a: 8, b: p }))))   // U-176
/** houses of the relatives in RELATIVES */
export const CH17_KIN_DISEASES: HouseRule[] = RELATIVES.flatMap((rel) =>
  diseasesIn(rel.house).map((x) => ({ ...x, effect: `For ${rel.name}: ${x.effect}` })))

/** v13-19½ */
export const CH17_TIMING: HouseRule[] = [
  r('v13-life', '13-19½', 'Saturn is with Rahu, a malefic is with the 6th lord and a malefic is in the 6th.', 'Illness throughout life.',   // U-188
    all(withPlanet('saturn', 'rahu'), { type: 'with', who: 6, nature: 'malefic' }, { type: 'occupied', house: 6, nature: 'malefic' })),
  r('v14-fever', '13-19½', 'Mars in the 6th and the 6th lord in the 8th.', 'Severe fever at ages 6 and 12.', all(inH('mars', 6), inH(6, 8))),
  r('v15-leprosy', '13-19½', 'The Moon in Sagittarius or Pisces and Jupiter in the 6th.', 'Leprosy at ages 19 and 22.',
    all({ type: 'inSigns', who: 'moon', signs: [8, 11] }, inH('jupiter', 6))),
  r('v16-lungs', '13-19½', 'Rahu in the 6th, the ascendant lord in the 8th and Mandi (Gulika) in an angle.', 'Consumption at age 26.',
    all(inH('rahu', 6), inH(1, 8), { type: 'mandiIn', houses: ANGLES })),
  r('v17-spleen', '13-19½', 'The 6th and 12th lords exchange houses.', 'Spleen disorders at ages 29 and 30.', exchange(6, 12)),
  r('v18-blood', '13-19½', 'Saturn and the Moon together in the 6th.', 'Blood leprosy at age 45.', all(inH('saturn', 6), inH('moon', 6))),
  r('v19-wind', '13-19½', 'Saturn is with one of its enemies and the ascendant lord is in the ascendant.', 'Windy diseases such as rheumatism at age 59.',
    all(any(...GRAHAS.saturn.enemies.map((p) => withPlanet('saturn', p))), inH(1, 1))),
]

/** v20-28 */
export const CH17_YEARS: HouseRule[] = [
  r('v20-animals', '20-22', 'The Moon with the 6th lord, the 8th lord in the 6th and the 12th lord in the ascendant.', 'Trouble from animals at age 8.',
    all(withPlanet(6, 'moon'), inH(8, 6), inH(12, 1))),
  r('v23-water', '23-25', 'The Sun in the 6th or 8th and the Moon 12th from the Sun.', 'Danger from water in the 5th and 9th years.',
    all(inH('sun', 6, 8), { type: 'fromWho', who: 'moon', from: 'sun', houses: [12] })),
  r('v24-pox', '23-25', 'Saturn in the 8th and Mars in the 7th.', 'Small-pox in the 10th and 30th years.', all(inH('saturn', 8), inH('mars', 7))),
  r('v25-vessels', '23-25', 'The 8th lord with Rahu, in an angle or trine from the 8th, and in the 8th in Navamsa.', 'Swelling of blood vessels and urinary disorders at ages 18 and 22.',   // U-191
    all(withPlanet(8, 'rahu'), inH(8, 8, 11, 2, 5, 12, 4), { type: 'divHouse', who: 8, division: 9, houses: [8] })),
  r('v26-enemies', '26', 'The 11th and 6th lords exchange signs.', 'Loss of wealth through enemies in the 31st year.', exchange(11, 6)),
  r('v27-sons', '27', 'The 5th lord in the 6th, the 6th lord with Jupiter and the 12th lord in the ascendant.', "One's own sons turn against him.",
    all(inH(5, 6), withPlanet(6, 'jupiter'), inH(12, 1))),
  r('v28-dogs', '28', 'The ascendant lord and 6th lord exchange houses.', 'Fear from dogs at ages 10 and 19.', exchange(1, 6)),
]