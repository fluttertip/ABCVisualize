/** BPHS ch.43 data and choices. Choices are logged in docs/UNCLEAR.md; change them here. */
import type { GrahaId } from '../../lib/constants'

export const CHOICES = {
  houses: 'equal' as 'equal' | 'sripati' | 'sign',   // U-040: houses for the visible half and the ascendant
  combine: 'highest' as 'highest' | 'all',           // U-042: several reductions on one planet
  pairFullAtStart: true as boolean,                  // U-013: v45-46 direction
  amsaIncrease: true as boolean,                     // U-045: v21-22 increases "some scholars suggest"
}
// v41-44: years when 1, 2 or 3 pairs agree
export type PairClass = 'short' | 'medium' | 'long'
export const PAIR_YEARS: Record<PairClass, [number, number, number]> = { long: [96, 108, 120], medium: [64, 72, 80], short: [40, 36, 32] }
// v4-8: full years at deep exaltation (half at deep fall)
export const PINDA_YEARS: Partial<Record<GrahaId, number>> = { sun: 19, moon: 25, mars: 15, mercury: 12, jupiter: 15, venus: 21, saturn: 20 }
// v16-17
export const NISARGA_YEARS: Partial<Record<GrahaId, number>> = { moon: 1, mars: 2, mercury: 9, venus: 20, jupiter: 18, sun: 20, saturn: 50 }
/** Deep exaltation points in degrees from 0 Aries (translator's note, U-038). */
export const DEEP_EXALT: Partial<Record<GrahaId, number>> = { sun: 10, moon: 33, mars: 298, mercury: 165, jupiter: 95, venus: 357, saturn: 200 }
/** v10-11: share lost by a malefic in houses 7-12; a benefic loses half as much. */
export const VISIBLE_CUT: Record<number, number> = { 12: 1, 11: 1 / 2, 10: 1 / 3, 9: 1 / 4, 8: 1 / 5, 7: 1 / 6 }
/** Translator's note: 360-day years to solar years. */
export const SOLAR = 0.9856034