/**
 * BPHS ch.8: aspects between signs, and between planets through their signs. Degrees play no part.
 * This is a separate system from the planetary aspects in lib/chart.ts (aspectTargets), which is unchanged.
 */
import { GRAHA_ORDER, GrahaId } from '../../lib/constants'
import type { ChartData } from '../../lib/chart'

/** v1-3. Signs 0-11. Movable and fixed signs see each other except the neighbour; dual signs see the other duals. */
export function signAspects(sign: number): number[] {
  const offsets = sign % 3 === 0 ? [4, 7, 10] : sign % 3 === 1 ? [2, 5, 8] : [3, 6, 9]
  return offsets.map((o) => (sign + o) % 12)
}

/** v4-5: the planets a planet aspects through its sign. Rahu and Ketu are included, as in the book's example. */
export function planetRasiAspects(c: ChartData, id: GrahaId): GrahaId[] {
  const seen = signAspects(c.placements[id].rashiIdx)
  return GRAHA_ORDER.filter((g) => seen.includes(c.placements[g].rashiIdx))
}