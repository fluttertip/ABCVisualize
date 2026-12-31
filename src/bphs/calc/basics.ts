/** Calculations for BPHS ch.3. */
import type { GrahaId } from '../../lib/constants'
import { degreeDignity } from '../../lib/chart'
import { norm360 } from '../../lib/math'
import { GOOD_SHARE } from '../rules/ch3'

// v11 lives in ../shared (it is now the app-wide definition, U-055).
export { ch3Nature } from '../shared'
export type { Ch3Nature } from '../shared'

/** v49-54: dignity by sign AND degree, whatever the setting says. For D1 positions. */
export const degreeStatus = (id: GrahaId, rashiIdx: number, deg: number): string => degreeDignity(id, rashiIdx, deg).label

/** v59-60 */
export const goodShare = (status: string) => GOOD_SHARE[status] ?? 0

/** v66-69: which eighth (0-7) of the day or night belongs to a weekday planet. Weekday and planet: 0 = Sun ... 6 = Saturn. */
export function kalavelaPart(weekday: number, isDay: boolean, planet: number): number {
  const first = isDay ? weekday : (weekday + 4) % 7
  return (planet - first + 7) % 7
}

/** v71-74. `vighatis` = time since sunrise in units of 24 seconds. */
export function pranapada(sunLon: number, vighatis: number): number {
  const quality = Math.floor(norm360(sunLon) / 30) % 3        // movable, fixed, dual
  return norm360(sunLon + vighatis * 2 + [0, 240, 120][quality])
}