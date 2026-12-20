import { lahiriAyanamsa } from './engine'
import { norm360 } from './math'
import { NAK_SPAN, OUTER_PLANETS, Pick, SEARCH_ITEMS, SearchItem } from './customChart'
import { lagnaSid, tropLon } from './skyMatch'

/**
 * CHANCE CALCULATOR: "does this chart ever happen, and how often?"
 *
 * It does NOT need a planet table for the far past or future. The planets move in cycles that never line up exactly with each other,
 * so over long spans every combination of their positions turns up again and again, in proportion to how much of the zodiac it covers.
 * We measure how the planets really distribute themselves over a span where the tables are accurate (about +-4,000 years), then multiply:
 *     P(whole chart) = P(Sun, Mercury, Venus together) x P(Mars) x P(Jupiter) x P(Saturn) x P(Rahu) x P(Moon) x P(Lagna) ...
 * and the number of distinct matching moments per year follows from how often each item enters its target stretch of the zodiac.
 * Sun, Mercury and Venus are treated as one linked group (Mercury and Venus never stray far from the Sun).
 */
export interface ChanceReq {
  picks: Partial<Record<SearchItem, Pick>>
  lagna: Pick | null
  anyLagna: boolean
  tithi: number | null
  lat: number; lon: number
}
export interface Chance { pInstant: number; perYear: number; items: { id: string; p: number }[]; note: string[] }

/** how many times per day each item enters a given stretch of the zodiac (one entry per lap of its path) */
const ENTRY: Record<string, number> = { sun: 1 / 365.2422, moon: 1 / 27.3217, mars: 1 / 686.98, mercury: 1 / 365.2422, venus: 1 / 365.2422, jupiter: 1 / 4332.59, saturn: 1 / 10759.2, rahu: 1 / 6793.5, uranus: 1 / 30688.5, neptune: 1 / 60182, lagna: 1 / 0.99727, tithi: 1 / 29.5306 }

interface Stats { sign: Record<string, number[]>; inner: number[][]; lagna: number[]; lat: number; lon: number }
let cache: Stats | null = null

function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

export function getStats(lat: number, lon: number, samples = 20000): Stats {
  if (cache && cache.lat === lat && cache.lon === lon) return cache
  const r = rng(12345)
  const names = ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'moon']
  const cnt: Record<string, number[]> = Object.fromEntries(names.map((n) => [n, Array(12).fill(0)]))
  const inner = Array.from({ length: 12 }, () => Array(12).fill(0))   // [mercury offset][venus offset] relative to the Sun's sign
  for (let i = 0; i < samples; i++) {
    const jd = 2451545 + (r() * 2 - 1) * 4000 * 365.25
    const ay = lahiriAyanamsa(jd)
    const sg: Record<string, number> = {}
    for (const n of names) sg[n] = Math.floor(norm360(tropLon(n as SearchItem, jd) - ay) / 30)
    for (const n of names) cnt[n][sg[n]]++
    inner[(sg.mercury - sg.sun + 12) % 12][(sg.venus - sg.sun + 12) % 12]++
  }
  const sign: Record<string, number[]> = {}
  for (const n of names) sign[n] = cnt[n].map((c) => c / samples)
  sign.rahu = Array(12).fill(1 / 12)
  const innerP = inner.map((row) => row.map((c) => c / samples))
  // Lagna: share of a day each rising sign lasts at this latitude
  const lg = Array(12).fill(0), steps = 2880, ay0 = lahiriAyanamsa(2451545)
  for (let i = 0; i < steps; i++) lg[Math.floor(lagnaSid(2451545 + i / steps, lat, lon, ay0) / 30)]++
  cache = { sign, inner: innerP, lagna: lg.map((c) => c / steps), lat, lon }
  return cache
}

const arcFrac = (p: Pick) => {   // share of the sign that the pick covers (nakshatra / pada narrow it)
  if (p.nak !== null && p.pada !== null) return (NAK_SPAN / 4) / 30
  if (p.nak !== null) { const lo = Math.max(p.nak * NAK_SPAN, p.sign * 30), hi = Math.min((p.nak + 1) * NAK_SPAN, p.sign * 30 + 30); return (hi - lo) / 30 }
  return 1
}

/** probability that Sun and Moon are in their stretches AND the lunar day is `tithi`, by sampling positions inside the two stretches */
function sunMoonTithi(a: Pick, b: Pick, tithi: number): number {
  const lo1 = a.sign * 30, w1 = 30 * arcFrac(a), lo2 = b.sign * 30, w2 = 30 * arcFrac(b), n = 120
  let ok = 0
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const el = norm360((lo2 + ((j + 0.5) / n) * w2) - (lo1 + ((i + 0.5) / n) * w1))
    if (Math.floor(el / 12) + 1 === tithi) ok++
  }
  return ok / (n * n)
}

function oneChart(req: ChanceReq, st: Stats, rot: number): { p: number; rate: number; items: { id: string; p: number }[] } {
  const pk = (id: SearchItem): Pick => { const p = req.picks[id]!; return req.anyLagna ? { sign: (p.sign + rot) % 12, nak: null, pada: null } : p }
  const has = (id: SearchItem) => !!req.picks[id]
  const items: { id: string; p: number; r: number }[] = []
  let P = 1
  // linked group: Sun, Mercury, Venus
  const groupIds = (['sun', 'mercury', 'venus'] as SearchItem[]).filter(has)
  if (groupIds.length) {
    let pg: number
    const sumRow = (o1: number) => st.inner[o1].reduce((a, b) => a + b, 0)
    const sumCol = (o2: number) => st.inner.reduce((a, row) => a + row[o2], 0)
    if (has('sun')) {
      const s = pk('sun').sign, o1 = has('mercury') ? (pk('mercury').sign - s + 12) % 12 : -1, o2 = has('venus') ? (pk('venus').sign - s + 12) % 12 : -1
      pg = st.sign.sun[s] * (o1 >= 0 && o2 >= 0 ? st.inner[o1][o2] : o1 >= 0 ? sumRow(o1) : o2 >= 0 ? sumCol(o2) : 1)
    } else if (has('mercury') && has('venus')) {
      const d = (pk('venus').sign - pk('mercury').sign + 12) % 12
      let pd = 0; for (let a = 0; a < 12; a++) pd += st.inner[a][(a + d) % 12]
      pg = (1 / 12) * pd
    } else pg = st.sign[groupIds[0]][pk(groupIds[0]).sign]
    pg *= groupIds.reduce((a, id) => a * (arcFrac(pk(id))), 1)
    P *= pg
    for (const id of groupIds) items.push({ id, p: Math.max(pg, 1e-12), r: ENTRY[id] })
    // the group's items share one probability: use it once per item for the rate sum below
  }
  for (const id of SEARCH_ITEMS) {
    if (!has(id) || id === 'sun' || id === 'mercury' || id === 'venus') continue
    const p = (id === 'moon' ? st.sign.moon[pk(id).sign] : st.sign[id][pk(id).sign]) * arcFrac(pk(id))
    P *= p; items.push({ id, p, r: ENTRY[id] })
  }
  if (!req.anyLagna && req.lagna) { const p = st.lagna[req.lagna.sign] * arcFrac(req.lagna); P *= p; items.push({ id: 'lagna', p, r: ENTRY.lagna }) }
  if (req.anyLagna) { const p = st.lagna[rot]; P *= p; items.push({ id: 'lagna', p, r: ENTRY.lagna }) }
  if (req.tithi) {
    let pt = 1 / 30
    if (has('sun') && has('moon')) pt = sunMoonTithi(pk('sun'), pk('moon'), req.tithi)
    P *= pt; items.push({ id: 'tithi', p: pt, r: ENTRY.tithi })   // pt = share of Sun/Moon positions inside their stretches that give this lunar day
  }
  // each item enters its stretch ENTRY[id] times per day; the whole chart starts when the LAST one enters
  // rate = P x sum( entry_i / p_i ); the linked group counts as one unit.
  let sum = 0
  const seenGroup = new Set<string>()
  for (const it of items) {
    if (['sun', 'mercury', 'venus'].includes(it.id)) { if (seenGroup.has('g')) continue; seenGroup.add('g') }
    sum += it.r / it.p
  }
  return { p: P, rate: P * sum, items: items.map((i) => ({ id: i.id, p: i.p })) }
}

export function estimateChance(req: ChanceReq): Chance {
  const st = getStats(req.lat, req.lon)
  const rots = req.anyLagna ? Array.from({ length: 12 }, (_, i) => i) : [0]
  let p = 0, rate = 0, items: { id: string; p: number }[] = []
  rots.forEach((r) => { const c = oneChart(req, st, r); p += c.p; rate += c.rate; if (r === 0) items = c.items })
  const note: string[] = []
  if (req.anyLagna) note.push('Houses-only: all 12 possible Lagna signs are added together.')
  return { pInstant: p, perYear: rate * 365.2422, items, note }
}