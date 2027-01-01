// src/bphs/yogaConditions.ts
/** Conditions used by the BPHS ch.43 yogas. Houses are whole-sign houses from the ascendant. */
import { GRAHAS, GRAHA_ORDER, GrahaId, RASHIS } from '../lib/constants'
import type { ChartData } from '../lib/chart'
import { SEVEN, Nature, aspects, isStrong, natureOf } from './shared'

/** a planet, or the lord of a house number */
export type Who = GrahaId | number
export type Cond =
  | { type: 'all' | 'any'; of: Cond[] }
  | { type: 'not'; of: Cond }
  | { type: 'risingSign'; sign: number }
  | { type: 'risingDual' }
  | { type: 'in'; who: Who[]; houses: number[] }                  // each of them
  | { type: 'every'; nature: Nature; houses: number[]; except?: Who }
  | { type: 'some'; nature: Nature; houses: number[]; noBenefic?: boolean }  // at least one; noBenefic: none of those has benefic company or aspect
  | { type: 'houseLordIs'; house: number; nature: Nature }
  | { type: 'influenced'; who: Who; by: Nature | GrahaId; mode?: 'with' }
  | { type: 'exalted' | 'strong' | 'combust' | 'dignified'; who: Who }
  | { type: 'exaltedCount'; min: number }
  | { type: 'withExalted'; who: Who }
  | { type: 'dignifiedIn'; house: number; min: number }
  | { type: 'fromPlanet'; who: Who; nature: Nature; houses: number[]; min: number }
  | { type: 'strongerIn'; a: Who; b: Who; houses: number[] }
  | { type: 'sunSees'; who: Who; as: 'friend' | 'neutral' | 'enemy' }  // U-021: natural relationship

export interface Yoga { id: string; verses: string; result: string; formed: string; when: Cond }

export function yogaMatcher(c: ChartData, ratios: Partial<Record<GrahaId, number>>) {
  const P = c.placements
  const id = (w: Who): GrahaId => (typeof w === 'number' ? RASHIS[(c.lagnaIdx + w - 1) % 12].lord : w)
  // U-024/U-114: Rahu and Ketu count by company. Only the seven planets aspect (U-137).
  const NINE = GRAHA_ORDER.filter((g) => P[g])
  const withIt = (g: GrahaId) => NINE.filter((x) => x !== g && P[x].house === P[g].house)
  const around = (g: GrahaId) => NINE.filter((x) => x !== g && (P[x].house === P[g].house || (SEVEN.includes(x) && aspects(c, x, g))))
  const exalted = (g: GrahaId) => P[g].dignity.label === 'Exalted'
  const dignified = (g: GrahaId) => ['Exalted', 'Moolatrikona', 'Own sign', 'Friendly sign'].includes(P[g].dignity.label)
  const ratio = (g: GrahaId) => ratios[g] ?? 0
  const ofNature = (n: Nature) => NINE.filter((g) => natureOf(c, g) === n)
  // "all malefics in ..." stays on the seven: the nodes are always opposite, so v56, 65, 66 could never form (U-138)
  const sevenOfNature = (n: Nature) => SEVEN.filter((g) => natureOf(c, g) === n)

  function holds(k: Cond): boolean {
    switch (k.type) {
      case 'all': return k.of.every(holds)
      case 'any': return k.of.some(holds)
      case 'not': return !holds(k.of)
      case 'risingSign': return c.lagnaIdx === k.sign
      case 'risingDual': return RASHIS[c.lagnaIdx].style === 'Dual'
      case 'in': return k.who.every((w) => k.houses.includes(P[id(w)].house))
      case 'every': return sevenOfNature(k.nature).every((g) => (k.except !== undefined && g === id(k.except)) || k.houses.includes(P[g].house))
      case 'some': {
        const there = ofNature(k.nature).filter((g) => k.houses.includes(P[g].house))
        return there.length > 0 && (!k.noBenefic || there.every((g) => !around(g).some((x) => natureOf(c, x) === 'benefic')))
      }
      case 'houseLordIs': return natureOf(c, id(k.house)) === k.nature
      case 'influenced': {
        const g = id(k.who), near = k.mode === 'with' ? withIt(g) : around(g)
        // a named planet counts as satisfied when it is the planet itself (U-051)
        return k.by === 'benefic' || k.by === 'malefic' ? near.some((x) => natureOf(c, x) === k.by) : g === k.by || near.includes(k.by)
      }
      case 'exalted': return exalted(id(k.who))
      case 'dignified': return dignified(id(k.who))
      case 'strong': return isStrong(ratio(id(k.who)))
      case 'combust': return P[id(k.who)].combust
      case 'exaltedCount': return SEVEN.filter(exalted).length >= k.min
      case 'withExalted': return withIt(id(k.who)).some(exalted)
      case 'dignifiedIn': return SEVEN.filter((g) => P[g].house === k.house && dignified(g)).length >= k.min
      case 'fromPlanet': {
        const g = id(k.who)
        return ofNature(k.nature).filter((x) => x !== g && k.houses.includes(((P[x].house - P[g].house + 12) % 12) + 1)).length >= k.min
      }
      case 'strongerIn': {
        const a = id(k.a), b = id(k.b)
        return k.houses.includes(P[ratio(b) > ratio(a) ? b : a].house)
      }
      case 'sunSees': {
        const g = id(k.who)
        if (g === 'sun') return false
        const rel = GRAHAS.sun.friends.includes(g) ? 'friend' : GRAHAS.sun.enemies.includes(g) ? 'enemy' : 'neutral'
        return rel === k.as
      }
    }
  }
  return (yogas: Yoga[]) => yogas.filter((y) => holds(y.when))
}