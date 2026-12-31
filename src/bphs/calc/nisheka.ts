/** BPHS 4.25-30: Nisheka (conception) lagna. The book's arithmetic only; it cannot tell the real date of conception. */
import { norm360 } from '../../lib/math'

export interface NishekaInput { saturnLon: number; gulikaLon: number; ascCusp: number; ninthCusp: number; lagnaLordLon: number; moonDegInSign: number }
export interface Nisheka { a: number; b: number; c: number; invisible: boolean; days: number }

/** One degree = one day (30 degrees = one month). No conversion to solar days (U-086). */
export function nisheka(i: NishekaInput): Nisheka {
  const gap = norm360(i.gulikaLon - i.saturnLon)
  const a = Math.min(gap, 360 - gap)                              // U-088
  const b = norm360(i.ninthCusp - i.ascCusp)
  const invisible = norm360(i.lagnaLordLon - i.ascCusp) < 180     // U-089
  const c = invisible ? i.moonDegInSign : 0
  return { a, b, c, invisible, days: a + b + c }
}
