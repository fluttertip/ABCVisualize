// src/bphs/houseConditions.ts
/**
 * Conditions for judging houses (BPHS ch.11 onward). Meant to be reused by ch.12-23.
 * Rules stay plain data; this file only tests them. Houses are whole-sign, counted from a base sign
 * (the ascendant, or the Moon for ch.12 v11).
 */
import { GRAHAS, GrahaId, GRAHA_ORDER, RASHIS } from '../lib/constants'
import { ChartData, aspectTargets } from '../lib/chart'
import { avasthas } from '../lib/classical'
import { vargaPos } from '../lib/vargas'
import { norm360 } from '../lib/math'
import { SEVEN, Nature, natureOf, isStrong } from './shared'
import { vargaGrades } from './calc/vargaGrades'
import { EXALT_DEGREE } from './rules/ch3'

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
  | { type: 'with'; who: Who; nature?: Nature; planet?: GrahaId; lordOf?: number[]; except?: Who }  // shares its sign
  | { type: 'signLordIs'; who: Who; nature: Nature }            // the owner of the sign `who` is in (ch.14 v3)
  | { type: 'aspected'; who: Who; nature?: Nature; planet?: GrahaId }
  | { type: 'dignity'; who: Who; is: string[] }
  | { type: 'combust' | 'strong' | 'quadruped'; who: Who }
  | { type: 'age'; who: Who; is: Age[] }
  | { type: 'waking'; who: Who; is: Waking[] }
  | { type: 'risingSign'; signs: number[] }
  | { type: 'modality'; who: Who; style: 'Movable' | 'Fixed' | 'Dual' }
  | { type: 'sameDivision'; a: Who; b: Who; division: number }
  | { type: 'isNature'; who: Who; nature: Nature }              // ch.15
  | { type: 'exaltSign'; who: Who }                             // anywhere in the exaltation sign
  | { type: 'division'; who: Who; division: number; is: 'own' | 'exalted' }
  | { type: 'deepExalt'; who: Who }                             // ch.16: within 1 degree of the deepest point (U-170)
  | { type: 'count'; house: number; min: number; nature?: Nature; among?: GrahaId[] }
  | { type: 'natureFrom'; from: Who; house: number; nature: Nature }
  | { type: 'mandiIn'; houses: number[] }                       // false when Gulika's sign was not supplied
  | { type: 'moonDecanate'; who: Who }
  | { type: 'inSigns'; who: Who; signs: number[] }              // ch.17 on
  | { type: 'divHouse'; who: Who; division: number; houses: number[] }  // house in a divisional chart, from its ascendant
  | { type: 'divRising'; division: number; signs: number[] }   // ascendant of a divisional chart
  | { type: 'divSign'; who: Who; division: number; signs: number[] | 'fall' }  // ch.20: sign in a divisional chart; 'fall' = debilitation sign
  | { type: 'depositorIn'; who: Who; houses: number[] }       // ch.20: house of the lord of the sign `who` is in
  | { type: 'goodVargas'; who: Who; min: number }               // Dasa Varga count (ch.6)

export interface HouseRule { id: string; verses: string; formed: string; effect: string; when: HCond }

/** ch.4: Aries, Taurus, Leo, second half of Sagittarius, first half of Capricorn. */
export const isQuadruped = (lon: number) => {
  const s = Math.floor(norm360(lon) / 30), d = norm360(lon) % 30
  return s === 0 || s === 1 || s === 4 || (s === 8 && d >= 15) || (s === 9 && d < 15)
}

export function houseContext(c: ChartData, ratios: Partial<Record<GrahaId, number>> = {}, from: 'lagna' | 'moon' = 'lagna', points: { mandiSign?: number } = {}) {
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
        return near.some((g) => (k.except === undefined || g !== idOf(k.except)) && (!k.nature || natureOf(c, g) === k.nature) && (!k.planet || g === k.planet) && (!k.lordOf || rules(g, k.lordOf)))
      }
      case 'signLordIs': return natureOf(c, RASHIS[P[idOf(k.who)].rashiIdx].lord) === k.nature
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
      case 'isNature': return natureOf(c, idOf(k.who)) === k.nature
      case 'exaltSign': return P[idOf(k.who)].rashiIdx === GRAHAS[idOf(k.who)].exalted
      case 'division': {
        const g = idOf(k.who), sign = vargaPos(sidereal(g), k.division).sign
        return k.is === 'own' ? RASHIS[sign].lord === g : GRAHAS[g].exalted === sign
      }
      case 'deepExalt': {
        const g = idOf(k.who), deg = EXALT_DEGREE[g]
        return deg !== undefined && P[g].rashiIdx === GRAHAS[g].exalted && Math.abs((norm360(sidereal(g)) % 30) - deg) <= 1
      }
      case 'count': return inHouse(k.house).filter((g) => (!k.nature || natureOf(c, g) === k.nature) && (!k.among || k.among.includes(g))).length >= k.min
      case 'natureFrom': {
        const house = ((houseOfPlanet(idOf(k.from)) - 1 + k.house - 1) % 12) + 1
        return inHouse(house).some(isNature(k.nature))
      }
      case 'mandiIn': return points.mandiSign !== undefined && k.houses.includes(((points.mandiSign - base + 12) % 12) + 1)
      case 'moonDecanate': {
        const lon = norm360(sidereal(idOf(k.who))), s = Math.floor(lon / 30), part = Math.floor((lon % 30) / 10)
        return (s === 3 && part === 0) || (s === 11 && part === 1) || (s === 7 && part === 2)
      }
      case 'inSigns': return k.signs.includes(P[idOf(k.who)].rashiIdx)
      case 'divHouse': {
        const rising = vargaPos(c.lagnaLon - (c.frame === 'tropical' ? c.ayanamsa : 0), k.division).sign
        return k.houses.includes(((vargaPos(sidereal(idOf(k.who)), k.division).sign - rising + 12) % 12) + 1)
      }
      case 'divRising': return k.signs.includes(vargaPos(c.lagnaLon - (c.frame === 'tropical' ? c.ayanamsa : 0), k.division).sign)
      case 'divSign': {
        const g = idOf(k.who), sign = vargaPos(sidereal(g), k.division).sign
        return k.signs === 'fall' ? sign === GRAHAS[g].debilitated : k.signs.includes(sign)
      }
      case 'depositorIn': return k.houses.includes(houseOfPlanet(RASHIS[P[idOf(k.who)].rashiIdx].lord))
      case 'goodVargas': {
        const g = vargaGrades(c, [idOf(k.who)], ratios)[0].groups.dasa
        return g.grade !== null && g.count >= k.min          // no grade when combust or weak (ch.6)
      }
    }
  }
  const match = <R extends HouseRule>(rules: R[]) => rules.filter((r) => holds(r.when))
  return { base, holds, match, idOf, lordOf, houseOfPlanet, inHouse }
}