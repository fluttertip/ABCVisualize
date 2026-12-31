/** BPHS ch.12 v8 and v12-15: limbs shown by the houses, by the rising decanate, and the marks on them. */
import { GRAHA_ORDER, GrahaId } from '../../lib/constants'
import type { ChartData } from '../../lib/chart'
import { vargaPos } from '../../lib/vargas'
import { norm360 } from '../../lib/math'
import { natureOf, Nature } from '../shared'
import { SIGN_INFO } from '../rules/ch4'

/** one list per rising decanate; index 0 = 1st house ... index 6 = 7th house */
const LIMBS = [
  ['head', 'eye', 'ear', 'nostril', 'temple', 'chin', 'face'],
  ['neck', 'shoulder', 'arm', 'side of the trunk', 'heart', 'stomach', 'navel'],
  ['pelvis', 'anus or penis', 'testicle', 'thigh', 'knee', 'calf', 'foot'],
]
export type Side = 'left' | 'right'
export const risingDecanate = (c: ChartData) => Math.min(2, Math.floor(c.lagnaDeg / 10))
/** houses 8-12 mirror houses 6-2 */
export const limbOf = (decanate: number, house: number) => LIMBS[decanate][house <= 7 ? house - 1 : 13 - house]
/** the half already risen is the left of the body, the half yet to rise the right (U-127) */
export const sideOf = (lagnaLon: number, lon: number): Side => (norm360(lagnaLon - lon) < 180 ? 'left' : 'right')

export interface LimbRow { house: number; limb: string; side: Side | 'both' }
export const limbRows = (c: ChartData): LimbRow[] => Array.from({ length: 12 }, (_, i) => ({
  house: i + 1, limb: limbOf(risingDecanate(c), i + 1),
  side: i === 0 || i === 6 ? 'both' : i < 6 ? 'right' : 'left',
}))

export interface Mark { id: GrahaId; nature: Nature; limb: string; side: Side; mark: string }
export const bodyMarks = (c: ChartData): Mark[] => GRAHA_ORDER.map((id) => {
  const p = c.placements[id], nature = natureOf(c, id)
  return { id, nature, limb: limbOf(risingDecanate(c), p.house), side: sideOf(c.lagnaLon, p.lon), mark: nature === 'malefic' ? 'ulcer or scar' : 'mark such as a mole' }
})

/** v8: the limb comes from the rising sign or the rising Navamsa (limbs of ch.4 v4-5) */
export function coilLimbs(c: ChartData): { sign: string; navamsa: string } {
  const nav = vargaPos(c.lagnaLon - (c.frame === 'tropical' ? c.ayanamsa : 0), 9).sign
  return { sign: SIGN_INFO[c.lagnaIdx].limb, navamsa: SIGN_INFO[nav].limb }
}