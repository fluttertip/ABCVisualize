/** Calculations for BPHS ch.7. */
import { GrahaId, RASHIS } from '../../lib/constants'
import type { ChartData } from '../../lib/chart'
import { relations } from '../../lib/classical'
import { vargaPos } from '../../lib/vargas'
import { norm360 } from '../../lib/math'
import { SEVEN, natureOf } from '../shared'
import { SETTINGS } from '../settings'
import { partName } from './vargaGrades'
import * as V from '../rules/ch7'

const sidereal = (c: ChartData, id: GrahaId) => c.placements[id].lon - (c.frame === 'tropical' ? c.ayanamsa : 0)

/** v26-27 */
export const effectBand = (points: number) =>
  points < 5 ? 'not capable of good results' : points < 10 ? 'some good' : points <= 15 ? 'mediocre' : 'wholly favourable'
/** v30-32 */
export const dasaGrade = (points: number) => V.DASA_GRADES.find(([lo]) => points >= lo)![1]

export interface VimsopakaRow { id: GrahaId; scores: Record<string, number> }
/** v17-27: full points x viswa / 20, added over the divisions of each scheme. Relations are those of the birth chart. */
export function vimsopaka(c: ChartData): VimsopakaRow[] {
  const rel = relations(c)
  const sets = V.weightSets(SETTINGS.saptaOrder === 'translator' ? V.SAPTA_TRANSLATOR : V.SAPTA_SIGN_ORDER)
  return SEVEN.map((id) => {
    const viswa = (n: number) => {
      const lord = RASHIS[vargaPos(sidereal(c, id), n).sign].lord
      return lord === id ? V.OWN_VISWA : V.VISWA[rel[id][lord].result]
    }
    const scores = Object.fromEntries(sets.map((s) => [s.key, Object.entries(s.weights).reduce((sum, [n, w]) => sum + (w * viswa(Number(n))) / 20, 0)]))
    return { id, scores }
  })
}

/** v28-29: 0 when joined with the Sun, 1 when opposite it, in proportion between. */
export function sunDistanceShare(planetLon: number, sunLon: number): number {
  const d = norm360(planetLon - sunLon)
  return (d > 180 ? 360 - d : d) / 180
}

const PHASE = ['full', 'medium', 'nil']
/** Thirds of a part of `size` degrees (v13-16, U-104). */
export const phaseIn = (deg: number, size: number) => PHASE[Math.min(2, Math.floor(((deg % size) / size) * 3))]

export interface HoraRow { id: GrahaId; hora: 'Sun' | 'Moon'; pronounced: boolean; powerfulHora: boolean; horaPhase: string; decanatePhase: string }
export function horaEffects(c: ChartData): HoraRow[] {
  return SEVEN.map((id) => {
    const lon = norm360(sidereal(c, id)), deg = lon % 30, odd = Math.floor(lon / 30) % 2 === 0
    const sunHora = vargaPos(lon, 2).sign === 4
    return {
      id, hora: sunHora ? 'Sun' : 'Moon', pronounced: (sunHora ? V.SUN_HORA_PLANETS : V.MOON_HORA_PLANETS).includes(id),
      powerfulHora: odd === sunHora, horaPhase: phaseIn(deg, 15), decanatePhase: phaseIn(deg, 10),
    }
  })
}

/** v6-8: each house through its lord. Both lines can apply to one house; then both are shown. */
export interface BhavaNote { house: number; lord: GrahaId; diminished: boolean; flourishes: boolean }
export function bhavaNotes(c: ChartData): BhavaNote[] {
  return Array.from({ length: 12 }, (_, i) => {
    const lord = RASHIS[(c.lagnaIdx + i) % 12].lord, lon = sidereal(c, lord)
    return {
      house: i + 1, lord,
      diminished: !!partName(lon, 60)?.malefic,                                  // malefic list: translator (U-096)
      flourishes: natureOf(c, RASHIS[vargaPos(lon, 16).sign].lord) === 'benefic',   // U-102
    }
  })
}