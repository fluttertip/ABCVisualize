import { GRAHAS, GRAHA_ORDER, GrahaId, RASHIS } from './constants'
import { BirthInput, ChartData, aspectTargets, birthMinute, computeChart } from './chart'
import { norm360 } from './math'
import { ShadbalaResult } from './shadbala'
import { vargaPos } from './vargas'
import { match } from '../bphs/engine'
import { factsOf } from '../bphs/facts'
import { CH35, NabhasaGroup } from '../bphs/rules/ch35'
import { SEVEN, natureOf } from '../bphs/shared'
import { kalavelaPart } from '../bphs/calc/basics'
import { MOOLATRIKONA } from '../bphs/rules/ch3'

/**
 * Classical additions from BPHS Vol. 1, written as rules in our own words.
 * Chapters: 3 (relations, upagrahas), 5 (special lagnas), 28 (ishta/kashta), 29-31 (padas, upapada, argala),
 * 32 (karakas), 35 (nabhasa yogas), 45 (avasthas). Every function is pure: chart in, plain data out.
 */
export { SEVEN }
const WEEKDAY: GrahaId[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
const KENDRA = [1, 4, 7, 10]
const nm = (id: GrahaId) => GRAHAS[id].name
const ordN = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`
const nth = (from: number, n: number) => ((from - 1 + n - 1) % 12) + 1          // n-th house counting `from` as 1st
const isBen = (c: ChartData, id: GrahaId) => natureOf(c, id) === 'benefic'

/* ------------------------------------------------------------------ Ch.3  5-fold relationship */
export type Rel = 'Great friend' | 'Friend' | 'Neutral' | 'Enemy' | 'Great enemy'
export interface RelCell { natural: 'friend' | 'neutral' | 'enemy'; temporary: 'friend' | 'enemy'; result: Rel }
export function relations(chart: ChartData): Record<string, Record<string, RelCell>> {
  const P = chart.placements, out: Record<string, Record<string, RelCell>> = {}
  SEVEN.forEach((a) => {
    out[a] = {}
    SEVEN.forEach((b) => {
      if (a === b) return
      const natural = GRAHAS[a].friends.includes(b) ? 'friend' : GRAHAS[a].enemies.includes(b) ? 'enemy' : 'neutral'
      const off = ((P[b].house - P[a].house + 12) % 12) + 1
      const temporary = [2, 3, 4, 10, 11, 12].includes(off) ? 'friend' : 'enemy'
      const score = (natural === 'friend' ? 1 : natural === 'enemy' ? -1 : 0) + (temporary === 'friend' ? 1 : -1)
      out[a][b] = { natural, temporary, result: score === 2 ? 'Great friend' : score === 1 ? 'Friend' : score === 0 ? 'Neutral' : score === -1 ? 'Enemy' : 'Great enemy' }
    })
  })
  return out
}

/* ------------------------------------------------------------------ Ch.3  upagrahas */
export interface Upa { name: string; lon: number; note: string }
export function sunUpagrahas(chart: ChartData): Upa[] {
  const s = chart.placements.sun.lon
  const dhuma = norm360(s + 133 + 20 / 60), vyati = norm360(360 - dhuma), pari = norm360(vyati + 180), indra = norm360(360 - pari), upaketu = norm360(indra + 16 + 40 / 60)
  // v61-64: all five are called malefic and inauspicious. The verses give no separate meanings.
  return [
    { name: 'Dhuma', lon: dhuma, note: 'Sun + 133°20′ (v61-64). Inauspicious.' },
    { name: 'Vyatipata', lon: vyati, note: '360° − Dhuma. Inauspicious.' },
    { name: 'Parivesha (Paridhi)', lon: pari, note: 'Vyatipata + 180°. Very inauspicious.' },
    { name: 'Indrachapa', lon: indra, note: '360° − Parivesha. Inauspicious.' },
    { name: 'Upaketu', lon: upaketu, note: 'Indrachapa + 16°40′ (= Sun − 30°). Malefic.' },
  ]
}
const msOf = (jd: number) => (jd - 2440587.5) * 86400000
/**
 * v66-70: the five Kalavelas. Each point is the ascendant at the START of its planet's eighth of the day or night.
 * The verse says this for Gulika; using the start for the other four is a choice (U-068).
 */
export interface Kalavela { name: string; lon: number; at: number; part: number }
const KALAVELAS: [string, number][] = [['Kala', 0], ['Mrityu', 2], ['Ardha Prahara', 3], ['Yamaghantaka', 4], ['Gulika', 6]]
function kalavela(chart: ChartData, birth: BirthInput, sb: ShadbalaResult, name: string, planet: number): Kalavela {
  const t = sb.times, rise = t.sunrise, set = t.sunset, dayLen = set - rise, nightLen = 86400000 - dayLen
  const part = kalavelaPart(WEEKDAY.indexOf(t.vara), t.dayBirth, planet)
  const at = t.dayBirth ? rise + (part * dayLen) / 8 : set + (part * nightLen) / 8
  const c = computeChart(birth, { minuteOfDay: birthMinute(birth), dayOffset: 0, yearOffset: 0, hourOffset: 0, minuteOffset: (at - msOf(chart.jd)) / 60000 }, 'sidereal')
  return { name, lon: c.lagnaLon, at, part: part + 1 }
}
export const kalavelas = (chart: ChartData, birth: BirthInput, sb: ShadbalaResult): Kalavela[] => KALAVELAS.map(([n, p]) => kalavela(chart, birth, sb, n, p))
export const gulika = (chart: ChartData, birth: BirthInput, sb: ShadbalaResult) => kalavela(chart, birth, sb, 'Gulika', 6)

/* ------------------------------------------------------------------ Ch.5  special lagnas */
export interface SpecialLagna { name: string; lon: number; note: string }
export function specialLagnas(chart: ChartData, sb: ShadbalaResult): SpecialLagna[] {
  const sun = chart.placements.sun
  let el = (msOf(chart.jd) - sb.times.sunrise) / 3600000
  if (el < 0) el += 24
  const sunRise = sun.lon - (sun.speed * el) / 24
  const mk = (name: string, rate: number, note: string): SpecialLagna => ({ name, lon: norm360(sunRise + rate * el), note })
  return [
    mk('Bhava Lagna', 15, 'Sun at sunrise, moving one sign every 5 ghatis (2 h). Shows the sense of status and the body of life events.'),
    mk('Hora Lagna', 30, 'One sign every 2½ ghatis (1 h). The wealth lagna: read it for money and resources.'),
    mk('Ghati Lagna', 75, 'One sign every ghati (24 min). The power lagna: authority and standing.'),
  ]
}

/* ------------------------------------------------------------------ Ch.45  avasthas */
export interface Avastha { baladi: { name: string; text: string }; jagradadi: { name: string; text: string }; lajjitadi: { name: string; text: string }[] }
export function avasthas(chart: ChartData): Record<string, Avastha> {
  const P = chart.placements, out: Record<string, Avastha> = {}
  const asp = (by: GrahaId, to: GrahaId) => by !== to && aspectTargets(by, P[by].house).some((a) => a.toHouse === P[to].house)
  SEVEN.forEach((id) => {
    const p = P[id], odd = p.rashiIdx % 2 === 0, band = Math.min(4, Math.floor(p.degInSign / 6)), i = odd ? band : 4 - band
    const B = [['Bala (infant)', 'Gives results only in small measure, about a quarter.'], ['Kumara (youth)', 'Gives about half of its results.'], ['Yuva (adult)', 'At full strength: gives its results completely.'], ['Vriddha (old)', 'Weak and slow: results come late and thinly.'], ['Mrita (dead)', 'Almost no results of its own; it acts mostly through the planets it touches.']][i]
    const d = p.dignity.label
    const J = d === 'Own sign' || d === 'Exalted' || d === 'Moolatrikona' ? ['Jagrat (awake)', 'Gives full, direct results.'] : d === 'Enemy sign' || d === 'Debilitated' ? ['Sushupti (asleep)', 'Gives little, results are dormant.'] : ['Swapna (dreaming)', 'Gives half-formed results, mixed with illusion.']
    const together = GRAHA_ORDER.filter((g) => g !== id && P[g].house === p.house)
    const enemyNear = together.some((g) => GRAHAS[id].enemies.includes(g)) || GRAHA_ORDER.some((g) => asp(g, id) && GRAHAS[id].enemies.includes(g))
    const friendNear = together.some((g) => GRAHAS[id].friends.includes(g)) || asp('jupiter', id)
    const mt = MOOLATRIKONA[id]!, inMT = p.rashiIdx === mt[0] && p.degInSign >= mt[1] && p.degInSign < mt[2]
    const L: { name: string; text: string }[] = []
    if (p.house === 5 && together.some((g) => ['rahu', 'ketu', 'sun', 'saturn', 'mars'].includes(g))) L.push({ name: 'Lajjita (ashamed)', text: 'In the 5th with a harsh planet: loses confidence in its own matters (intellect, children, creativity).' })
    if (d === 'Exalted' || inMT) L.push({ name: 'Garvita (proud)', text: 'Exalted or in its root sign: confident, gives happiness and recognition.' })
    if (d === 'Enemy sign' || enemyNear || together.includes('saturn')) L.push({ name: 'Kshudhita (hungry)', text: 'In an enemy\'s grip: restless, wanting, gives sorrow or lack in its themes.' })
    if (RASHIS[p.rashiIdx].element === 'Water' && GRAHA_ORDER.some((g) => asp(g, id) && !isBen(chart, g)) && !GRAHA_ORDER.some((g) => asp(g, id) && isBen(chart, g))) L.push({ name: 'Trushita (thirsty)', text: 'In a watery sign with only harsh aspects: craving, anxiety around its themes.' })
    if (d === 'Friendly sign' || friendNear) L.push({ name: 'Mudita (delighted)', text: 'With friends or in a friend\'s sign: cheerful, gives comforts and gains.' })
    if (together.includes('sun') && GRAHA_ORDER.some((g) => asp(g, id) && !isBen(chart, g))) L.push({ name: 'Kshobhita (agitated)', text: 'With the Sun and under harsh aspect: disturbed, results come through anxiety.' })
    out[id] = { baladi: { name: B[0], text: B[1] }, jagradadi: { name: J[0], text: J[1] }, lajjitadi: L }
  })
  return out
}

/* ------------------------------------------------------------------ Ch.28  ishta / kashta */
export function ishtaKashta(sb: ShadbalaResult) {
  return sb.rows.map((r) => {
    const u = Math.max(0, Math.min(60, r.sthana.uchcha)), c = Math.max(0, Math.min(60, r.chesta))
    const ishta = Math.sqrt(u * c), kashta = Math.sqrt((60 - u) * (60 - c))
    return { id: r.id as GrahaId, uchcha: u, chesta: c, ishta, kashta, net: ishta - kashta }
  })
}

/* ------------------------------------------------------------------ Ch.29-30  padas */
export const PADA_MEANING: Record<number, string> = {
  1: 'Arudha Lagna (AL): how the world sees you, your public image.', 2: 'Wealth pada: how your money and family look from outside.', 3: 'How your courage and communication appear.', 4: 'How your home and comfort appear.',
  5: 'How your intelligence and children appear.', 6: 'How you appear to rivals and in service.', 7: 'Dara pada: how partners and business dealings see you and how your partnerships look.', 8: 'How your hidden matters appear.',
  9: 'How your fortune and teachers appear.', 10: 'Rajya pada: how your career appears; your professional image.', 11: 'Labha pada: how your gains and networks appear.', 12: 'Upapada (UL): the image of marriage; read for the spouse and the marriage as a social fact.',
}
export function pada(chart: ChartData, h: number): number {
  const lord = RASHIS[(chart.lagnaIdx + h - 1) % 12].lord, x = chart.placements[lord].house
  const n = ((x - h + 12) % 12) + 1
  let a = nth(x, n)
  if (a === h || a === nth(h, 7)) a = nth(a, 10)          // exceptions: lands in the house itself or its 7th -> take the 10th from it
  return a
}
export const allPadas = (chart: ChartData) => Array.from({ length: 12 }, (_, i) => ({ h: i + 1, pada: pada(chart, i + 1) }))

/* ------------------------------------------------------------------ Ch.31  argala */
export interface Argala { from: number; label: string; planets: GrahaId[]; obstructors: GrahaId[]; stands: boolean; nature: 'supportive' | 'harsh' | 'mixed' }
export function argalaOn(chart: ChartData, h: number): Argala[] {
  const at = (n: number) => chart.byHouse[nth(h, n)]
  const rows: [number, number, string][] = [[2, 12, 'Primary (2nd)'], [4, 10, 'Primary (4th)'], [11, 3, 'Primary (11th)'], [5, 9, 'Secondary (5th)']]
  const out: Argala[] = []
  rows.forEach(([n, o, label]) => {
    const planets = at(n); if (!planets.length) return
    const obstructors = at(o)
    const stands = obstructors.length === 0 || planets.length > obstructors.length
    const ben = planets.filter((g) => isBen(chart, g)).length
    out.push({ from: nth(h, n), label, planets, obstructors, stands, nature: ben === planets.length ? 'supportive' : ben === 0 ? 'harsh' : 'mixed' })
  })
  return out
}

/* ------------------------------------------------------------------ Ch.32  karakas */
export const KARAKA_NAMES: [string, string][] = [
  ['Atmakaraka', 'The soul planet: the lesson of this life, the true self.'], ['Amatyakaraka', 'The minister: career, advisers, how you serve.'], ['Bhratrikaraka', 'Siblings, courage, close allies.'],
  ['Matrikaraka', 'Mother, home, nurturing.'], ['Pitrikaraka', 'Father, guidance, authority.'], ['Gnatikaraka', 'Relatives, rivals, ailments.'], ['Darakaraka', 'The spouse and committed partners.'],
]
export function charaKarakas(chart: ChartData) {
  const ranked = [...SEVEN].sort((a, b) => chart.placements[b].degInSign - chart.placements[a].degInSign)
  const rows = ranked.map((id, i) => ({ id, name: KARAKA_NAMES[i][0], meaning: KARAKA_NAMES[i][1], deg: chart.placements[id].degInSign }))
  const ak = rows[0].id, navSign = vargaPos(chart.placements[ak].lon, 9).sign
  return { rows, ak, karakamsa: { sign: navSign, house: ((navSign - chart.lagnaIdx + 12) % 12) + 1, occupants: GRAHA_ORDER.filter((g) => chart.placements[g].rashiIdx === navSign) } }
}

/* ------------------------------------------------------------------ Ch.35  nabhasa yogas (rules: ../bphs/rules/ch35) */
export interface Nabhasa { group: NabhasaGroup; name: string; formed: string; meaning: string }
export function nabhasa(chart: ChartData): Nabhasa[] {
  const facts = factsOf(chart)
  let found = match(CH35.filter((r) => r.group !== 'Sankhya'), facts)
  if (!found.length) found = match(CH35.filter((r) => r.group === 'Sankhya'), facts)   // v16-17
  // U-004: show every match and mark overlaps
  return found.map((r) => {
    const others = found.filter((o) => o !== r).map((o) => o.name)
    return { group: r.group, name: r.name, meaning: r.effect, formed: `${r.formed} (BPHS 35.${r.verses})${others.length ? ` Overlaps with: ${others.join(', ')}.` : ''}` }
  })
}
export { nm as grahaName, ordN }