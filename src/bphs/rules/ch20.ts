// src/bphs/rules/ch20.ts
/** BPHS ch.20 (Santhanam): effects of the ninth house, verses 1-31, in our own words. No ages of death are given. */
import type { HCond, HouseRule, Who } from '../houseConditions'
import type { GrahaId } from '../../lib/constants'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const strong = (who: Who): HCond => ({ type: 'strong', who })
const weak = (who: Who): HCond => ({ type: 'not', of: strong(who) })
const withP = (who: Who, planet: GrahaId): HCond => ({ type: 'with', who, planet })
const fallen = (who: Who): HCond => ({ type: 'dignity', who, is: ['Debilitated'] })
const deep = (who: Who): HCond => ({ type: 'deepExalt', who })
const byJupiter = (who: Who): HCond => ({ type: 'aspected', who, planet: 'jupiter' })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `20-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const TRINES = [1, 5, 9]

export const CH20_FORTUNE: HouseRule[] = [
  r('v1', '1-2', 'The 9th lord is strong and in the 9th.', 'Fortunate and well off.', all(inH(9, 9), strong(9))),
  r('v2', '1-2', 'Jupiter in the 9th, the 9th lord in an angle and the ascendant lord strong.', 'Extremely fortunate.',
    all(inH('jupiter', 9), inH(9, ...ANGLES), strong(1))),
  r('v10', '10', 'The 9th lord in the 2nd and the 2nd lord in the 9th.', 'Fortune, conveyances and fame after the 32nd year.', all(inH(9, 2), inH(2, 9))),
  r('v26', '26', 'Venus deeply exalted and with the 9th lord, and Saturn in the 3rd.', 'Abundant fortune.',
    all(deep('venus'), { type: 'with', who: 'venus', lordOf: [9] }, inH('saturn', 3))),
  r('v27', '27-28', 'Jupiter in the 9th and the 9th lord in an angle.', 'Abundant fortune after the 20th year.', all(inH('jupiter', 9), inH(9, ...ANGLES))),
  r('v28', '27-28', 'Mercury deeply exalted and the 9th lord in the 9th.', 'Abundant fortune after the 36th year.', all(deep('mercury'), inH(9, 9))),
  r('v29', '29', 'The ascendant lord in the 9th, the 9th lord in the ascendant and Jupiter in the 7th.', 'Gains of wealth and conveyances.',
    all(inH(1, 9), inH(9, 1), inH('jupiter', 7))),
]

export const CH20_FATHER: HouseRule[] = [
  r('v3', '3', 'The 9th lord strong, Venus in the 9th and Jupiter in an angle.', 'The father is fortunate.',
    all(strong(9), inH('venus', 9), inH('jupiter', ...ANGLES))),
  r('v4', '4', 'The 9th lord debilitated and Mars in the 10th or 12th.', 'The father is poor.', all(fallen(9), inH('mars', 10, 12))),
  r('v5', '5', 'The 9th lord deeply exalted, Venus in an angle and Jupiter 9th from the Navamsa ascendant.', 'The father lives long.',
    all(deep(9), inH('venus', ...ANGLES), { type: 'divHouse', who: 'jupiter', division: 9, houses: [9] })),
  r('v6', '6', 'The 9th lord in an angle, aspected by Jupiter.', 'The father is a king or like one, with conveyances.', all(inH(9, ...ANGLES), byJupiter(9))),   // U-219
  r('v7', '7', 'The 9th lord in the 10th and the 10th lord aspected by a benefic.', 'The father is very rich and famous.',
    all(inH(9, 10), { type: 'aspected', who: 10, nature: 'benefic' })),
  r('v8', '8-9', 'The Sun deeply exalted and the 9th lord in the 11th.', 'Virtuous, liked by rulers and devoted to the father.', all(deep('sun'), inH(9, 11))),
  r('v9', '8-9', 'The Sun in a trine, and the 9th lord in the 7th with or aspected by Jupiter.', 'Devoted to the father.',
    all(inH('sun', ...TRINES), inH(9, 7), any(withP(9, 'jupiter'), byJupiter(9)))),
  r('v11', '11', 'The ascendant lord in the 9th with the 6th lord.', 'Enmity between father and native; the book speaks poorly of the father\'s nature.',
    all(inH(1, 9), { type: 'with', who: 1, lordOf: [6] })),
]

export const CH20_LACK: HouseRule[] = [
  r('v12', '12', 'The 10th and 3rd lords weak, and the 9th lord debilitated or combust.', 'Has to beg for food.',
    all(weak(10), weak(3), any(fallen(9), { type: 'combust', who: 9 }))),
  r('v30', '30', "Rahu in the 5th, Rahu's sign lord in the 8th and the 9th lord debilitated.", 'Without good fortune.',
    all(inH('rahu', 5), { type: 'depositorIn', who: 'rahu', houses: [8] }, fallen(9))),
  r('v31', '31', 'Saturn in the 9th with the Moon, and the ascendant lord debilitated.', 'Lives by begging for food.',
    all(inH('saturn', 9), withP('saturn', 'moon'), fallen(1))),
]

/** v13-25: shown closed, with no ages or years. */
const loss = (n: number, formed: string, when: HCond) => r(`f${n}`, '13-25', formed, "The father's death is indicated.", when)
export const CH20_HARSH: HouseRule[] = [
  loss(1, 'The Sun in the 6th, 8th or 12th, the 8th lord in the 9th, the 12th lord in the ascendant and the 6th lord in the 5th.',
    all(inH('sun', 6, 8, 12), inH(8, 9), inH(12, 1), inH(6, 5))),
  loss(2, 'The Sun in the 8th and the 8th lord in the 9th.', all(inH('sun', 8), inH(8, 9))),
  loss(3, 'The 12th lord in the 9th and the 9th lord in its debilitation Navamsa.', all(inH(12, 9), { type: 'divSign', who: 9, division: 9, signs: 'fall' })),
  loss(4, 'The ascendant lord in the 8th and the 8th lord with the Sun.', all(inH(1, 8), withP(8, 'sun'))),
  loss(5, 'Rahu in the 4th and the Sun in the 5th.', all(inH('rahu', 4), inH('sun', 5))),
  loss(6, 'Saturn 9th from the Moon and the Sun with Rahu.', all({ type: 'fromWho', who: 'saturn', from: 'moon', houses: [9] }, withP('sun', 'rahu'))),
  loss(7, 'The 9th lord in the 12th and the 12th lord in the 9th.', all(inH(9, 12), inH(12, 9))),
  loss(8, "The ascendant lord in the 8th and the Moon in the Sun's Navamsa.", all(inH(1, 8), { type: 'divSign', who: 'moon', division: 9, signs: [4] })),   // U-221
  loss(9, 'The Sun rules the 9th and is with Mars and Saturn.', all({ type: 'samePlanet', a: 9, b: 'sun' }, withP('sun', 'mars'), withP('sun', 'saturn'))),
  loss(10, 'The Sun in the 3rd and Rahu in the 9th.', all(inH('sun', 3), inH('rahu', 9))),
  loss(11, 'Saturn in the 2nd and the Sun in the 8th.', all(inH('saturn', 2), inH('sun', 8))),
  loss(12, "The 9th lord debilitated and that sign's lord in the 9th.", all(fallen(9), { type: 'depositorIn', who: 9, houses: [9] })),
]