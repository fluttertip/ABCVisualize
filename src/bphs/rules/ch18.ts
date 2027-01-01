// src/bphs/rules/ch18.ts
/**
 * BPHS ch.18 (Santhanam): effects of the seventh house, in our own words. Male wording as in the book (U-011).
 * The sexually explicit lines (parts of v7-13) are deliberately left out (U-194).
 * Ages of a wife's death are left out, and childhood marriage ages are not given as numbers.
 */
import type { HCond, HouseRule, Who } from '../houseConditions'
import type { GrahaId } from '../../lib/constants'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const from = (who: Who, base: Who, house: number): HCond => ({ type: 'fromWho', who, from: base, houses: [house] })
const withPlanet = (who: Who, planet: GrahaId): HCond => ({ type: 'with', who, planet })
const inSigns = (who: Who, ...signs: number[]): HCond => ({ type: 'inSigns', who, signs })
const strong = (who: Who): HCond => ({ type: 'strong', who })
const fallen = (who: Who): HCond => ({ type: 'dignity', who, is: ['Debilitated'] })
const own = (who: Who): HCond => ({ type: 'dignity', who, is: ['Own sign', 'Moolatrikona'] })
const exaltSign = (who: Who): HCond => ({ type: 'exaltSign', who })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `18-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const EVIL = [6, 8, 12]
const beneficOn = (who: Who) => any({ type: 'with', who, nature: 'benefic' }, { type: 'aspected', who, nature: 'benefic' })

export const CH18_MARRIAGE: HouseRule[] = [
  r('v1-happy', '1', 'The 7th lord is in its own sign or exaltation sign.', 'Full happiness through wife and marriage.', any(own(7), exaltSign(7))),
  r('v2-sick', '2', 'The 7th lord is in the 6th, 8th or 12th, and not in its own or exaltation sign.', 'The wife is sickly.',
    all(inH(7, ...EVIL), not(any(own(7), exaltSign(7))))),
  r('v3-desire', '3', 'Venus is in the 7th.', 'Very strong sexual desire.', inH('venus', 7)),
  r('v4-fortune', '4-5', 'The 7th lord is strong and with or aspected by a benefic.', 'Wealth, honour, happiness and good fortune.', all(strong(7), beneficOn(7))),
  r('v5-many', '4-5', 'The 7th lord is debilitated, combust or in an enemy sign.', 'Sickly wives, and more than one wife.',
    any(fallen(7), { type: 'combust', who: 7 }, { type: 'dignity', who: 7, is: ['Enemy sign'] })),
  r('v6-many', '6', "The 7th lord is in Saturn's or Venus's sign with a benefic aspect, or is exalted.", 'Many wives.',   // U-197
    any(all(inSigns(7, 1, 6, 9, 10), { type: 'aspected', who: 7, nature: 'benefic' }), exaltSign(7))),
  r('v9-weak', '9-9½', 'Saturn occupies, aspects or rules the 7th.', 'A sickly and weak spouse.',   // U-198
    any({ type: 'onHouse', who: 'saturn', house: 7 }, { type: 'samePlanet', a: 7, b: 'saturn' })),
  r('v10-control', '10-13½', 'Malefics are in the 12th and 7th and the waning Moon is in the 5th.', 'The wife dominates him and is at odds with his family.',
    all({ type: 'occupied', house: 12, nature: 'malefic' }, { type: 'occupied', house: 7, nature: 'malefic' }, inH('moon', 5), { type: 'isNature', who: 'moon', nature: 'malefic' })),
  r('v14-virtue', '14-15', 'The 7th lord is exalted, and the strong ascendant lord and a benefic are in the 7th.', 'A virtuous wife, and a family that grows through sons and grandsons.',
    all(exaltSign(7), inH(1, 7), strong(1), { type: 'with', who: 1, nature: 'benefic' })),
  r('v16-evil', '16', 'A malefic is in the 7th or with the 7th lord.', 'Troubles come to the wife, more so if the 7th or its lord is weak.',
    any({ type: 'occupied', house: 7, nature: 'malefic' }, { type: 'with', who: 7, nature: 'malefic' })),
  r('v18-unhappy', '18', 'The Moon in the 7th, the 7th lord in the 12th and Venus not strong.', 'No happiness in marriage.',
    all(inH('moon', 7), inH(7, 12), not(strong('venus')))),
]

/** the rising Navamsas whose 7th is ruled by Mercury or Saturn (Gemini, Virgo, Capricorn, Aquarius) */
const NAV_RISING = [8, 11, 3, 4]
export const CH18_NUMBER: HouseRule[] = [
  r('v19-two', '19-21', "The 7th lord is debilitated, or with a malefic in a malefic's sign, and the 7th sign or 7th Navamsa belongs to Mercury or Saturn.", 'Two wives.',   // U-200
    all(any(fallen(7), all({ type: 'with', who: 7, nature: 'malefic' }, { type: 'signLordIs', who: 7, nature: 'malefic' })),
      any({ type: 'risingSign', signs: [8, 11, 3, 4] }, { type: 'divRising', division: 9, signs: NAV_RISING }))),
  r('v20-three', '19-21', 'Mars and Venus in the 7th, or Saturn in the 7th with the ascendant lord in the 8th.', 'Three wives.',
    any(all(inH('mars', 7), inH('venus', 7)), all(inH('saturn', 7), inH(1, 8)))),
  r('v21-many', '19-21', 'Venus is in a dual sign whose lord is exalted, and the 7th lord is strong.', 'Many wives.',
    all(any(all(inSigns('venus', 2, 5), exaltSign('mercury')), all(inSigns('venus', 8, 11), exaltSign('jupiter'))), strong(7))),
]

const early = 'Marriage in childhood.'
export const CH18_TIMING: HouseRule[] = [
  r('v23', '23', "The Sun in the 7th, and the lord of that sign is with Venus.", early, all(inH('sun', 7), withPlanet(7, 'venus'))),
  r('v25', '25', 'Venus in an angle and the ascendant lord in Capricorn or Aquarius.', early, all(inH('venus', ...ANGLES), inSigns(1, 9, 10))),
  r('v26', '26', 'Venus in an angle and Saturn 7th from Venus.', 'Marriage in childhood or at 19.', all(inH('venus', ...ANGLES), from('saturn', 'venus', 7))),
  r('v27', '27', 'Venus 7th from the Moon and Saturn 7th from Venus.', 'Marriage at 18.', all(from('venus', 'moon', 7), from('saturn', 'venus', 7))),
  r('v28', '28', 'The 2nd lord in the 11th and the ascendant lord in the 10th.', 'Marriage at 15, as the book states it.', all(inH(2, 11), inH(1, 10))),
  r('v29', '29', 'The 2nd and 11th lords exchange houses.', early, all(inH(2, 11), inH(11, 2))),
  r('v30', '30', 'Venus in the 2nd and the 2nd lord with Mars.', 'Marriage at 22 or 27.', all(inH('venus', 2), withPlanet(2, 'mars'))),
  r('v31', '31', 'The 7th lord in the 12th and the ascendant lord in the 7th of the Navamsa.', 'Marriage at 23 or 26.',
    all(inH(7, 12), { type: 'divHouse', who: 1, division: 9, houses: [7] })),
  r('v33', '33', 'Venus in the 5th and Rahu in the 5th or 9th.', 'Marriage at 31 or 33.', all(inH('venus', 5), inH('rahu', 5, 9))),
  r('v34', '34', 'Venus in the ascendant and the 7th lord in the 7th.', 'Marriage at 30 or 27.', all(inH('venus', 1), inH(7, 7))),
  r('v40', '40-41', 'The Moon 7th from Venus, Mercury 7th from the Moon and the 8th lord in the 5th.', 'Three marriages: in childhood, at 22 and at 33.',
    all(from('moon', 'venus', 7), from('mercury', 'moon', 7), inH(8, 5))),
]

export const CH18_LOSS: HouseRule[] = [
  r('v3-loss', '3', 'Venus is with a malefic.', 'Loss of the wife.', { type: 'with', who: 'venus', nature: 'malefic' }),
  r('v17', '17', 'The 7th lord is weak in the 6th, 8th or 12th, or is debilitated.', 'The wife dies early.',
    any(all(not(strong(7)), inH(7, ...EVIL)), fallen(7))),
  r('v35-a', '35-39', 'The 7th lord is debilitated and Venus is in the 8th.', 'Loss of the wife.', all(fallen(7), inH('venus', 8))),
  r('v36', '35-39', 'The 7th lord in the 8th and the 12th lord in the 7th.', 'Loss of the wife.', all(inH(7, 8), inH(12, 7))),
  r('v37', '35-39', 'Rahu in the 2nd and Mars in the 7th.', 'The wife dies soon after marriage, from snake bite.', all(inH('rahu', 2), inH('mars', 7))),
  r('v38', '35-39', "Venus in the 8th and the 8th lord in a sign of Saturn.", 'Death of the wife.', all(inH('venus', 8), inSigns(8, 9, 10))),
  r('v39', '35-39', 'The ascendant lord is debilitated and the 2nd lord is in the 8th.', 'Loss of the wife.', all(fallen(1), inH(2, 8))),
  r('v42', '42', 'Mars in the 6th, Rahu in the 7th and Saturn in the 8th.', 'The wife does not live long.', all(inH('mars', 6), inH('rahu', 7), inH('saturn', 8))),
]