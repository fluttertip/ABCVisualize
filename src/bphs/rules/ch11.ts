/** BPHS ch.11 (Santhanam): what each house stands for (v2-13) and when a house thrives or suffers (v14-16). */
import type { HCond, HouseRule } from '../houseConditions'

export interface HouseTopic { house: number; verses: string; topics: string[] }
export const HOUSE_TOPICS: HouseTopic[] = [
  { house: 1, verses: '2', topics: ['physique', 'appearance', 'intellect (the brain)', 'complexion', 'vigour', 'weakness', 'happiness', 'grief', 'inborn nature'] },
  { house: 2, verses: '3', topics: ['wealth', 'grain and food', 'family', 'death', 'enemies', 'metals', 'precious stones'] },
  { house: 3, verses: '4', topics: ['valour', 'servants and attendants', 'brothers and sisters', 'initiatory instruction', 'journeys', 'death of parents'] },   // U-112
  { house: 4, verses: '5', topics: ['conveyances', 'relatives', 'mother', 'happiness', 'treasure', 'lands', 'houses'] },
  { house: 5, verses: '6', topics: ['amulets', 'sacred spells', 'learning', 'knowledge', 'sons', 'royalty or authority', 'fall from position'] },
  { house: 6, verses: '7', topics: ['maternal uncle', 'fears of death', 'enemies', 'ulcers', 'step-mother'] },
  { house: 7, verses: '8', topics: ['wife', 'travel', 'trade', 'loss of sight', 'death'] },
  { house: 8, verses: '9', topics: ['length of life', 'battle', 'enemies', 'forts', 'wealth of the dead', 'events of past and future births'] },
  { house: 9, verses: '10', topics: ['fortune', "wife's brother", 'religion', "brother's wife", 'visits to shrines'] },
  { house: 10, verses: '11', topics: ['royalty or authority', 'position', 'profession and livelihood', 'honour', 'father', 'living abroad', 'debts'] },
  { house: 11, verses: '12', topics: ['all articles', "son's wife", 'income', 'prosperity', 'four-footed animals'] },
  { house: 12, verses: '13', topics: ['expenses', 'history of enemies', "one's own death"] },
]

const not = (of: HCond): HCond => ({ type: 'not', of })
const EVIL = [3, 6, 8, 11, 12]

/**
 * The v14-16 tests for house `h`. The verses set no order of weight, so both lists are reported and nothing is netted off.
 * Planetary war is skipped (U-116). Avastha definitions are from the translator's note (U-117).
 */
export function judgeRules(h: number): { good: HouseRule[]; bad: HouseRule[] } {
  const r = (key: string, formed: string, when: HCond): HouseRule => ({ id: `11-H${h}-${key}`, verses: '14-16', formed, effect: formed, when })
  return {
    good: [
      r('benefic-in', 'A benefic is in the house.', { type: 'occupied', house: h, nature: 'benefic' }),
      r('benefic-seen', 'A benefic aspects the house.', { type: 'seen', house: h, nature: 'benefic' }),
      r('young', 'The house lord is in the youth or prime stage (Kumara or Yuva).', { type: 'age', who: h, is: ['Kumara', 'Yuva'] }),
      r('awake', 'The house lord is awake: in own or exaltation sign.', { type: 'waking', who: h, is: ['Jagrat'] }),
      r('tenth', 'The house lord is in the 10th from the ascendant.', { type: 'in', who: h, houses: [10] }),       // U-113
    ],
    bad: [
      r('unseen', 'The house lord is neither in the house nor aspecting it.', not({ type: 'onHouse', who: h, house: h })),  // U-115
      r('malefic', 'The house lord is joined with a malefic.', { type: 'with', who: h, nature: 'malefic' }),
      r('evil-lord', 'The house lord is joined with the lord of the 3rd, 6th, 8th, 11th or 12th.', { type: 'with', who: h, lordOf: EVIL }),
      r('old', 'The house lord is in the old stage (Vriddha).', { type: 'age', who: h, is: ['Vriddha'] }),
      r('dead', 'The house lord is in the dead stage (Mrita).', { type: 'age', who: h, is: ['Mrita'] }),
      r('asleep', 'The house lord is asleep: debilitated or in an enemy sign.', { type: 'waking', who: h, is: ['Sushupti'] }),
    ],
  }
}