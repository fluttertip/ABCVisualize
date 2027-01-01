// src/bphs/shared.ts
/** Shared ideas, defined once. */
import { GRAHAS, GrahaId } from '../lib/constants'
import { ChartData, aspectTargets } from '../lib/chart'
import { norm360 } from '../lib/math'
import { SETTINGS } from './settings'
export const SEVEN: GrahaId[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
export type Nature = 'benefic' | 'malefic'
export interface Ch3Nature { nature: Nature; why: string; note?: string }

/** Ch.3 v11 as the verse reads. `note` records where the translator's note differs (U-056). */
export function ch3Nature(c: ChartData, id: GrahaId): Ch3Nature {
  const P = c.placements
  const waning = () => norm360(P.moon.lon - P.sun.lon) > 180
  const sharesSign = (a: GrahaId, b: GrahaId) => !!P[a] && !!P[b] && P[a].rashiIdx === P[b].rashiIdx
  if (['sun', 'mars', 'saturn', 'rahu', 'ketu'].includes(id)) return { nature: 'malefic', why: 'named as a malefic' }
  if (id === 'moon') {
    if (!waning()) return { nature: 'benefic', why: 'waxing Moon' }
    const helped = (['mercury', 'jupiter', 'venus'] as GrahaId[]).some((g) => sharesSign(g, 'moon'))
    return { nature: 'malefic', why: 'waning Moon', note: helped ? "The translator's note would make it benefic, as it is with a benefic." : undefined }
  }
  if (id === 'mercury') {
    const bad = (['sun', 'mars', 'saturn', 'rahu', 'ketu'] as GrahaId[]).filter((g) => sharesSign(g, 'mercury'))
    if (sharesSign('moon', 'mercury') && waning()) bad.push('moon')
    if (!bad.length) return { nature: 'benefic', why: 'not joined with a malefic' }
    return {
      nature: 'malefic', why: `joined with ${bad.map((g) => GRAHAS[g].name).join(', ')}`,
      note: bad.length === 1 && bad[0] === 'moon' ? "The translator's note makes both benefic when only the waning Moon joins." : undefined,
    }
  }
  return { nature: 'benefic', why: 'named as a benefic' }
}

/** The older fixed list (U-001), used when SETTINGS.nature is 'fixed'. */
export const fixedNature = (id: GrahaId): Nature => (['moon', 'mercury', 'jupiter', 'venus'].includes(id) ? 'benefic' : 'malefic')
/** The one benefic/malefic definition for the whole app (U-055). */
export const natureOf = (c: ChartData, id: GrahaId): Nature => (SETTINGS.nature === 'verse' ? ch3Nature(c, id).nature : fixedNature(id))

/**
 * U-009: "related to" = conjunct or aspected.
 * U-024/U-114 (owner): Rahu and Ketu are malefics everywhere, so their company counts.
 * Their aspects are not counted (U-137): this function is for the seven planets' aspects.
 */
export const aspects = (chart: ChartData, by: GrahaId, to: GrahaId) =>
  by !== to && aspectTargets(by, chart.placements[by].house).some((a) => a.toHouse === chart.placements[to].house)
/** U-010: "strong" = Shadbala at or above the required minimum the app already uses. */
export const isStrong = (ratio: number) => ratio >= 1