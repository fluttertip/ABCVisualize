/** BPHS ch.11 v14-16 applied to a chart. Reusable by ch.12-23. */
import type { GrahaId } from '../../lib/constants'
import type { ChartData } from '../../lib/chart'
import { houseContext, HouseRule } from '../houseConditions'
import { judgeRules } from '../rules/ch11'

export type Standing = 'prospers' | 'suffers' | 'both' | 'neither'
export interface HouseJudgement { house: number; lord: GrahaId; good: HouseRule[]; bad: HouseRule[]; standing: Standing }

export function judgeHouse(c: ChartData, house: number, ratios: Partial<Record<GrahaId, number>> = {}): HouseJudgement {
  const ctx = houseContext(c, ratios), rules = judgeRules(house)
  const good = ctx.match(rules.good), bad = ctx.match(rules.bad)
  const standing: Standing = good.length ? (bad.length ? 'both' : 'prospers') : bad.length ? 'suffers' : 'neither'
  return { house, lord: ctx.lordOf(house), good, bad, standing }
}
export const judgeAll = (c: ChartData) => Array.from({ length: 12 }, (_, i) => judgeHouse(c, i + 1))