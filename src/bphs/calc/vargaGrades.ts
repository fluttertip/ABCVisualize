/** Calculations for BPHS ch.6. */
import { GRAHAS, GrahaId, RASHIS } from '../../lib/constants'
import type { ChartData } from '../../lib/chart'
import { vargaPos } from '../../lib/vargas'
import { pada } from '../../lib/classical'
import { norm360 } from '../../lib/math'
import { isStrong } from '../shared'
import * as V from '../rules/ch6'
import { MOOLATRIKONA } from '../rules/ch3'

export interface PartName { name: string; malefic?: boolean }

/** The deity or name of the part a sidereal longitude falls in. D1 and D2 have none. */
export function partName(lon: number, n: number): PartName | null {
  const s = Math.floor(norm360(lon) / 30), odd = s % 2 === 0, q = s % 3
  const k = vargaPos(lon, n).part - 1
  const mirrored = (list: string[], i = k) => ({ name: list[odd ? i : list.length - 1 - i] })
  switch (n) {
    case 3: return { name: V.D3_DEITIES[k] }
    case 4: return { name: V.D4_DEITIES[k] }
    case 7: return mirrored(V.D7_NAMES)
    case 9: return { name: V.D9_NAMES[q][k % 3] }
    case 10: return mirrored(V.D10_DEITIES)
    case 12: return { name: V.D12_DEITIES[k % 4] }
    case 16: return mirrored(V.D16_DEITIES, k % 4)
    case 20: return { name: (odd ? V.D20_ODD : V.D20_EVEN)[k] }
    case 24: return mirrored(V.D24_DEITIES, k % 12)
    case 27: return mirrored(V.D27_DEITIES)
    case 30: return mirrored(V.D30_DEITIES)
    case 40: return { name: V.D40_DEITIES[k % 12] }
    case 45: return { name: V.D45_DEITIES[q][k % 3] }
    case 60: {
      const i = odd ? k : 59 - k
      return { name: V.D60_NAMES[i], malefic: V.D60_MALEFIC_NOTE.includes(i + 1) }
    }
    default: return null
  }
}

/** v42-53: signs ruled by the lords of the angles from the Arudha (Pada) ascendant give their lords' ids. */
export function arudhaLords(c: ChartData): GrahaId[] {
  const al = pada(c, 1)
  const lords = [0, 3, 6, 9].map((o) => RASHIS[(c.lagnaIdx + al - 1 + o) % 12].lord)
  return [...new Set(lords)]
}

/** Is division sign `sign` a good Varga for this planet? Exaltation, moolatrikona or own sign, or an Arudha-angle lord's sign. */
export function goodSign(id: GrahaId, sign: number, lords: GrahaId[]): { strict: boolean; good: boolean } {
  const g = GRAHAS[id]
  const strict = sign === g.exalted || sign === MOOLATRIKONA[id]?.[0] || g.own.includes(sign)
  return { strict, good: strict || lords.includes(RASHIS[sign].lord) }
}

export interface GroupGrade { count: number; strict: number; grade: string | null }
export interface GradeRow { id: GrahaId; void: string[]; groups: Record<string, GroupGrade> }

/**
 * v42-53 for the seven planets. `ratios` = Shadbala ratios.
 * A combust or weak planet gets no grade. Planetary war and the bad avasthas are not checked (U-097).
 */
export function vargaGrades(c: ChartData, ids: GrahaId[], ratios: Partial<Record<GrahaId, number>>): GradeRow[] {
  const off = c.frame === 'tropical' ? c.ayanamsa : 0, lords = arudhaLords(c)
  return ids.map((id) => {
    const p = c.placements[id], lon = p.lon - off
    const voided = [...(p.combust ? ['combust'] : []), ...(ratios[id] !== undefined && !isStrong(ratios[id]!) ? ['weak by Shadbala'] : [])]
    const groups = Object.fromEntries(V.VARGA_GROUPS.map((g) => {
      const hits = g.divisions.map((n) => goodSign(id, vargaPos(lon, n).sign, lords))
      const count = hits.filter((h) => h.good).length, strict = hits.filter((h) => h.strict).length
      return [g.key, { count, strict, grade: !voided.length && count >= 2 ? g.grades[count - 2] : null }]
    }))
    return { id, void: voided, groups }
  })
}