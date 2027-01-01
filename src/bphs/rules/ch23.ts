/** BPHS ch.23 (Santhanam): effects of the twelfth house, verses 1-14, in our own words. Doubts: docs/unclear/ch23.md */
import type { HCond, HouseRule, Who } from '../houseConditions'
import { GRAHAS, GrahaId, RASHIS } from '../../lib/constants'
import { SEVEN } from '../shared'

const any = (...of: HCond[]): HCond => ({ type: 'any', of })
const all = (...of: HCond[]): HCond => ({ type: 'all', of })
const not = (of: HCond): HCond => ({ type: 'not', of })
const inH = (who: Who, ...houses: number[]): HCond => ({ type: 'in', who, houses })
const exalted = (who: Who): HCond => ({ type: 'exaltSign', who })
const own = (who: Who, division: number): HCond => ({ type: 'division', who, division, is: 'own' })
const occupied = (nature: 'benefic' | 'malefic'): HCond => ({ type: 'occupied', house: 12, nature })
const seen = (nature: 'benefic' | 'malefic'): HCond => ({ type: 'seen', house: 12, nature })
const lordWith = (nature: 'benefic' | 'malefic'): HCond => ({ type: 'with', who: 12, nature })
const lordSeen = (nature: 'benefic' | 'malefic'): HCond => ({ type: 'aspected', who: 12, nature })
const r = (id: string, verses: string, formed: string, effect: string, when: HCond): HouseRule => ({ id: `23-${id}`, verses, formed, effect, when })

/** signs ruled by a natural enemy of the planet (U-236) */
const enemySigns = (p: GrahaId) => RASHIS.flatMap((s, i) => (GRAHAS[p].enemies.includes(s.lord) ? [i] : []))

export const CH23_SPENDING: HouseRule[] = [
  r('v1', '1-4', 'The 12th lord is with a benefic, in its own sign or exalted, or a benefic is in the 12th.', 'Money is spent on good things.',
    any(lordWith('benefic'), own(12, 1), exalted(12), occupied('benefic'))),
  r('v2', '1-4', 'The Moon rules the 12th and is exalted, in its own sign or Navamsa, or in the 5th, 9th or 11th (birth chart or Navamsa).',
    'Beautiful houses and beds, fine scents and pleasures, rich clothes and ornaments; learned and lordly.',
    all({ type: 'samePlanet', a: 12, b: 'moon' },
      any(exalted('moon'), own('moon', 1), own('moon', 9), inH('moon', 5, 9, 11), { type: 'divHouse', who: 'moon', division: 9, houses: [5, 9, 11] }))),
  r('v6', '5-6', 'The 12th lord is in an angle or a trine.', 'Will have a spouse.', inH(12, 1, 4, 5, 7, 9, 10)),
  r('v10', '10', 'A benefic in the 12th, and the 12th lord exalted or joined or aspected by a benefic.', 'Attains final liberation.',
    all(occupied('benefic'), any(exalted(12), lordWith('benefic'), lordSeen('benefic')))),
  r('v11', '11', 'Malefics join and aspect both the 12th lord and the 12th house.', 'Wanders from country to country.',
    all(lordWith('malefic'), lordSeen('malefic'), occupied('malefic'), seen('malefic'))),
  r('v12', '12', 'Benefics join and aspect both the 12th lord and the 12th house.', 'Moves about within their own country.',
    all(lordWith('benefic'), lordSeen('benefic'), occupied('benefic'), seen('benefic'))),
  r('v14', '14', 'The ascendant lord in the 12th, and the 12th lord in the ascendant with Venus.', 'Spends on religious purposes.',
    all(inH(1, 12), inH(12, 1), { type: 'with', who: 12, planet: 'venus' })),
]

/** Shown in an Experimental box. */
export const CH23_HARSH: HouseRule[] = [
  r('v5', '5-6', 'The 12th lord is in the 6th or 8th, in an enemy or debilitation Navamsa, or in the 8th of the Navamsa.',
    'Little happiness from the wife, troubled by expenses and lacking general happiness.',
    any(inH(12, 6, 8), { type: 'divSign', who: 12, division: 9, signs: 'fall' }, { type: 'divHouse', who: 12, division: 9, houses: [8] },
      ...SEVEN.map((p) => all({ type: 'samePlanet', a: 12, b: p }, { type: 'divSign', who: 12, division: 9, signs: enemySigns(p) })))),
  r('v9a', '9', 'Rahu in the 12th with Mars, Saturn and the Sun.', 'The book says the native goes to hell.',
    all(inH('rahu', 12), inH('mars', 12), inH('saturn', 12), inH('sun', 12))),
  r('v9b', '9', 'The 12th lord is with the Sun.', 'The book says the native goes to hell.', { type: 'with', who: 12, planet: 'sun' }),
  r('v13', '13', 'Saturn or Mars in the 12th, with no benefic aspect on it.', 'Earns by sinful means.',
    all(any(inH('saturn', 12), inH('mars', 12)), not(seen('benefic')))),
]