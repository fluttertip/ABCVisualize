/** BPHS ch.12 (Santhanam): effects of the first house, verses 1-10, in our own words. Male wording as in the book (U-011). */
import type { HCond, HouseRule } from '../houseConditions'
import type { GrahaId } from '../../lib/constants'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `12-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const ANGLES_TRINES = [1, 4, 5, 7, 9, 10]

/** v1-7: also read from the Moon's sign (v11), except v3, which already names the Moon (U-122). */
export const CH12_BODY: HouseRule[] = [
  r('v1-less', '1-2', 'The ascendant lord is with a malefic, or in the 6th, 8th or 12th.', 'Physical comfort is reduced.',
    any({ type: 'with', who: 1, nature: 'malefic' }, { type: 'in', who: 1, houses: [6, 8, 12] })),
  r('v1-angle', '1-2', 'The ascendant lord is in an angle.', 'Bodily comfort at all times.', { type: 'in', who: 1, houses: ANGLES }),  // U-120
  r('v2-ill', '1-2', 'The ascendant lord is debilitated, combust or in an enemy sign.', 'Illnesses.',
    any({ type: 'dignity', who: 1, is: ['Debilitated', 'Enemy sign'] }, { type: 'combust', who: 1 })),
  r('v2-cure', '1-2', 'A benefic is in an angle or a trine.', 'Diseases clear away.',                                              // U-121
    any(...ANGLES_TRINES.map((house): HCond => ({ type: 'occupied', house, nature: 'benefic' })))),
  r('v4-fair', '4', 'A benefic is in the ascendant.', 'A pleasing appearance.', { type: 'occupied', house: 1, nature: 'benefic' }),
  r('v4-plain', '4', 'A malefic is in the ascendant.', 'Lacking good looks.', { type: 'occupied', house: 1, nature: 'malefic' }),
  r('v4-felicity', '4', 'A benefic is in the ascendant or aspects it.', 'The body enjoys well-being.',
    any({ type: 'occupied', house: 1, nature: 'benefic' }, { type: 'seen', house: 1, nature: 'benefic' })),
  r('v5-long', '5-7', 'The ascendant lord, Mercury, Jupiter or Venus is in an angle or a trine.', 'Long life, wealth, intelligence and the favour of the ruler.',  // U-123
    any(...([1, 'mercury', 'jupiter', 'venus'] as const).map((who): HCond => ({ type: 'in', who, houses: ANGLES_TRINES })))),
  r('v6-fame', '5-7', 'The ascendant lord is in a movable sign and aspected by a benefic.', 'Fame, wealth, plentiful pleasures and bodily comfort.',
    all({ type: 'modality', who: 1, style: 'Movable' }, { type: 'aspected', who: 1, nature: 'benefic' })),
  r('v7-royal', '5-7', 'Mercury, Jupiter or Venus is with the Moon in the ascendant, or is in the 4th, 7th or 10th.', 'Royal marks of fortune.',  // U-124
    any(...(['mercury', 'jupiter', 'venus'] as GrahaId[]).flatMap((who): HCond[] => [
      all({ type: 'in', who, houses: [1] }, { type: 'in', who: 'moon', houses: [1] }),
      { type: 'in', who, houses: [4, 7, 10] },
    ]))),
]

/** v3 (ascendant or Moon) */
export const CH12_HEALTH: HouseRule[] = [
  r('v3-asc', '3', 'A malefic is in or aspects the ascendant, and no benefic aspects it.', 'No sound bodily health.',
    all(any({ type: 'occupied', house: 1, nature: 'malefic' }, { type: 'seen', house: 1, nature: 'malefic' }), not({ type: 'seen', house: 1, nature: 'benefic' }))),
  r('v3-moon', '3', 'A malefic is with or aspects the Moon, and no benefic aspects it.', 'No sound bodily health.',
    all(any({ type: 'with', who: 'moon', nature: 'malefic' }, { type: 'aspected', who: 'moon', nature: 'malefic' }), not({ type: 'aspected', who: 'moon', nature: 'benefic' }))),
]

const OTHERS: GrahaId[] = ['moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']

/** v8-10: matters of birth. Read from the ascendant only. */
export const CH12_BIRTH: HouseRule[] = [
  r('v8-coil', '8', 'Aries, Taurus or Leo rises with Saturn or Mars in it.', 'Born with the cord coiled round a limb.',
    all({ type: 'risingSign', signs: [0, 1, 4] }, any({ type: 'in', who: 'saturn', houses: [1] }, { type: 'in', who: 'mars', houses: [1] }))),
  r('v9-twin', '9', 'The Sun is in a quadruped sign and the other six are strong in dual signs.', 'Born as one of twins.',
    all({ type: 'quadruped', who: 'sun' }, ...OTHERS.flatMap((who): HCond[] => [{ type: 'modality', who, style: 'Dual' }, { type: 'strong', who }]))),
  r('v10-mothers', '10', 'The Sun and Moon are together in one house and one Navamsa.', 'Nursed by three different mothers for the first three months, then raised by the father and a brother.',  // U-126
    all({ type: 'fromWho', who: 'moon', from: 'sun', houses: [1] }, { type: 'sameDivision', a: 'sun', b: 'moon', division: 9 })),
]