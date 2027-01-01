// src/bphs/rules/ch13.ts
/** BPHS ch.13 (Santhanam): effects of the second house, verses 1-13, in our own words. */
import type { HCond, HouseRule } from '../houseConditions'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `13-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const GOOD = [1, 2, 4, 5, 7, 9, 10]          // the 2nd, angles and trines
const ANGLES_TRINES = [1, 4, 5, 7, 9, 10]
const EVIL = [6, 8, 12]
const twoLords = not({ type: 'samePlanet', a: 2, b: 11 })

export const CH13_WEALTH: HouseRule[] = [
  r('v1-good', '1-2', 'The 2nd lord is in the 2nd, an angle or a trine.', 'Wealth is promoted.', { type: 'in', who: 2, houses: GOOD }),
  r('v1-evil', '1-2', 'The 2nd lord is in the 6th, 8th or 12th.', 'Money matters decline.', { type: 'in', who: 2, houses: EVIL }),
  r('v2-benefic', '1-2', 'A benefic is in the 2nd.', 'Wealth is given.', { type: 'occupied', house: 2, nature: 'benefic' }),
  r('v2-malefic', '1-2', 'A malefic is in the 2nd.', 'Wealth is destroyed.', { type: 'occupied', house: 2, nature: 'malefic' }),
  r('v3-own', '3', 'Jupiter rules the 2nd and is in it.', 'Wealthy.',                                  // U-129
    all({ type: 'samePlanet', a: 2, b: 'jupiter' }, { type: 'in', who: 'jupiter', houses: [2] })),
  r('v3-mars', '3', 'Jupiter is joined with Mars.', 'Wealthy.', { type: 'with', who: 'jupiter', planet: 'mars' }),
  r('v4-exchange', '4', 'The 2nd lord is in the 11th and the 11th lord in the 2nd.', 'Wealth is acquired.',       // U-130
    all(twoLords, { type: 'in', who: 2, houses: [11] }, { type: 'in', who: 11, houses: [2] })),
  r('v4-join', '4', 'The 2nd and 11th lords are together in an angle or a trine.', 'Wealth is acquired.',
    all(twoLords, { type: 'fromWho', who: 11, from: 2, houses: [1] }, { type: 'in', who: 2, houses: ANGLES_TRINES })),
  r('v5', '5', 'The 2nd lord is in an angle, and either the 11th lord is in a trine from it or Jupiter or Venus joins or aspects the 2nd lord.', 'Wealthy.',  // U-131
    all({ type: 'in', who: 2, houses: ANGLES }, any(
      all(twoLords, { type: 'fromWho', who: 11, from: 2, houses: [5, 9] }),
      { type: 'with', who: 2, planet: 'jupiter' }, { type: 'with', who: 2, planet: 'venus' },
      { type: 'aspected', who: 2, planet: 'jupiter' }, { type: 'aspected', who: 2, planet: 'venus' }))),
  r('v6-penniless', '6-7', 'The 2nd and 11th lords are in the 6th, 8th or 12th, and a malefic is in the 2nd.', 'Without money.',
    all({ type: 'in', who: 2, houses: EVIL }, { type: 'in', who: 11, houses: EVIL }, { type: 'occupied', house: 2, nature: 'malefic' })),
  r('v7-penury', '6-7', 'The 2nd and 11th lords are each combust or joined with a malefic.', 'Poverty from birth; even food must be begged for.',  // U-132
    all(any({ type: 'combust', who: 2 }, { type: 'with', who: 2, nature: 'malefic' }), any({ type: 'combust', who: 11 }, { type: 'with', who: 11, nature: 'malefic' }))),
  r('v8-penalty', '8', 'The 2nd and 11th lords are in the 6th, 8th or 12th, Mars in the 11th and Rahu in the 2nd.', 'Wealth is lost through punishment by the government.',
    all({ type: 'in', who: 2, houses: EVIL }, { type: 'in', who: 11, houses: EVIL }, { type: 'in', who: 'mars', houses: [11] }, { type: 'in', who: 'rahu', houses: [2] })),
  r('v9-charity', '9', 'Jupiter in the 11th, Venus in the 2nd, a benefic in the 12th, and the 2nd lord with a benefic.', 'Spending on religious or charitable causes.',
    all({ type: 'in', who: 'jupiter', houses: [11] }, { type: 'in', who: 'venus', houses: [2] }, { type: 'occupied', house: 12, nature: 'benefic' }, { type: 'with', who: 2, nature: 'benefic' })),
  r('v10-fame', '10', 'The 2nd lord is in its own sign or exalted.', 'Looks after own people, helps others and becomes famous.',
    { type: 'dignity', who: 2, is: ['Own sign', 'Exalted', 'Moolatrikona'] }),                          // U-133
  r('v11-ease', '11', 'The 2nd lord is with a benefic and holds Paravatamsa or a higher grade.', 'All kinds of wealth without effort.',  // U-134
    all({ type: 'with', who: 2, nature: 'benefic' }, { type: 'goodVargas', who: 2, min: 6 })),
]

/** v13: printed at the top of the ch.14 attachment. */
export const CH13_SPEECH: HouseRule[] = [
  r('v13-tales', '13', 'A malefic is in the 2nd and the 2nd lord is joined with a malefic.', 'Carries tales, speaks untruth and suffers windy (Vata) disorders.',   // U-140
    all({ type: 'occupied', house: 2, nature: 'malefic' }, { type: 'with', who: 2, nature: 'malefic' })),
]

export const CH13_EYES: HouseRule[] = [
  r('v12-fine', '12', 'The 2nd lord is strong.', 'Beautiful eyes.', { type: 'strong', who: 2 }),
  r('v12-trouble', '12', 'The 2nd lord is in the 6th, 8th or 12th.', 'Disease or deformity of the eyes.', { type: 'in', who: 2, houses: EVIL }),
]