import * as Astronomy from 'astronomy-engine'
import { lahiriAyanamsa } from './engine'
import { norm360, DEG2RAD, RAD2DEG } from './math'
import { geoVec } from './safeGeo'
import { NAK_SPAN, OuterPlanet, Pick, SEARCH_ITEMS, SearchItem, SearchPlanet, outerTropLon } from './customChart'

/**
 * SKY MATCH: find every moment when the real sky looks like a chart you placed by hand.
 *
 * What is compared: the SIGN of each planet you placed (and nakshatra / pada if you asked), the Lagna (rising sign) if you asked,
 * and the tithi (lunar day) if you asked. Planets you did NOT place are simply ignored.
 *
 * Two styles:
 *  - fixed Lagna (anyLagna = false): picks are real signs.
 *  - houses only (anyLagna = true): picks are house numbers counted from whatever sign is really rising; `pick.sign` holds house-1.
 *    (nakshatra / pada are not compared in this style, because they belong to a real sign)
 *
 * HOW IT STAYS FAST AND DOES NOT MISS ANYTHING:
 *   Every planet has a top speed (degrees / day). If a planet is `d` degrees away from the sign it must be in, it cannot be there
 *   for at least d / topSpeed days. So the scan JUMPS ahead by that many days instead of looking every 4 days. The jump is safe:
 *   no match can hide inside it (the old 4-day sampling could miss a short sign touch). When more than `maxMiss` planets are
 *   guaranteed wrong, the jump is the (maxMiss+1)-th largest such wait.
 *   Only on days where the planets can match do we scan the Moon / tithi / Lagna (every 1 hour, or 10 min with Lagna).
 */
export interface SearchReq {
  picks: Partial<Record<SearchItem, Pick>>
  lagna: Pick | null                            // fixed-Lagna style only: null = ignore the rising sign
  anyLagna?: boolean                            // houses-only style
  tithi?: number | null                         // 1..30 (15 = Purnima, 30 = Amavasya) or null
  lat: number; lon: number
  ayanamsaShift: number
  jdFrom: number; jdTo: number
  maxMiss: number
  maxResults: number
  /** true = never jump ahead: every single day is examined (slower, same answers) */
  exhaustive?: boolean
}
export interface SkyHit { startJd: number; endJd: number; bestJd: number; misses: number; missed: string[]; total: number }
export interface Hooks { progress: (frac: number, found: number, jd: number) => void; hit: (h: SkyHit) => void; cancelled: () => boolean; yieldNow: () => Promise<void> }

const BODY: Record<string, Astronomy.Body> = { sun: Astronomy.Body.Sun, mercury: Astronomy.Body.Mercury, venus: Astronomy.Body.Venus, mars: Astronomy.Body.Mars, jupiter: Astronomy.Body.Jupiter, saturn: Astronomy.Body.Saturn }
const toDate = (jd: number) => new Date((jd - 2440587.5) * 86400000)
/** top apparent speed in degrees / day, with a safety margin */
const VMAX: Record<string, number> = { sun: 1.1, mars: 0.85, mercury: 2.3, venus: 1.35, jupiter: 0.27, saturn: 0.14, rahu: 0.06, uranus: 0.08, neptune: 0.06 }

export function tropLon(id: SearchItem, jd: number): number {
  if (id === 'uranus' || id === 'neptune') return outerTropLon(id as OuterPlanet, jd)
  if (id === 'rahu') { const T = (jd - 2451545) / 36525; return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T) }
  const d = toDate(jd)
  if (id === 'moon') return norm360(Astronomy.EclipticGeoMoon(d).lon)
  return norm360(Astronomy.Ecliptic(geoVec(BODY[id as SearchPlanet], d)).elon)
}
export function lagnaSid(jd: number, lat: number, lon: number, ay: number): number {
  const T = (jd - 2451545) / 36525
  const gst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T)
  const lr = norm360(gst + lon) * DEG2RAD, la = lat * DEG2RAD, eps = (23.43929111 - 0.013004167 * T) * DEG2RAD
  const y = Math.cos(lr), x = -(Math.sin(lr) * Math.cos(eps) + Math.tan(la) * Math.sin(eps))
  return norm360(Math.atan2(y, x) * RAD2DEG - ay)
}
export function matches(lon: number, p: Pick): boolean {
  if (Math.floor(lon / 30) !== p.sign) return false
  if (p.nak !== null) {
    const k = Math.floor(lon / NAK_SPAN)
    if (k !== p.nak) return false
    if (p.pada !== null && Math.floor((lon - k * NAK_SPAN) / (NAK_SPAN / 4)) + 1 !== p.pada) return false
  }
  return true
}
/** the stretch of the zodiac a pick allows: [lo, lo+width) */
function arcOf(p: Pick): { lo: number; w: number } {
  if (p.nak !== null && p.pada !== null) return { lo: p.nak * NAK_SPAN + (p.pada - 1) * (NAK_SPAN / 4), w: NAK_SPAN / 4 }
  if (p.nak !== null) { const lo = Math.max(p.nak * NAK_SPAN, p.sign * 30), hi = Math.min((p.nak + 1) * NAK_SPAN, p.sign * 30 + 30); return { lo, w: hi - lo } }
  return { lo: p.sign * 30, w: 30 }
}
const distToArc = (lon: number, lo: number, w: number) => { const a = norm360(lon - lo); if (a < w) return 0; return Math.min(360 - a, a - w) }
export const tithiAt = (jd: number) => Math.floor(norm360(tropLon('moon', jd) - tropLon('sun' as SearchItem, jd)) / 12) + 1

const NEAR = 0.25   // degrees: a planet this close to its target arc could touch it inside a day (station), so the day is scanned
interface Ev { minMiss: number; h: number; st: boolean[]; dm: number[][] }

export async function searchSky(req: SearchReq, hooks: Hooks): Promise<{ truncated: boolean; cancelled: boolean }> {
  const picks = req.picks, any = !!req.anyLagna
  const has = (id: SearchItem) => !!picks[id]
  const ids = SEARCH_ITEMS.filter(has)
  const pl = ids.filter((id) => id !== 'moon')                      // evaluated in the coarse (jumping) stage
  const useMoon = has('moon'), useTithi = !!req.tithi, useLagnaItem = !any && !!req.lagna, needLagna = any || useLagnaItem
  const total = ids.length + (useLagnaItem ? 1 : 0) + (useTithi ? 1 : 0)
  if (total === 0) return { truncated: false, cancelled: false }
  const M = Math.max(0, Math.min(req.maxMiss, total - 1))
  const pk = (id: SearchItem): Pick => (any ? { sign: picks[id]!.sign, nak: null, pada: null } : picks[id]!)
  const arcs = Object.fromEntries(ids.map((id) => [id, arcOf(pk(id))])) as Record<string, { lo: number; w: number }>
  const ayAt = (jd: number) => lahiriAyanamsa(jd) + req.ayanamsaShift
  const sid = (id: SearchItem, jd: number) => norm360(tropLon(id, jd) - ayAt(jd))
  const lagnaAt = (jd: number) => lagnaSid(jd, req.lat, req.lon, ayAt(jd))
  const shiftOf = (L: number) => Math.floor(L / 30) * 30           // houses-only: rotate every arc by the real Lagna sign

  const missedAt = (jd: number): string[] => {
    const out: string[] = []
    const L = needLagna ? lagnaAt(jd) : 0, sh = any ? shiftOf(L) : 0
    for (const id of ids) { const a = arcs[id]; if (distToArc(sid(id, jd), a.lo + sh, a.w) > 0) out.push(id) }
    if (useLagnaItem && !matches(L, req.lagna!)) out.push('lagna')
    if (useTithi && tithiAt(jd) !== req.tithi) out.push('tithi')
    return out
  }
  const okFull = (jd: number) => missedAt(jd).length <= M

  /** coarse check of the planets only: how many are wrong, and how many days until enough could be right */
  const evalPl = (jd: number): Ev => {
    const lons = pl.map((id) => sid(id, jd))
    const rots = any ? 12 : 1
    let minMiss = 99, h = Infinity, st: boolean[] = []
    const dm: number[][] = []
    for (let r = 0; r < rots; r++) {
      const waits: number[] = []; let miss = 0
      const ds = pl.map((id, i) => distToArc(lons[i], arcs[id].lo + r * 30, arcs[id].w)); dm.push(ds)
      const s = pl.map((id, i) => { const d = ds[i]; if (d > 0) { miss++; waits.push(d / VMAX[id]) } return d === 0 })
      waits.sort((a, b) => b - a)
      minMiss = Math.min(minMiss, miss)
      h = Math.min(h, req.exhaustive ? 0 : waits.length > M ? waits[M] : 0)
      if (!any) st = s
    }
    return { minMiss, h: h === Infinity ? 0 : h, st, dm }
  }
  /** can this day hold a match? A planet counts as wrong all day only if it is clearly wrong at BOTH ends (so two planets swapping status inside a day are not overlooked) */
  const dayCandidate = (a: Ev, b: Ev) => {
    for (let r = 0; r < a.dm.length; r++) {
      let sure = 0
      for (let i = 0; i < pl.length; i++) if (a.dm[r][i] > NEAR && b.dm[r][i] > NEAR) sure++
      if (sure <= M) return true
    }
    return false
  }

  let found = 0, truncated = false, cancelled = false
  let open: { start: number; last: number; best: number; bestMissed: string[]; bFirst: number; bLast: number } | null = null
  let scannedUntil = -1e12
  const dt = needLagna ? 10 / 1440 : (useMoon || useTithi) ? 1 / 24 : 1

  const bisect = (bad: number, good: number) => { for (let i = 0; i < 11; i++) { const mid = (bad + good) / 2; if (okFull(mid)) good = mid; else bad = mid } return good }
  const closeOpen = () => {
    if (!open) return
    const startLo = open.start - dt
    const start = okFull(startLo) ? startLo : bisect(startLo, open.start)
    const endHi = open.last + dt
    let end = endHi
    if (!okFull(endHi)) { let good = open.last, bad = endHi; for (let i = 0; i < 11; i++) { const mid = (good + bad) / 2; if (okFull(mid)) good = mid; else bad = mid } end = good }
    hooks.hit({ startJd: start, endJd: Math.max(end, start), bestJd: (open.bFirst + open.bLast) / 2, misses: open.best, missed: open.bestMissed, total })
    found++
    open = null
    if (found >= req.maxResults) truncated = true
  }

  const scanDay = (a: number, ea: Ev, eb: Ev) => {
    const sa = ea.st, sb = eb.st
    if (Math.abs(a - scannedUntil) > 1e-9) closeOpen()
    // houses-only: planets keep their signs through the day, so only the Lagna (cheap) and the Moon / tithi change from step to step
    const signsA = any ? pl.map((id) => Math.floor(sid(id, a) / 30)) : [], signsB = any ? pl.map((id) => Math.floor(sid(id, a + 1) / 30)) : []
    const edge = (jd: number, id: SearchItem) => { const x = sid(id, jd) % 30; return Math.min(x, 30 - x) > NEAR }
    const anyConst = any && signsA.every((v, i) => v === signsB[i] && edge(a, pl[i]) && edge(a + 1, pl[i]))
    const constant = !any && sa.every((v, i) => v === sb[i] && (v || (ea.dm[0][i] > NEAR && eb.dm[0][i] > NEAR)))
    const base = sa.filter((v) => !v).length
    scannedUntil = a + 1
    if (constant && base > M) { closeOpen(); return }
    for (let t = a; t < a + 1 - 1e-9; t += dt) {
      let miss: number
      if (anyConst) {
        const r = Math.floor(lagnaAt(t) / 30)
        miss = pl.filter((id, i) => (signsA[i] - r + 12) % 12 !== picks[id]!.sign).length
        if (miss <= M && useMoon && distToArc(sid('moon', t), arcs.moon.lo + r * 30, arcs.moon.w) > 0) miss++
        if (miss <= M && useTithi && tithiAt(t) !== req.tithi) miss++
      } else if (constant) {
        miss = base
        if (miss <= M && useLagnaItem && !matches(lagnaAt(t), req.lagna!)) miss++      // cheapest first
        if (miss <= M && useMoon && distToArc(sid('moon', t), arcs.moon.lo, arcs.moon.w) > 0) miss++
        if (miss <= M && useTithi && tithiAt(t) !== req.tithi) miss++
      } else miss = missedAt(t).length
      if (miss <= M) {
        if (!open) open = { start: t, last: t, best: 99, bestMissed: [], bFirst: t, bLast: t }
        open.last = t
        if (miss < open.best) { open.best = miss; open.bestMissed = miss === 0 ? [] : missedAt(t); open.bFirst = t; open.bLast = t } else if (miss === open.best) open.bLast = t
      } else closeOpen()
      if (truncated) return
    }
  }

  let d = req.jdFrom, cur = evalPl(d), tick = performance.now()
  const span = Math.max(1, req.jdTo - req.jdFrom)
  while (d < req.jdTo && !truncated) {
    if (cur.minMiss > M && cur.h >= 1) { d += cur.h; cur = evalPl(d) }
    else {
      const nx = evalPl(d + 1)
      if (dayCandidate(cur, nx)) scanDay(d, cur, nx)
      d += 1; cur = nx
    }
    if (performance.now() - tick > 60) {
      hooks.progress(Math.min(1, (d - req.jdFrom) / span), found, d)
      await hooks.yieldNow()
      tick = performance.now()
      if (hooks.cancelled()) { cancelled = true; break }
    }
  }
  closeOpen()
  hooks.progress(1, found, req.jdTo)
  return { truncated, cancelled }
}