// src/bphs/rules/ch14.ts
/** BPHS ch.14 (Santhanam): effects of the third house, verses 1-15, in our own words. Male wording as in the book (U-011). */
import type { HCond, HouseRule, Who } from '../houseConditions'
import type { GrahaId } from '../../lib/constants'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `14-${id}`, verses, formed, effect, when })

const ANGLES_TRINES = [1, 4, 5, 7, 9, 10]
const LORD_AND_MARS: Who[] = [3, 'mars']
/** sits in the 3rd / aspects it from elsewhere */
const aspectsThird = (who: Who) => all({ type: 'onHouse', who, house: 3 }, not(inH(who, 3)))
/** v3: a third malefic is with it, or its sign is owned by a malefic */
const afflicted = (who: Who, other: Who): HCond =>
  any({ type: 'with', who, nature: 'malefic', except: other }, { type: 'signLordIs', who, nature: 'malefic' })

export const CH14_GENERAL: HouseRule[] = [
  r('v1', '1', 'A benefic is in the 3rd or aspects it.', 'Has brothers or sisters, and is courageous.',
    any({ type: 'occupied', house: 3, nature: 'benefic' }, { type: 'seen', house: 3, nature: 'benefic' })),
  r('v2', '2', 'The 3rd lord and Mars both aspect the 3rd, or are both in it.', 'Good results of the 3rd house are enjoyed.',   // U-143
    any(all(aspectsThird(3), aspectsThird('mars')), all(inH(3, 3), inH('mars', 3)))),
  r('v3', '3', 'The 3rd lord and Mars are together, with a malefic or in a malefic\'s sign.', 'Co-born (brothers and sisters) are lost early.',   // U-143, U-144
    all({ type: 'fromWho', who: 'mars', from: 3, houses: [1] }, afflicted('mars', 3))),
]

// v4: sex of planets. Sun, Moon, Mars, Jupiter, Venus from ch.3; Saturn, Rahu male and Mercury, Ketu female from the ch.14 note (U-145).
export const MALE: GrahaId[] = ['sun', 'mars', 'jupiter', 'saturn', 'rahu']
export const FEMALE: GrahaId[] = ['moon', 'venus', 'mercury', 'ketu']
const lordAmong = (ids: GrahaId[]) => any(...ids.map((b): HCond => ({ type: 'samePlanet', a: 3, b })))
const inThirdAmong = (ids: GrahaId[]) => any(...ids.map((g) => inH(g, 3)))
/** the 3rd sign is odd (male) exactly when the rising sign is odd */
const thirdSign = (signs: number[]): HCond => ({ type: 'risingSign', signs })

export const CH14_SEX: HouseRule[] = [
  r('v4-lord-f', '4', 'The 3rd lord is a female planet.', 'Points to younger sisters.', lordAmong(FEMALE)),
  r('v4-in-f', '4', 'A female planet is in the 3rd.', 'Points to younger sisters.', inThirdAmong(FEMALE)),
  r('v4-sign-f', '4', 'The 3rd house is a female (even) sign.', 'Points to younger sisters.', thirdSign([1, 3, 5, 7, 9, 11])),   // U-146
  r('v4-lord-m', '4', 'The 3rd lord is a male planet.', 'Points to younger brothers.', lordAmong(MALE)),
  r('v4-in-m', '4', 'A male planet is in the 3rd.', 'Points to younger brothers.', inThirdAmong(MALE)),
  r('v4-sign-m', '4', 'The 3rd house is a male (odd) sign.', 'Points to younger brothers.', thirdSign([0, 2, 4, 6, 8, 10])),
]

export const CH14_COBORN: HouseRule[] = [
  r('v5-loss', '5-6', 'The 3rd lord and Mars are together in the 8th.', 'Co-born are lost.', all(inH(3, 8), inH('mars', 8))),
  r('v5-joy', '5-6', 'Mars or the 3rd lord is in an angle or trine, or in an exaltation or friendly sign.', 'Happiness from brothers and sisters.',   // U-147
    any(...LORD_AND_MARS.flatMap((who): HCond[] => [{ type: 'in', who, houses: ANGLES_TRINES }, { type: 'dignity', who, is: ['Exalted', 'Friendly sign'] }]))),
  r('v7-elder', '7-11', 'Mercury in the 3rd, the 3rd lord with the Moon, and Mars with Saturn.', 'An elder sister was born before, younger brothers follow, and the third brother dies.',   // U-148
    all(inH('mercury', 3), { type: 'with', who: 3, planet: 'moon' }, { type: 'with', who: 'mars', planet: 'saturn' })),
  r('v7-loss', '7-11', 'Mars is with Rahu and the 3rd lord is debilitated.', 'Younger brothers and sisters are lost; there are three elder ones.',
    all({ type: 'with', who: 'mars', planet: 'rahu' }, { type: 'dignity', who: 3, is: ['Debilitated'] })),
  r('v7-twelve', '7-11', 'The 3rd lord in an angle, and Mars exalted in a trine with Jupiter.',
    'Twelve co-born. The two elders and the 3rd, 7th, 9th and 12th younger ones are short-lived; six live long.',   // U-149
    all(inH(3, 1, 4, 7, 10), { type: 'dignity', who: 'mars', is: ['Exalted'] }, inH('mars', 1, 5, 9), { type: 'with', who: 'mars', planet: 'jupiter' })),
  r('v12-seven', '12-13', 'The 12th lord is together with Mars and Jupiter, and the Moon is in the 3rd.', 'Seven co-born.',   // U-150
    all({ type: 'fromWho', who: 'mars', from: 12, houses: [1] }, { type: 'fromWho', who: 'jupiter', from: 12, houses: [1] }, inH('moon', 3))),
  r('v13-brothers', '12-13', 'The Moon is alone in the 3rd and a male planet aspects it.', 'Younger brothers.',
    all(inH('moon', 3), not({ type: 'with', who: 'moon' }), any(...MALE.map((planet): HCond => ({ type: 'aspected', who: 'moon', planet }))))),
  r('v13-sisters', '12-13', 'The Moon is alone in the 3rd and Venus aspects it.', 'Younger sisters.',
    all(inH('moon', 3), not({ type: 'with', who: 'moon' }), { type: 'aspected', who: 'moon', planet: 'venus' })),
]

export const CH14_ADVERSE: HouseRule[] = [
  r('v14-sun', '14', 'The Sun is in the 3rd.', 'Harms those born before (elder brothers and sisters).', inH('sun', 3)),
  r('v14-saturn', '14', 'Saturn is in the 3rd.', 'Harms those born after (younger brothers and sisters).', inH('saturn', 3)),
  r('v14-mars', '14', 'Mars is in the 3rd.', 'Harms both elder and younger ones.', inH('mars', 3)),
]