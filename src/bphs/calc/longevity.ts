/** Arithmetic for BPHS ch.43. It gives what the book's method gives; it is not a prediction. */
import { GRAHAS, GrahaId, RASHIS } from '../../lib/constants'
import { ChartData, aspectTargets } from '../../lib/chart'
import { bhavaSet, chalitHouse } from '../../lib/chalit'
import { vargaPos } from '../../lib/vargas'
import { norm360 } from '../../lib/math'
import { SEVEN, natureOf } from '../shared'
import { CHOICES, DEEP_EXALT, NISARGA_YEARS, PINDA_YEARS, SOLAR, VISIBLE_CUT } from '../rules/ch43'

export type Method = 'pinda' | 'nisarga' | 'amsa'
export type Ratios = Partial<Record<GrahaId, number>>
export interface Line { id: GrahaId; house: number; basic: number; net: number; cut: number; times: number; reasons: string[] }
export interface Span { method: Method; lines: Line[]; lagna: { years: number; basis: string }; total: number; solar: number }

export function houseFinder(c: ChartData): (id: GrahaId) => number {
  if (CHOICES.houses === 'sign') return (id) => c.placements[id].house
  const set = bhavaSet(c, CHOICES.houses)
  return (id) => chalitHouse(c.placements[id].lon, set)
}

/** v9-13 */
function reductions(c: ChartData, id: GrahaId, ratios: Ratios, house: (g: GrahaId) => number) {
  const p = c.placements[id], h = house(id), out: { cut: number; why: string }[] = []
  if (p.combust && id !== 'venus' && id !== 'saturn') out.push({ cut: 1 / 2, why: 'combust, half (v9)' })
  if (!p.retro && GRAHAS[id].enemies.includes(RASHIS[p.rashiIdx].lord)) out.push({ cut: 1 / 3, why: 'enemy sign, one third (v9)' })
  // only the strongest planet in a house bears this one
  const strongest = SEVEN.filter((g) => house(g) === h).every((g) => (ratios[id] ?? 0) >= (ratios[g] ?? 0))
  if (VISIBLE_CUT[h] && strongest) out.push({ cut: VISIBLE_CUT[h] * (natureOf(c, id) === 'benefic' ? 0.5 : 1), why: `in house ${h} of the visible half (v10-11)` })
  if (h === 1 && natureOf(c, id) === 'malefic') {
    const seen = SEVEN.some((g) => natureOf(c, g) === 'benefic' && aspectTargets(g, c.placements[g].house).some((a) => a.toHouse === 1))
    out.push({ cut: (norm360(c.lagnaLon) / 360) * (seen ? 0.5 : 1), why: `malefic in the ascendant${seen ? ', halved by a benefic aspect' : ''} (v12-13)` })
  }
  return out
}

/** v18-19: one year per navamsa counted from Aries, twelves removed. */
const amsaYears = (lon: number) => ((norm360(lon) * 108) / 360) % 12

/** v21-22: threefold for exaltation or own sign, else double for own navamsa or decanate. */
function increase(c: ChartData, id: GrahaId): { times: number; why?: string } {
  const p = c.placements[id], g = GRAHAS[id]
  if (!CHOICES.amsaIncrease) return { times: 1 }
  // exaltation follows the dignity setting (U-063); own sign stays by sign
  if (p.dignity.label === 'Exalted' || g.own.includes(p.rashiIdx)) return { times: 3, why: 'trebled: exalted or own sign (v21)' }
  if (g.own.includes(vargaPos(p.lon, 9).sign) || g.own.includes(vargaPos(p.lon, 3).sign)) return { times: 2, why: 'doubled: own navamsa or decanate (v21)' }
  return { times: 1 }
}

/** v14-15: years given by the ascendant. */
export function lagnaYears(c: ChartData, ratios: Ratios) {
  const lon = norm360(c.lagnaLon), part = 360 / 108
  const nav = vargaPos(lon, 9).sign
  if ((ratios[RASHIS[nav].lord] ?? 0) > (ratios[RASHIS[c.lagnaIdx].lord] ?? 0))
    return { years: nav + (lon % part) / part, basis: 'counted by navamsa: its lord is the stronger' }
  return { years: c.lagnaIdx + (lon % 30) / 30, basis: 'counted by sign: the ascendant lord is not weaker' }
}

export function span(c: ChartData, ratios: Ratios, method: Method): Span {
  const house = houseFinder(c)
  const lines = SEVEN.map((id): Line => {
    const p = c.placements[id]
    let basic: number, up: { times: number; why?: string } = { times: 1 }
    if (method === 'amsa') {
      basic = amsaYears(p.lon)
      up = increase(c, id)
    } else {
      let d = norm360(p.lon - (DEEP_EXALT[id] ?? 0))
      if (d < 180) d = 360 - d
      basic = (((method === 'pinda' ? PINDA_YEARS : NISARGA_YEARS)[id] ?? 0) * d) / 360
    }
    const r = reductions(c, id, ratios, house)   // v20: the same reductions for Amsayu
    const cuts = r.map((x) => x.cut)
    const cut = !cuts.length ? 0 : CHOICES.combine === 'highest' ? Math.max(...cuts) : Math.min(1, cuts.reduce((a, b) => a + b, 0))
    const reasons = [...(up.why ? [up.why] : []), ...r.map((x) => x.why)]
    return { id, house: house(id), basic, net: basic * up.times * (1 - cut), cut, times: up.times, reasons }
  })
  const lagna = method === 'amsa' ? { years: amsaYears(c.lagnaLon), basis: 'navamsas from Aries (v18-19)' } : lagnaYears(c, ratios)
  const total = lines.reduce((a, l) => a + l.net, lagna.years)
  return { method, lines, lagna, total, solar: total * SOLAR }
}