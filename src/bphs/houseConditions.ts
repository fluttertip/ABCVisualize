/**
 * Conditions for judging houses (BPHS ch.11 onward). Meant to be reused by ch.12-23.
 * Rules stay plain data; this file only tests them. Houses are whole-sign, counted from a base sign
 * (the ascendant, or the Moon for ch.12 v11).
 */
import { GrahaId, GRAHA_ORDER, RASHIS } from '../lib/constants'
import { ChartData, aspectTargets } from '../lib/chart'
import { avasthas } from '../lib/classical'
import { vargaPos } from '../lib/vargas'
import { norm360 } from '../lib/math'
import { SEVEN, Nature, natureOf, isStrong } from './shared'
import { vargaGrades } from './calc/vargaGrades'

/** a planet, or the lord of a house number */
export type Who = GrahaId | number
export type Age = 'Bala' | 'Kumara' | 'Yuva' | 'Vriddha' | 'Mrita'
export type Waking = 'Jagrat' | 'Swapna' | 'Sushupti'
export type HCond =
  | { type: 'all' | 'any'; of: HCond[] }
  | { type: 'not'; of: HCond }
  | { type: 'in'; who: Who; houses: number[] }
  | { type: 'fromWho'; who: Who; from: Who; houses: number[] }   // `who` counted from `from`
  | { type: 'samePlanet'; a: Who; b: Who }
  | { type: 'occupied'; house: number; nature: Nature }
  | { type: 'seen'; house: number; nature: Nature }             // a planet of this nature aspects the house
  | { type: 'onHouse'; who: Who; house: number }                // sits in the house or aspects it
  | { type: 'with'; who: Who; nature?: Nature; planet?: GrahaId; lordOf?: number[] }  // shares its sign
  | { type: 'aspected'; who: Who; nature?: Nature; planet?: GrahaId }
  | { type: 'dignity'; who: Who; is: string[] }
  | { type: 'combust' | 'strong' | 'quadruped'; who: Who }
  | { type: 'age'; who: Who; is: Age[] }
  | { type: 'waking'; who: Who; is: Waking[] }
  | { type: 'risingSign'; signs: number[] }
  | { type: 'modality'; who: Who; style: 'Movable' | 'Fixed' | 'Dual' }
  | { type: 'sameDivision'; a: Who; b: Who; division: number }
  | { type: 'goodVargas'; who: Who; min: number }               // Dasa Varga count (ch.6)

export interface HouseRule { id: string; verses: string; formed: string; effect: string; when: HCond }

/** ch.4: Aries, Taurus, Leo, second half of Sagittarius, first half of Capricorn. */
export const isQuadruped = (lon: number) => {
  const s = Math.floor(norm360(lon) / 30), d = norm360(lon) % 30
  return s === 0 || s === 1 || s === 4 || (s === 8 && d >= 15) || (s === 9 && d < 15)
}

export function houseContext(c: ChartData, ratios: Partial<Record<GrahaId, number>> = {}, from: 'lagna' | 'moon' = 'lagna') {
  const P = c.placements
  const base = from === 'moon' ? P.moon.rashiIdx : c.lagnaIdx
  const sidereal = (g: GrahaId) => P[g].lon - (c.frame === 'tropical' ? c.ayanamsa : 0)
  const lordOf = (house: number): GrahaId => RASHIS[(base + house - 1) % 12].lord
  const idOf = (w: Who): GrahaId => (typeof w === 'number' ? lordOf(w) : w)
  const houseOfPlanet = (g: GrahaId) => ((P[g].rashiIdx - base + 12) % 12) + 1
  /** counted from the Moon, the Moon is the ascendant itself and is not an occupant of it (U-122) */
  const counts = (g: GrahaId, house: number) => !(from === 'moon' && g === 'moon' && house === 1)
  /** all nine planets; Rahu and Ketu are malefics by ch.3 v11 (U-114) */
  const inHouse = (house: number) => GRAHA_ORDER.filter((g) => houseOfPlanet(g) === house && counts(g, house))
  /** aspects by the seven planets only (U-114) */
  const sees = (g: GrahaId, sign: number) => aspectTargets(g, 1).some((a) => (P[g].rashiIdx + a.offset - 1) % 12 === sign)
  const aspectorsOfHouse = (house: number) => SEVEN.filter((g) => counts(g, house) && sees(g, (base + house - 1) % 12))
  const aspectorsOf = (g: GrahaId) => SEVEN.filter((x) => x !== g && sees(x, P[g].rashiIdx))
  const companions = (g: GrahaId) => GRAHA_ORDER.filter((x) => x !== g && P[x].rashiIdx === P[g].rashiIdx)
  let states: ReturnType<typeof avasthas> | undefined
  const stateOf = (g: GrahaId) => (states ??= avasthas(c))[g]
  const isNature = (n: Nature) => (g: GrahaId) => natureOf(c, g) === n

  function holds(k: HCond): boolean {
    switch (k.type) {
      case 'all': return k.of.every(holds)
      case 'any': return k.of.some(holds)
      case 'not': return !holds(k.of)
      case 'in': return k.houses.includes(houseOfPlanet(idOf(k.who)))
      case 'fromWho': return k.houses.includes(((houseOfPlanet(idOf(k.who)) - houseOfPlanet(idOf(k.from)) + 12) % 12) + 1)
      case 'samePlanet': return idOf(k.a) === idOf(k.b)
      case 'occupied': return inHouse(k.house).some(isNature(k.nature))
      case 'seen': return aspectorsOfHouse(k.house).some(isNature(k.nature))
      case 'onHouse': {
        const g = idOf(k.who)
        return houseOfPlanet(g) === k.house || (SEVEN.includes(g) && sees(g, (base + k.house - 1) % 12))
      }
      case 'with': {
        const near = companions(idOf(k.who))
        const rules = (g: GrahaId, houses: number[]) => houses.some((h) => lordOf(h) === g)
        return near.some((g) => (!k.nature || natureOf(c, g) === k.nature) && (!k.planet || g === k.planet) && (!k.lordOf || rules(g, k.lordOf)))
      }
      case 'aspected': return aspectorsOf(idOf(k.who)).some((g) => (!k.nature || natureOf(c, g) === k.nature) && (!k.planet || g === k.planet))
      case 'dignity': return k.is.includes(P[idOf(k.who)].dignity.label)
      case 'combust': return P[idOf(k.who)].combust
      case 'strong': return isStrong(ratios[idOf(k.who)] ?? 0)
      case 'quadruped': return isQuadruped(sidereal(idOf(k.who)))
      case 'age': { const s = stateOf(idOf(k.who)); return !!s && k.is.some((a) => s.baladi.name.startsWith(a)) }
      case 'waking': { const s = stateOf(idOf(k.who)); return !!s && k.is.some((a) => s.jagradadi.name.startsWith(a)) }
      case 'risingSign': return k.signs.includes(base)
      case 'modality': return RASHIS[P[idOf(k.who)].rashiIdx].style === k.style
      case 'sameDivision': return vargaPos(sidereal(idOf(k.a)), k.division).sign === vargaPos(sidereal(idOf(k.b)), k.division).sign
      case 'goodVargas': {
        const g = vargaGrades(c, [idOf(k.who)], ratios)[0].groups.dasa
        return g.grade !== null && g.count >= k.min          // no grade when combust or weak (ch.6)
      }
    }
  }
  const match = <R extends HouseRule>(rules: R[]) => rules.filter((r) => holds(r.when))
  return { base, holds, match, idOf, lordOf, houseOfPlanet, inHouse }
}