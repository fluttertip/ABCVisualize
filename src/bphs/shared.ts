/** Shared ideas, defined once. */
import { GrahaId } from '../lib/constants'
import { ChartData, aspectTargets } from '../lib/chart'
export const SEVEN: GrahaId[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
export type Nature = 'benefic' | 'malefic'
// U-001: owner's choice. The Moon is benefic whether waxing or waning.
export const natureOf = (id: GrahaId): Nature => (['moon', 'mercury', 'jupiter', 'venus'].includes(id) ? 'benefic' : 'malefic')

/** U-009: "related to" = conjunct or aspected, by the seven planets only (U-024: Rahu/Ketu not counted). */
export const aspects = (chart: ChartData, by: GrahaId, to: GrahaId) =>
  by !== to && aspectTargets(by, chart.placements[by].house).some((a) => a.toHouse === chart.placements[to].house)
/** U-010: "strong" = Shadbala at or above the required minimum the app already uses. */
export const isStrong = (ratio: number) => ratio >= 1