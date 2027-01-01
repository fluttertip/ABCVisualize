// src/bphs/rules/ch16.ts
/** BPHS ch.16 (Santhanam): effects of the fifth house, verses 1-32, in our own words. "Sons" and male wording as in the book (U-011). */
import type { HCond, HouseRule, Who } from '../houseConditions'
import type { GrahaId } from '../../lib/constants'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const together = (a: Who, b: Who): HCond => ({ type: 'fromWho', who: b, from: a, houses: [1] })
/** `who` counted from `from` */
const from = (who: Who, base: Who, house: number): HCond => ({ type: 'fromWho', who, from: base, houses: [house] })
const withPlanet = (who: Who, planet: GrahaId): HCond => ({ type: 'with', who, planet })
const withMalefic = (who: Who): HCond => ({ type: 'with', who, nature: 'malefic' })
const fallen = (who: Who): HCond => ({ type: 'dignity', who, is: ['Debilitated'] })
const occ = (house: number, nature: 'benefic' | 'malefic'): HCond => ({ type: 'occupied', house, nature })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `16-${id}`, verses, formed, effect, when })

const ANGLES = [1, 4, 7, 10]
const ANGLES_TRINES = [1, 4, 5, 7, 9, 10]
const EVIL = [6, 8, 12]
const OWN = ['Own sign', 'Moolatrikona']
const wellPlaced = (who: Who) => any({ type: 'dignity', who, is: OWN }, { type: 'in', who, houses: ANGLES_TRINES })
const SEVEN: GrahaId[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']

export const CH16_CHILDREN: HouseRule[] = [
  r('v1-happy', '1-3', 'The ascendant and 5th lords are each in own sign, an angle or a trine.', 'Full happiness through children.', all(wellPlaced(1), wellPlaced(5))),
  r('v2-none', '1-3', 'The 5th lord is in the 6th, 8th or 12th.', 'No children.', { type: 'in', who: 5, houses: EVIL }),
  r('v3-none', '1-3', 'The 5th lord is combust, or is with a malefic and weak.', 'No children, or children born do not live long.',   // U-163
    any({ type: 'combust', who: 5 }, all(withMalefic(5), not({ type: 'strong', who: 5 })))),
  r('v8-hard', '8', 'The 5th lord is in the 6th, 8th, 12th or 5th, or in an enemy sign or debilitated.', 'Children come with difficulty.',   // U-165
    any({ type: 'in', who: 5, houses: [5, ...EVIL] }, { type: 'dignity', who: 5, is: ['Enemy sign', 'Debilitated'] })),
  r('v9-adopt', '9', 'Saturn or Mercury owns the 5th, and Saturn and Mandi (Gulika) are in it or aspect it.', 'Adopted children.',   // U-166
    all(any({ type: 'samePlanet', a: 5, b: 'saturn' }, { type: 'samePlanet', a: 5, b: 'mercury' }),
      { type: 'onHouse', who: 'saturn', house: 5 }, { type: 'mandiIn', houses: [5, 11] })),
  r('v11-adopt', '11', 'Six planets in the 5th, the 5th lord in the 12th, and the Moon and ascendant lord strong.', 'An adopted child is indicated.',   // U-167
    all({ type: 'count', house: 5, min: 6, among: SEVEN }, inH(5, 12), { type: 'strong', who: 'moon' }, { type: 'strong', who: 1 })),
  r('v12-many', '12', 'The 5th lord is strong, and strong Mercury, Jupiter and Venus aspect the 5th.', 'Many children.',
    all({ type: 'strong', who: 5 }, ...(['mercury', 'jupiter', 'venus'] as GrahaId[]).flatMap((g): HCond[] =>
      [{ type: 'strong', who: g }, { type: 'onHouse', who: g, house: 5 }, not(inH(g, 5))]))),
  r('v13-daughters', '13', 'The 5th lord is with the Moon or in a decanate of the Moon.', 'Daughters.', any(withPlanet(5, 'moon'), { type: 'moonDecanate', who: 5 })),
  r('v16-yes', '16', 'The 5th lord is exalted, or in the 2nd, 5th or 9th, or joined or aspected by Jupiter.', 'Children are obtained.',
    any({ type: 'dignity', who: 5, is: ['Exalted'] }, inH(5, 2, 5, 9), withPlanet(5, 'jupiter'), { type: 'aspected', who: 5, planet: 'jupiter' })),
  r('v17-mean', '17', 'Three or more malefics and no benefic in the 5th, and the 5th lord debilitated.', 'Children who take to low deeds.',   // U-168
    all({ type: 'count', house: 5, min: 3, nature: 'malefic' }, not(occ(5, 'benefic')), fallen(5))),
]

/** Verses that name an age for a child's birth. */
export const CH16_TIMING: HouseRule[] = [
  r('v18', '18', 'Jupiter in the 5th and the 5th lord with Venus.', 'A child in the 32nd or 33rd year.', all(inH('jupiter', 5), withPlanet(5, 'venus'))),
  r('v19', '19', 'The 5th lord is in an angle with Jupiter.', 'A child at the age of 30 or 36.', all({ type: 'in', who: 5, houses: ANGLES }, together(5, 'jupiter'))),
  r('v20', '20', 'Jupiter in the 9th, and Venus with the ascendant lord in the 9th from Jupiter.', 'A child at the age of 40.',
    all(inH('jupiter', 9), from('venus', 'jupiter', 9), withPlanet(1, 'venus'))),
]

export const CH16_NUMBER: HouseRule[] = [
  r('n10', '24-32', 'Malefics in the 4th and 6th, the 5th lord deeply exalted with the ascendant lord, and Jupiter with a benefic.', 'Ten sons.',   // U-170
    all(occ(4, 'malefic'), occ(6, 'malefic'), { type: 'deepExalt', who: 5 }, together(5, 1), { type: 'with', who: 'jupiter', nature: 'benefic' })),
  r('n9', '24-32', 'Jupiter deeply exalted, Rahu with the 2nd lord, and the 9th lord in the 9th.', 'Nine sons.',
    all({ type: 'deepExalt', who: 'jupiter' }, withPlanet(2, 'rahu'), inH(9, 9))),
  r('n8', '24-32', 'Jupiter in the 5th or 9th, the 5th lord strong, and the 2nd lord in the 10th.', 'Eight sons.',
    all(inH('jupiter', 5, 9), { type: 'strong', who: 5 }, inH(2, 10))),
  r('n7-twins', '24-32', 'Saturn in the 9th and the 5th lord in the 5th.', 'Seven sons, with twins twice.', all(inH('saturn', 9), inH(5, 5))),
  r('n7-lost', '24-32', 'The 5th lord in the 5th with the 2nd lord.', 'Seven sons, of whom three die.', all(inH(5, 5), { type: 'with', who: 5, lordOf: [2] })),
  r('n1', '24-32', 'A malefic in the 5th, and Jupiter 5th from Saturn or Saturn 5th from Jupiter.', 'Only one son.',   // U-171
    all(occ(5, 'malefic'), any(from('jupiter', 'saturn', 5), from('saturn', 'jupiter', 5)))),
  r('n-wife', '24-32', 'A malefic in the 5th, or Saturn 5th from Jupiter.', 'Children only through a second or third wife.',   // U-172
    any(occ(5, 'malefic'), from('saturn', 'jupiter', 5))),
]

/** Verses on losing children and on birth by another father. Shown closed, with a warning. */
export const CH16_HARSH: HouseRule[] = [
  r('v4-first', '4', 'The 5th lord in the 6th and the ascendant lord with Mars.', 'The first child is lost, and the wife does not conceive again.',
    all(inH(5, 6), withPlanet(1, 'mars'))),
  r('v5-one', '5', 'The 5th lord debilitated in the 6th, 8th or 12th, with Mercury and Ketu in the 5th.', 'Only one child.',
    all(fallen(5), { type: 'in', who: 5, houses: EVIL }, inH('mercury', 5), inH('ketu', 5))),
  r('v6-one', '6', 'The 5th lord debilitated and not aspecting the 5th, with Saturn and Mercury in the 5th.', 'Only one child.',
    all(fallen(5), not({ type: 'onHouse', who: 5, house: 5 }), inH('saturn', 5), inH('mercury', 5))),
  r('v7-late', '7', 'The 9th lord in the ascendant, the 5th lord debilitated, and Ketu with Mercury in the 5th.', 'A child only after great hardship.',
    all(inH(9, 1), fallen(5), inH('ketu', 5), inH('mercury', 5))),
  r('v10-parents', '10', 'The Sun and Moon in one sign and one Navamsa.', 'Brought up by three mothers or two fathers.',
    all(together('sun', 'moon'), { type: 'sameDivision', a: 'sun', b: 'moon', division: 9 })),
  r('v14-birth', '14', 'The 5th lord in a movable sign, Saturn in the 5th, and Rahu with the Moon.', 'Doubt about who the father is.',   // U-169
    all({ type: 'modality', who: 5, style: 'Movable' }, inH('saturn', 5), withPlanet('moon', 'rahu'))),
  r('v15-birth', '15', 'The Moon in the 8th, Jupiter 8th from the Moon, and a malefic with or aspecting the Moon.', 'Born of another father.',
    all(inH('moon', 8), from('jupiter', 'moon', 8), any(withMalefic('moon'), { type: 'aspected', who: 'moon', nature: 'malefic' }))),
  r('v21-loss', '21', 'Rahu in the 5th, the 5th lord with a malefic, and Jupiter debilitated.', 'Loss of a child.',
    all(inH('rahu', 5), withMalefic(5), fallen('jupiter'))),
  r('v22-loss', '22', 'One malefic 5th from Jupiter and another in the 5th house.', 'Loss of children.',   // U-173
    any(all(not(inH('jupiter', 1)), occ(5, 'malefic'), { type: 'natureFrom', from: 'jupiter', house: 5, nature: 'malefic' }),
      all(inH('jupiter', 1), { type: 'count', house: 5, min: 2, nature: 'malefic' }))),
  r('v23-grief', '23', 'Mandi (Gulika) in the ascendant and the ascendant lord debilitated.', 'Grief over a child.',
    all({ type: 'mandiIn', houses: [1] }, fallen(1))),
  r('n-lose-all', '24-32', 'A malefic in the 5th, Saturn 5th from Jupiter, the ascendant lord in the 2nd, and the 5th lord with Mars.', 'A long life, but children are lost one after another.',
    all(occ(5, 'malefic'), from('saturn', 'jupiter', 5), inH(1, 2), withPlanet(5, 'mars'))),
]