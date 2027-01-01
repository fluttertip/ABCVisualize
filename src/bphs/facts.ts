// src/bphs/facts.ts
import type { ChartData } from '../lib/chart'
import { RASHIS } from '../lib/constants'
import { SEVEN, natureOf, Nature, aspects, isStrong } from './shared'
import { GrahaId, GRAHA_ORDER } from '../lib/constants'
export interface PlanetFact { house: number; sign: number; style: string; nature: Nature }
export interface LordFact { house: number; nature: Nature; exalted: boolean; strong: boolean; withIds: GrahaId[]; aspectedBy: GrahaId[] }
export interface Facts { planets: PlanetFact[]; natures: Partial<Record<GrahaId, Nature>>; lords?: Record<number, LordFact> }
export const factsOf = (c: ChartData): Facts => ({
  planets: SEVEN.map((id) => { const p = c.placements[id]; return { house: p.house, sign: p.rashiIdx, style: RASHIS[p.rashiIdx].style, nature: natureOf(c, id) } }),
  natures: Object.fromEntries(GRAHA_ORDER.map((id) => [id, natureOf(c, id)])),   // U-024: includes Rahu and Ketu
})

/** Facts about the 12 house lords. `ratios` = Shadbala ratio per planet (without it nothing counts as strong). */
export function lordFactsOf(c: ChartData, ratios: Partial<Record<GrahaId, number>> = {}): Facts {
  const lords: Record<number, LordFact> = {}
  for (let h = 1; h <= 12; h++) {
    const id = RASHIS[(c.lagnaIdx + h - 1) % 12].lord, p = c.placements[id]
    lords[h] = {
      house: p.house, nature: natureOf(c, id), exalted: p.dignity.label === 'Exalted', strong: isStrong(ratios[id] ?? 0),
      withIds: GRAHA_ORDER.filter((g) => g !== id && c.placements[g]?.house === p.house),
      aspectedBy: SEVEN.filter((g) => aspects(c, g, id)),
    }
  }
  return { ...factsOf(c), lords }
}