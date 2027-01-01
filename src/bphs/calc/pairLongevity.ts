// src/bphs/calc/pairLongevity.ts
/** BPHS ch.43 v33-50: long, medium or short life from three pairs. The book's method only, not a prediction. */
import { GRAHAS, GRAHA_ORDER, GrahaId, RASHIS } from '../../lib/constants'
import type { ChartData } from '../../lib/chart'
import { norm360 } from '../../lib/math'
import { SEVEN, aspects, natureOf } from '../shared'
import { CHOICES, PAIR_YEARS, PairClass } from '../rules/ch43'

interface Point { name: string; planet?: GrahaId; lon: number }
export interface Pair { label: string; a: Point; b: Point; result: PairClass }
export interface PairResult {
  pairs: Pair[]; chosen: PairClass; agreeing: number; why: string
  years: number; contributors: string[]; average: number; net: number; other: number
  shifts: string[]; finalClass: string
}

/** v33-40 */
function classOf(a: number, b: number): PairClass {
  const x = RASHIS[Math.floor(norm360(a) / 30)].style, y = RASHIS[Math.floor(norm360(b) / 30)].style
  const has = (s: typeof x, t: typeof x) => (x === s && y === t) || (x === t && y === s)
  if (has('Movable', 'Movable') || has('Fixed', 'Dual')) return 'long'
  if (has('Movable', 'Fixed') || has('Dual', 'Dual')) return 'medium'
  return 'short'
}

/** planets joined with or aspecting `g` */
const influences = (c: ChartData, g: GrahaId) => GRAHA_ORDER.filter((x) => x !== g && !!c.placements[x] &&
  (c.placements[x].house === c.placements[g].house || (SEVEN.includes(x) && aspects(c, x, g))))   // U-024, U-137

export function pairLongevity(c: ChartData, horaLon: number): PairResult {
  const planet = (id: GrahaId): Point => ({ name: GRAHAS[id].name, planet: id, lon: c.placements[id].lon })
  const lordOf = (h: number) => RASHIS[(c.lagnaIdx + h - 1) % 12].lord
  const pair = (label: string, a: Point, b: Point): Pair => ({ label, a, b, result: classOf(a.lon, b.lon) })
  const pairs = [
    pair('Ascendant lord and 8th lord', planet(lordOf(1)), planet(lordOf(8))),
    pair('Saturn and Moon', planet('saturn'), planet('moon')),
    pair('Ascendant and Hora Lagna', { name: 'Ascendant', lon: c.lagnaLon }, { name: 'Hora Lagna', lon: horaLon }),
  ]

  const common = pairs.find((p) => pairs.filter((q) => q.result === p.result).length > 1)?.result
  const moonHouse = c.placements.moon.house, moonRules = moonHouse === 1 || moonHouse === 7
  const chosen = common ?? pairs[moonRules ? 1 : 2].result
  const used = common ? pairs.filter((p) => p.result === common) : [pairs[moonRules ? 1 : 2]]
  const why = common ? `${used.length} of the 3 pairs agree`
    : moonRules ? 'all three differ; the Moon is in the 1st or 7th, so Saturn and Moon decide' : 'all three differ, so the ascendant pair decides'
  const years = PAIR_YEARS[chosen][used.length - 1]   // v41-44

  // v45-46. A point that is in two pairs is counted once (U-048).
  const points = [...new Map(used.flatMap((p) => [p.a, p.b]).map((p) => [p.name, p])).values()]
  const average = points.reduce((sum, p) => sum + (norm360(p.lon) % 30), 0) / points.length
  const fromStart = (years * (30 - average)) / 30, byDegrees = (years * average) / 30
  const [net, other] = CHOICES.pairFullAtStart ? [fromStart, byDegrees] : [byDegrees, fromStart]

  // v47-50
  const shifts: string[] = []
  let step = 0
  if (points.some((p) => p.planet === 'saturn')) {
    const s = c.placements.saturn, near = influences(c, 'saturn')
    const exempt = GRAHAS.saturn.own.includes(s.rashiIdx) || s.dignity.label === 'Exalted' || (near.length > 0 && near.every((g) => natureOf(c, g) === 'malefic'))
    if (!exempt) { step -= 1; shifts.push('Saturn is a contributor: one class lower (v47; the verse says some hold the opposite, a class higher).') }
  }
  const jup = c.placements.jupiter.house, near = influences(c, 'jupiter')
  if ((jup === 1 || jup === 7) && near.length > 0 && near.every((g) => natureOf(c, g) === 'benefic')) {
    step += 1; shifts.push('Jupiter in the 1st or 7th with only benefic company or aspect: one class higher (v48).')
  }
  const ladder = ['very short', 'short', 'medium', 'long', 'extremely long']
  const finalClass = ladder[ladder.indexOf(chosen) + step]

  return { pairs, chosen, agreeing: used.length, why, years, contributors: points.map((p) => p.name), average, net, other, shifts, finalClass }
}