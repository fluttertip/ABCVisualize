/** BPHS ch.21 (Santhanam): effects of the tenth house, verses 1-22, in our own words. Doubts: docs/unclear/ch21.md */
import type { HCond, HouseRule, Who } from '../houseConditions'
import { GrahaId, GRAHA_ORDER } from '../../lib/constants'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const strong = (who: Who): HCond => ({ type: 'strong', who })
const exalted = (who: Who): HCond => ({ type: 'exaltSign', who })
const own = (who: Who, division: number): HCond => ({ type: 'division', who, division, is: 'own' })
const withP = (who: Who, planet: GrahaId): HCond => ({ type: 'with', who, planet })
const withBenefic = (who: Who): HCond => ({ type: 'with', who, nature: 'benefic' })
const withMalefic = (who: Who): HCond => ({ type: 'with', who, nature: 'malefic' })
/** two house lords together; one planet ruling both counts (U-225) */
const joined = (a: number, b: number): HCond => any({ type: 'samePlanet', a, b }, { type: 'with', who: a, lordOf: [b] })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `21-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const ANGLES_TRINES = [1, 4, 5, 7, 9, 10]
const DUSTHANA = [6, 8, 12]

export const CH21_CAREER: HouseRule[] = [
  r('v2', '2', 'The 10th lord is strong, and exalted or in its own sign or Navamsa.', 'Great happiness from the father, fame and good deeds.',
    all(strong(10), any(exalted(10), own(10, 1), own(10, 9)))),
  r('v3a', '3', 'The 10th lord is without strength.', 'Obstructions in work.', not(strong(10))),
  r('v3b', '3', 'Rahu is in an angle or a trine.', 'Performs religious sacrifices such as Jyotishtoma.', inH('rahu', ...ANGLES_TRINES)),
  r('v4', '4', 'The 10th lord is with a benefic, or in an angle or trine.', 'Steady gains through rulers\' favour and through business.',
    any(withBenefic(10), inH(10, ...ANGLES_TRINES))),
  r('v8', '8-10', 'The 10th lord is exalted and with Jupiter, and the 9th lord is in the 10th.', 'Honour, wealth and valour.',
    all(exalted(10), withP(10, 'jupiter'), inH(9, 10))),
  r('v9', '8-10', 'The 11th lord in the 10th and the 10th lord in the ascendant, or the 10th and 11th lords together in an angle.', 'A happy life.',
    any(all(inH(11, 10), inH(10, 1)), all(joined(10, 11), inH(10, ...ANGLES)))),
  r('v10', '8-10', 'A strong 10th lord in Pisces with Jupiter.', 'Gains robes, ornaments and happiness.',
    all(strong(10), { type: 'inSigns', who: 10, signs: [11] }, withP(10, 'jupiter'))),
  r('v12', '12', 'Jupiter in Pisces with Venus, the ascendant lord strong and the Moon exalted.', 'Learned and wealthy.',
    all({ type: 'inSigns', who: 'jupiter', signs: [11] }, withP('jupiter', 'venus'), strong(1), exalted('moon'))),
  r('v13', '13', 'The 10th lord in the 11th, the 11th lord in the ascendant and Venus in the 10th.', 'Owns precious stones.',
    all(inH(10, 11), inH(11, 1), inH('venus', 10))),
  r('v14', '14', 'The 10th lord exalted in an angle or trine, with or aspected by Jupiter.', 'Does worthy deeds.',
    all(exalted(10), inH(10, ...ANGLES_TRINES), any(withP(10, 'jupiter'), { type: 'aspected', who: 10, planet: 'jupiter' }))),
  r('v15', '15', 'The 10th lord in the ascendant with the ascendant lord, and the Moon in an angle or trine.', 'Interested in good deeds.',
    all(inH(10, 1), joined(10, 1), inH('moon', ...ANGLES_TRINES))),
  r('v19', '19-21', 'The Moon in the 10th, the 10th lord in a trine from the 10th (house 10, 2 or 6) and the ascendant lord in an angle.', 'Gains fame.',
    all(inH('moon', 10), inH(10, 10, 2, 6), inH(1, ...ANGLES))),
  r('v20', '19-21', 'The 11th lord in the 10th, and the 10th lord strong and aspected by Jupiter.', 'Gains fame.',
    all(inH(11, 10), strong(10), { type: 'aspected', who: 10, planet: 'jupiter' })),
  r('v21', '19-21', 'The 10th lord in the 9th, the ascendant lord in the 10th and the Moon in the 5th.', 'Gains fame.',
    all(inH(10, 9), inH(1, 10), inH('moon', 5))),
]

/** Shown in an Experimental box. */
export const CH21_HARSH: HouseRule[] = [
  r('v4b', '4', 'The 10th lord is in the 6th, 8th or 12th and no benefic is with it.', 'Losses instead of gains through rulers and business.',
    all(inH(10, ...DUSTHANA), not(withBenefic(10)))),
  r('v5', '5', 'Malefics occupy both the 10th and the 11th.', 'Does only bad deeds and shames their own people.',
    all({ type: 'occupied', house: 10, nature: 'malefic' }, { type: 'occupied', house: 11, nature: 'malefic' })),
  r('v6', '6', 'The 10th lord is in the 8th with Rahu.', 'Hates others, is very foolish and does bad deeds.', all(inH(10, 8), withP(10, 'rahu'))),
  r('v7', '7', 'Saturn, Mars and the 10th lord in the 7th, and the 7th lord with a malefic.', 'Given to sensual pleasure and to filling the belly.',
    all(inH('saturn', 7), inH('mars', 7), inH(10, 7), withMalefic(7))),
  r('v11', '11', 'Rahu, the Sun, Saturn and Mars are all in the 11th.', 'Work and duties come to a stop.',
    all(inH('rahu', 11), inH('sun', 11), inH('saturn', 11), inH('mars', 11))),
  r('v16', '16', 'Saturn in the 10th with a debilitated planet, and a malefic 10th from the Navamsa ascendant.', 'Lacks virtuous deeds.',
    all(inH('saturn', 10),
      any(...GRAHA_ORDER.map((p) => all(withP('saturn', p), { type: 'dignity', who: p, is: ['Debilitated'] }))),
      any(...GRAHA_ORDER.map((p) => all({ type: 'isNature', who: p, nature: 'malefic' }, { type: 'divHouse', who: p, division: 9, houses: [10] }))))),
  r('v17', '17', 'The 10th lord in the 8th, and the 8th lord in the 10th with a malefic.', 'Engages in bad acts.',
    all(inH(10, 8), inH(8, 10), withMalefic(8))),
  r('v18', '18', 'The 10th lord is debilitated, and malefics occupy both the 10th and the 7th.', 'Obstructions to what the native does.',
    all({ type: 'dignity', who: 10, is: ['Debilitated'] }, { type: 'occupied', house: 10, nature: 'malefic' }, { type: 'occupied', house: 7, nature: 'malefic' })),
]