/** BPHS 24.145-148: a planet's lordship results are read together. Grouping only: no grading (U-035), no cancelling (U-034). */
import { RASHIS, GrahaId } from '../lib/constants'
import type { Rule } from './types'

export interface LordGroup { planet: GrahaId; houses: number[]; placed: number; ratio?: number; lines: Rule[]; silent: number[] }

export function lordReport(lagnaIdx: number, placedOf: (id: GrahaId) => number, matched: Rule[], ratios: Partial<Record<GrahaId, number>> = {}): LordGroup[] {
  const groups: LordGroup[] = []
  for (let h = 1; h <= 12; h++) {
    const planet = RASHIS[(lagnaIdx + h - 1) % 12].lord
    let g = groups.find((x) => x.planet === planet)
    if (!g) groups.push((g = { planet, houses: [], placed: placedOf(planet), ratio: ratios[planet], lines: [], silent: [] }))
    g.houses.push(h)
    const lines = matched.filter((r) => r.group === `L${h}`)
    if (lines.length) g.lines.push(...lines)
    else g.silent.push(h)
  }
  return groups
}