/** BPHS ch.7 data in our own words. Choices are logged in docs/UNCLEAR.md. */
import type { GrahaId } from '../../lib/constants'
import type { Rel } from '../../lib/classical'

/** v1-8: what each division is used for. */
export const VARGA_USE: Record<number, string> = {
  1: 'Physique', 2: 'Wealth', 3: 'Happiness through brothers and sisters', 4: 'Fortunes', 7: 'Sons and grandsons', 9: 'Spouse',
  10: 'Power and position', 12: 'Parents', 16: 'Gains and troubles through conveyances', 20: 'Worship', 24: 'Learning',
  27: 'Strength and weakness', 30: 'Evil effects', 40: 'Good and bad effects', 45: 'All matters', 60: 'All matters',
}

/** v17-25: full points of each division; every column adds to 20. */
export type Weights = Record<number, number>
const SHAD: Weights = { 1: 6, 2: 2, 3: 4, 9: 5, 12: 2, 30: 1 }
export const SAPTA_SIGN_ORDER: Weights = { 1: 5, 2: 2, 3: 3, 7: 2.5, 9: 4.5, 12: 2, 30: 1 }
export const SAPTA_TRANSLATOR: Weights = { 1: 5, 2: 2, 3: 3, 9: 2.5, 12: 4.5, 30: 2, 7: 1 }
const DASA: Weights = { 1: 3, 2: 1.5, 3: 1.5, 7: 1.5, 9: 1.5, 10: 1.5, 12: 1.5, 16: 1.5, 30: 1.5, 60: 5 }
const SHODASA: Weights = { 1: 3.5, 2: 1, 3: 1, 4: 0.5, 7: 0.5, 9: 3, 10: 0.5, 12: 0.5, 16: 2, 20: 0.5, 24: 0.5, 27: 0.5, 30: 1, 40: 0.5, 45: 0.5, 60: 4 }
export const weightSets = (sapta: Weights): { key: string; name: string; weights: Weights }[] => [
  { key: 'shad', name: 'Shad Varga', weights: SHAD }, { key: 'sapta', name: 'Sapta Varga', weights: sapta },
  { key: 'dasa', name: 'Dasa Varga', weights: DASA }, { key: 'shodasa', name: 'Shodasa Varga', weights: SHODASA },
]

/** v21-25: points out of 20 by the planet's relation to the division's lord. */
export const OWN_VISWA = 20
export const VISWA: Record<Rel, number> = { 'Great friend': 18, Friend: 15, Neutral: 10, Enemy: 7, 'Great enemy': 5 }

/** v13-16 */
export const SUN_HORA_PLANETS: GrahaId[] = ['sun', 'mars', 'jupiter', 'mercury']
export const MOON_HORA_PLANETS: GrahaId[] = ['moon', 'venus', 'saturn', 'mercury']

/** v30-32: the eight grade names; the point ranges are the translator's table (U-106). Lower limit first. */
export const DASA_GRADES: [number, string][] = [
  [17.5, 'Atipoorna'], [15, 'Poorna'], [12.5, 'Atimadhya'], [10, 'Madhya'], [7.5, 'Swalpa'], [5, 'Atiswalpa'], [2.5, 'Heena'], [0, 'Atiheena'],
]

/** v33-36 */
export const HOUSE_GROUPS: [string, number[]][] = [
  ['Kendra (angle)', [1, 4, 7, 10]], ['Panaphara', [2, 5, 8, 11]], ['Apoklima', [3, 6, 9, 12]], ['Kona (trine)', [5, 9]],
  ['Trika (evil)', [6, 8, 12]], ['Chaturasra', [4, 8]], ['Upachaya', [3, 6, 10, 11]],
]
/** v37-38 */
export const BHAVA_NAMES = ['Thanu', 'Dhana', 'Sahaja', 'Bandhu', 'Putra', 'Ari', 'Yuvati', 'Randhra', 'Dharma', 'Karma', 'Labha', 'Vyaya']

/** v39-43: a house is also counted from this planet. */
export const ALSO_FROM: { from: GrahaId; house: number; topic: string }[] = [
  { from: 'sun', house: 9, topic: 'Father' }, { from: 'sun', house: 10, topic: 'Matters of the 10th' }, { from: 'sun', house: 11, topic: 'Matters of the 11th' },
  { from: 'moon', house: 4, topic: 'Matters of the 4th' }, { from: 'moon', house: 1, topic: 'Matters of the 1st' }, { from: 'moon', house: 2, topic: 'Matters of the 2nd' },
  { from: 'moon', house: 11, topic: 'Matters of the 11th' }, { from: 'moon', house: 9, topic: 'Matters of the 9th' },
  { from: 'mars', house: 3, topic: 'Matters of the 3rd' }, { from: 'mercury', house: 6, topic: 'Matters of the 6th' },
  { from: 'jupiter', house: 5, topic: 'Children' }, { from: 'venus', house: 7, topic: 'Spouse' },
  { from: 'saturn', house: 8, topic: 'Death' }, { from: 'saturn', house: 12, topic: 'Death' },
]