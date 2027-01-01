// src/bphs/rules/ch15.ts
/** BPHS ch.15 (Santhanam): effects of the fourth house, verses 2-14, in our own words. Male wording as in the book (U-011). */
import type { HCond, HouseRule, Who } from '../houseConditions'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `15-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const ANGLES_TRINES = [1, 4, 5, 7, 9, 10]

export const CH15_COMFORTS: HouseRule[] = [
  r('v2', '2', 'The 4th lord or the ascendant lord is in the 4th, and a benefic aspects the 4th.', 'Full comforts of a home.',   // U-154
    all(any(inH(4, 4), inH(1, 4)), { type: 'seen', house: 4, nature: 'benefic' })),
  r('v3', '3', 'The 5th lord is in its own sign, own Navamsa or exaltation.', 'Comforts of land, vehicles, houses and musical instruments.',   // U-155
    any({ type: 'dignity', who: 5, is: ['Own sign', 'Moolatrikona', 'Exalted'] }, { type: 'division', who: 5, division: 9, is: 'own' })),
  r('v4', '4', 'The 10th and 4th lords are together in an angle or a trine.', 'Beautiful mansions.',
    all({ type: 'fromWho', who: 10, from: 4, houses: [1] }, { type: 'in', who: 4, houses: ANGLES_TRINES })),
  r('v8', '8', 'The Sun in the 4th, the Moon and Saturn in the 9th, and Mars in the 11th.', 'Owns cows and buffaloes.',
    all(inH('sun', 4), inH('moon', 9), inH('saturn', 9), inH('mars', 11))),
]

export const CH15_PEOPLE: HouseRule[] = [
  r('v5', '5', 'Mercury is in the ascendant, and the 4th lord is a benefic aspected by another benefic.', 'Honoured by relatives.',
    all(inH('mercury', 1), { type: 'isNature', who: 4, nature: 'benefic' }, { type: 'aspected', who: 4, nature: 'benefic' })),
  r('v6', '6', 'A benefic is in the 4th, the 4th lord is in its exaltation sign, and the Moon or Mars (significator of the mother) is strong.', 'The mother lives long.',   // U-156
    all({ type: 'occupied', house: 4, nature: 'benefic' }, { type: 'exaltSign', who: 4 }, any({ type: 'strong', who: 'moon' }, { type: 'strong', who: 'mars' }))),
  r('v7', '7', 'The 4th lord and Venus are in angles, and Mercury is exalted.', 'The mother is happy.',
    all({ type: 'in', who: 4, houses: ANGLES }, { type: 'in', who: 'venus', houses: ANGLES }, { type: 'dignity', who: 'mercury', is: ['Exalted'] })),
  r('v9', '9', 'The 4th house is a movable sign, and its lord and Mars are together in the 6th or 8th.', 'Unable to speak.',   // U-157
    all({ type: 'risingSign', signs: [0, 3, 6, 9] }, any(all(inH(4, 6), inH('mars', 6)), all(inH(4, 8), inH('mars', 8))))),
]

export const CH15_VEHICLES: HouseRule[] = [
  r('v10-12th', '10-14', 'The ascendant lord is a benefic, the 4th lord is debilitated or in the 11th, and Venus is in the 12th.', 'Vehicles in the 12th year.',   // U-158
    all({ type: 'isNature', who: 1, nature: 'benefic' }, any({ type: 'dignity', who: 4, is: ['Debilitated'] }, inH(4, 11)), inH('venus', 12))),
  r('v11-32nd', '10-14', 'The Sun is in the 4th, and the 4th lord is exalted and with Venus.', 'Vehicles in the 32nd year.',
    all(inH('sun', 4), { type: 'dignity', who: 4, is: ['Exalted'] }, { type: 'with', who: 4, planet: 'venus' })),
  r('v12-42nd', '10-14', 'The 4th and 10th lords are together, and the 4th lord is in its exaltation Navamsa.', 'Vehicles in the 42nd year.',   // U-159
    all({ type: 'fromWho', who: 10, from: 4, houses: [1] }, { type: 'division', who: 4, division: 9, is: 'exalted' })),
  r('v13-exchange', '10-14', 'The 4th and 11th lords exchange houses.', 'Vehicles in the 12th year.',
    all({ type: 'not', of: { type: 'samePlanet', a: 4, b: 11 } }, inH(4, 11), inH(11, 4))),
  r('v14-good', '10-14', 'A benefic is in or aspects the 4th, or is with or aspects the 4th lord.', 'Happy with vehicles and free from accidents.',   // U-160
    any({ type: 'occupied', house: 4, nature: 'benefic' }, { type: 'seen', house: 4, nature: 'benefic' }, { type: 'with', who: 4, nature: 'benefic' }, { type: 'aspected', who: 4, nature: 'benefic' })),
  r('v14-bad', '10-14', 'A malefic is in or aspects the 4th, or is with or aspects the 4th lord.', 'Losses through vehicles and serious accidents.',
    any({ type: 'occupied', house: 4, nature: 'malefic' }, { type: 'seen', house: 4, nature: 'malefic' }, { type: 'with', who: 4, nature: 'malefic' }, { type: 'aspected', who: 4, nature: 'malefic' })),
]