/** BPHS ch.22 (Santhanam): effects of the eleventh house, verses 1-11, in our own words. Doubts: docs/unclear/ch22.md */
import type { HCond, HouseRule, Who } from '../houseConditions'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `22-${id}`, verses, formed, effect, when })

export const CH22_GAINS: HouseRule[] = [
  r('v2a', '2', 'The 11th lord in the 11th, or in an angle or trine.', 'Many gains.', inH(11, 1, 4, 5, 7, 9, 10, 11)),
  r('v2b', '2', 'The 11th lord is exalted, even if combust.', 'Many gains.', { type: 'exaltSign', who: 11 }),
  r('v3', '3', 'The 11th lord in the 2nd, and the 2nd lord in an angle with Jupiter.', 'Great gains.',
    all(inH(11, 2), inH(2, 1, 4, 7, 10), { type: 'with', who: 2, planet: 'jupiter' })),
  r('v4', '4', 'The 11th lord in the 3rd and a benefic in the 11th.', 'Gains 2,000 nishkas (gold coins) in the 36th year.',
    all(inH(11, 3), { type: 'occupied', house: 11, nature: 'benefic' })),
  r('v5', '5', 'The 11th lord with a benefic in an angle or trine.', 'Acquires 500 nishkas in the 40th year.',
    all(inH(11, 1, 4, 5, 7, 9, 10), { type: 'with', who: 11, nature: 'benefic' })),
  r('v6', '6', 'Jupiter in the 11th, the Moon in the 2nd and Venus in the 9th.', 'Owns 6,000 nishkas.',
    all(inH('jupiter', 11), inH('moon', 2), inH('venus', 9))),
  r('v7', '7', 'Jupiter, Mercury and the Moon in the 9th (11th from the 11th).', 'Wealth, grain, good fortune, diamonds and ornaments.',
    all(inH('jupiter', 9), inH('mercury', 9), inH('moon', 9))),
  r('v8', '8', 'The 11th lord in the ascendant and the ascendant lord in the 11th.', 'Gains 1,000 nishkas in the 33rd year.', all(inH(11, 1), inH(1, 11))),
  r('v9', '9', 'The 11th lord in the 2nd and the 2nd lord in the 11th.', 'Abundant fortune after marriage.', all(inH(11, 2), inH(2, 11))),
  r('v10', '10', 'The 11th lord in the 3rd and the 3rd lord in the 11th.', 'Wealth through brothers and sisters, and fine ornaments.',
    all(inH(11, 3), inH(3, 11))),
  r('v11', '11', 'The 11th lord debilitated or combust, or in the 6th, 8th or 12th with a malefic.', 'No gains despite many efforts.',
    any({ type: 'dignity', who: 11, is: ['Debilitated'] }, { type: 'combust', who: 11 },
      all(inH(11, 6, 8, 12), { type: 'with', who: 11, nature: 'malefic' }))),
]