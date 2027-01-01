// src/bphs/rules/ch19.ts
/**
 * BPHS ch.19 (Santhanam): effects of the eighth house, verses 1-13, in our own words.
 * No ages or life spans are given for the short-life lines (owner: no death dates).
 * The chapter's other longevity method is ch.43; it is not repeated here.
 */
import type { HCond, HouseRule, Who } from '../houseConditions'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const occMal = (house: number): HCond => ({ type: 'occupied', house, nature: 'malefic' })
const withMal = (who: Who): HCond => ({ type: 'with', who, nature: 'malefic' })
const weak = (who: Who): HCond => not({ type: 'strong', who })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `19-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const GOOD = [1, 4, 5, 7, 9, 10, 11]
/** in the 8th, with a malefic or the ascendant lord (v2-3) */
const inEighthJoined = (who: Who) => all(inH(who, 8), any(withMal(who), { type: 'with', who, lordOf: [1] }))
const wellSet = (who: Who) => any({ type: 'division', who, division: 9, is: 'own' }, { type: 'dignity', who, is: ['Own sign', 'Moolatrikona', 'Friendly sign'] })

export const CH19_LONG: HouseRule[] = [
  r('v1', '1', 'The 8th lord is in an angle.', 'Long life.', inH(8, ...ANGLES)),
  r('v4-a', '4-7', 'The 6th lord is in the 12th.', 'Long life.', inH(6, 12)),
  r('v4-b', '4-7', 'The 6th lord in the 6th and the 12th lord in the 12th.', 'Long life.', all(inH(6, 6), inH(12, 12))),
  r('v4-c', '4-7', 'The 6th lord in the ascendant and the 12th lord in the 8th.', 'Long life.', all(inH(6, 1), inH(12, 8))),   // U-212
  r('v5', '4-7', 'The 5th, 8th and ascendant lords are each in own Navamsa, own sign or a friendly sign.', 'A long span of life.', all(wellSet(5), wellSet(8), wellSet(1))),
  r('v6', '4-7', 'The ascendant, 8th and 10th lords and Saturn are each in an angle, a trine or the 11th.', 'Lives long.',
    all(inH(1, ...GOOD), inH(8, ...GOOD), inH(10, ...GOOD), inH('saturn', ...GOOD))),
]

export const CH19_SHORT: HouseRule[] = [
  r('v2', '2', 'The 8th lord is in the 8th with the ascendant lord or a malefic.', 'Short life.', inEighthJoined(8)),
  r('v3-saturn', '3', 'Saturn is in the 8th with the ascendant lord or a malefic.', 'Short life.', inEighthJoined('saturn')),
  r('v3-tenth', '3', 'The 10th lord is in the 8th with the ascendant lord or a malefic.', 'Short life.', inEighthJoined(10)),
  r('v8', '8-13', 'The ascendant lord is weak and the 8th lord is in an angle.', 'Short life.', all(weak(1), inH(8, ...ANGLES))),   // U-213
  r('v9', '8-13', 'The 8th lord is debilitated, a malefic is in the 8th and the ascendant lord is weak.', 'Short life.',
    all({ type: 'dignity', who: 8, is: ['Debilitated'] }, occMal(8), weak(1))),
  r('v10', '8-13', 'A malefic is in the 8th, with the 8th lord, and in the 12th.', 'Death at birth, as the book puts it.', all(occMal(8), withMal(8), occMal(12))),   // U-214
  r('v12', '8-13', 'A malefic is in the 5th, in the 8th, and with the 8th lord.', 'Very short life.', all(occMal(5), occMal(8), withMal(8))),
  r('v13', '8-13', 'The 8th lord is in the 8th, and the Moon is with a malefic with no benefic aspect.', 'Death in earliest infancy, as the book puts it.',
    all(inH(8, 8), withMal('moon'), not({ type: 'aspected', who: 'moon', nature: 'benefic' }))),
]