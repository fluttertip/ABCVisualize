/** BPHS ch.34, Yoga Karakas: which planets help or work against each rising sign. Functional roles only;
 *  natural benefic/malefic stays in shared.ts. Translator's notes are not used. */
import type { ChartData } from '../../lib/chart'
import { GRAHAS, GRAHA_ORDER, GrahaId, RASHIS } from '../../lib/constants'
import { SEVEN, aspects, natureOf } from '../shared'

export interface Ch34Line { id: string; verses: string; formed: string; effect: string; links?: { kind: 'cancels'; rule: string }[] }

const ANGLES = [1, 4, 7, 10], TRINES = [1, 5, 9], EVIL = [3, 6, 8, 11]
const P: Record<string, GrahaId> = { Su: 'sun', Mo: 'moon', Ma: 'mars', Me: 'mercury', Ju: 'jupiter', Ve: 'venus', Sa: 'saturn' }
const ids = (s: string) => (s ? s.split(' ').map((k) => P[k]) : [])
const name = (g: GrahaId) => GRAHAS[g].name
const ruled = (c: ChartData, g: GrahaId) => Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => RASHIS[(c.lagnaIdx + h - 1) % 12].lord === g)
const houses = (h: number[]) => `house${h.length > 1 ? 's' : ''} ${h.join(' and ')}`

interface Sign { v: string; good: string; bad: string; neutral?: string; mixed?: string; yoga?: string; kill: string; notes?: Partial<Record<GrahaId, string>> }
/** v19-44, Aries to Pisces */
const SIGNS: Sign[] = [
  { v: '19-22', good: 'Ju Su', bad: 'Sa Me Ve', kill: 'Ve', notes: { mars: 'Though it rules the 8th, it helps the auspicious planets.' } },
  { v: '23-24', good: 'Sa Su', bad: 'Ju Ve Mo', mixed: 'Me', yoga: 'Sa', kill: 'Ju Ve Mo Ma' },
  { v: '25-26', good: 'Ve', bad: 'Ma Ju Su', kill: 'Mo', notes: { venus: 'It is the only auspicious planet named for this sign.' } },
  { v: '27-28', good: 'Ma Ju Mo', bad: 'Ve Me', yoga: 'Ma', kill: 'Sa Su' },
  { v: '29-30', good: 'Ma Ju Su', bad: 'Me Ve Sa', kill: 'Sa Mo' },
  { v: '31-32', good: 'Me Ve', bad: 'Ma Ju Mo', kill: 'Ve', notes: { sun: 'Its role depends on the planets it is with.' } },
  { v: '33-34', good: 'Sa Me', bad: 'Ju Su Ma', neutral: 'Ve', yoga: 'Mo Me', kill: 'Ma Ju Su' },
  { v: '35-36', good: 'Ju Mo Su', bad: 'Ve Me Sa', neutral: 'Ma', yoga: 'Su Mo', kill: 'Ve Me Sa' },
  { v: '37-38', good: 'Ma Su', bad: 'Ve', neutral: 'Ju', yoga: 'Su Me', kill: 'Sa Ve' },
  { v: '39-40', good: 'Ve Me', bad: 'Ma Ju Mo', neutral: 'Su', yoga: 'Ve', kill: 'Ma Ju Mo', notes: { saturn: 'The text says it does not act as a killer on its own.' } },
  { v: '41-42', good: 'Ve Sa', bad: 'Ju Mo Ma', mixed: 'Me', yoga: 'Ve', kill: 'Ju Su Ma' },
  { v: '43-44', good: 'Ma Mo', bad: 'Sa Ve Su Me', yoga: 'Ma Ju', kill: 'Sa Me Ma', notes: { mars: 'A killer by rulership, but it does not kill on its own.' } },
]

/** v2-7 and v14: what the houses a planet rules say about it */
function lordship(c: ChartData, g: GrahaId): string[] {
  const r = ruled(c, g), has = (...h: number[]) => h.some((x) => r.includes(x)), out: string[] = []
  if (has(1)) out.push('The ascendant lord is specially auspicious.')
  if (has(5, 9)) out.push('A trine lord gives good results, especially for wealth.')
  if (has(7, 10)) out.push('The 7th and 10th are specially for happiness.')
  if (has(4, 7, 10) && !has(1)) out.push(natureOf(c, g) === 'benefic'
    ? 'A natural benefic ruling an angle does not give benefic results through it.'
    : has(5, 9) ? 'A natural malefic ruling an angle and a trine turns auspicious.' : 'A natural malefic ruling an angle stops being harmful, but is not made auspicious.')
  if (has(3, 6, 11)) out.push('Ruling the 3rd, 6th or 11th gives harmful results.')
  if (has(12)) out.push('The 12th lordship acts according to the planets it is with.')
  if (has(8)) {
    if (g === 'sun' || g === 'moon') out.push('8th lordship is not harmful for the Sun or Moon.')
    else {
      out.push('The 8th lordship is not auspicious.')
      if (has(3, 7, 11)) out.push('With the 3rd, 7th or 11th as well, it is specially harmful.')
      if (has(1, 5, 9)) out.push('Also ruling a trine, it gives auspicious results.')
    }
  }
  return out
}

/** Planet results (shown under Planets) */
export function ch34Planets(c: ChartData): Ch34Line[] {
  const s = SIGNS[c.lagnaIdx], sign = RASHIS[c.lagnaIdx].en, out: Ch34Line[] = []
  for (const g of SEVEN) {
    const r = ruled(c, g)
    const role = [
      ids(s.good).includes(g) && 'helps (auspicious)', ids(s.bad).includes(g) && 'works against you (malefic)',
      ids(s.neutral ?? '').includes(g) && 'neutral', ids(s.mixed ?? '').includes(g) && 'middling',
      ids(s.yoga ?? '').includes(g) && 'can give a yoga',
    ].filter(Boolean).join(', ')
    const verdict = role ? `${name(g)} for ${sign} rising: ${role}.` : `${name(g)} for ${sign} rising: no verdict by name.`
    out.push({
      id: `34-role-${g}`, verses: `${s.v}, 2-7`, formed: `${sign} is rising and ${name(g)} rules ${houses(r)}.`,
      effect: [verdict, s.notes?.[g], ...lordship(c, g)].filter(Boolean).join(' '),
    })
    if (ids(s.kill).includes(g)) out.push({ id: `34-kill-${g}`, verses: s.v, formed: `${sign} is rising.`, effect: `${name(g)} is listed as a possible giver of death (killer) for ${sign} rising.` })
  }
  const at = (g: GrahaId) => c.placements[g]
  if (c.lagnaIdx === 0) {
    const disp = RASHIS[at('jupiter').rashiIdx].lord
    if (ids(s.bad).includes(disp)) out.push({ id: '34-aries-jupiter', verses: s.v, formed: `Jupiter is in a sign of ${name(disp)}, a malefic for Aries rising.`, effect: 'Jupiter, held by a malefic, gives inauspicious results.' })
    for (const g of ['saturn', 'mercury'] as GrahaId[]) if (at(g).house === at('venus').house)
      out.push({ id: `34-aries-kill-${g}`, verses: s.v, formed: `${name(g)} is with Venus.`, effect: `${name(g)}, joined with Venus, can also act as a killer.` })
  }
  /** v16 */
  for (const n of ['rahu', 'ketu'] as GrahaId[]) {
    const with_ = SEVEN.filter((g) => at(g).house === at(n).house && ruled(c, g).length)
    out.push({
      id: `34-node-${n}`, verses: '16', formed: `${name(n)} is in house ${at(n).house}.`,
      effect: `${name(n)} gives results mainly through house ${at(n).house}, where it sits${with_.length ? `, and through the house lords with it: ${with_.map((g) => `${name(g)} (${houses(ruled(c, g))})`).join(', ')}` : ''}.`,
    })
  }
  return out
}

/** v13: one planet ruling both an angle and a trine (the ascendant alone does not count, U-34-3) */
export const yogakarakas = (c: ChartData) => SEVEN.filter((g) => { const r = ruled(c, g); return r.some((h) => [4, 7, 10].includes(h)) && r.some((h) => [5, 9].includes(h)) })

export interface RajaLink { a: GrahaId; b: GrahaId; how: string; spoiler?: GrahaId }
/** v11-12 links between an angle lord and a trine lord; `spoiler` is set when v15 stops the yoga */
export function rajaLinks(c: ChartData): RajaLink[] {
  const pl = c.placements, out: RajaLink[] = []
  const angle = SEVEN.filter((g) => ruled(c, g).some((h) => ANGLES.includes(h)))
  const trine = SEVEN.filter((g) => ruled(c, g).some((h) => TRINES.includes(h)))
  for (let i = 0; i < SEVEN.length; i++) for (let j = i + 1; j < SEVEN.length; j++) {
    const a = SEVEN[i], b = SEVEN[j]
    if (!((angle.includes(a) && trine.includes(b)) || (angle.includes(b) && trine.includes(a)))) continue
    const how = RASHIS[pl[a].rashiIdx].lord === b && RASHIS[pl[b].rashiIdx].lord === a ? 'exchange signs'
      : pl[a].house === pl[b].house && [...ANGLES, ...TRINES].includes(pl[a].house) ? `are together in house ${pl[a].house}`
      : aspects(c, a, b) && aspects(c, b, a) ? 'aspect each other' : ''
    if (how) out.push({ a, b, how, spoiler: [a, b].find((g) => ruled(c, g).some((h) => EVIL.includes(h))) })
  }
  return out
}

/** Yogas (shown under Yogas) */
export function ch34Yogas(c: ChartData): Ch34Line[] {
  const out: Ch34Line[] = [], pl = c.placements, sign = c.lagnaIdx
  const pair = (a: GrahaId, b: GrahaId) => SEVEN.indexOf(a) < SEVEN.indexOf(b) ? `${a}-${b}` : `${b}-${a}`
  const together = (a: GrahaId, b: GrahaId) => pl[a].house === pl[b].house
  for (const g of yogakarakas(c)) {
    const well = [...ANGLES, ...TRINES].includes(pl[g].house)
    out.push({ id: `34-yk-${g}`, verses: '13', formed: `${name(g)} rules ${houses(ruled(c, g))} and sits in house ${pl[g].house}.`, effect: `${name(g)} is a Yogakaraka: it rules both an angle and a trine${well ? ', and sits in an angle or trine' : ''}.` })
  }
  for (const { a, b, how, spoiler } of rajaLinks(c)) {
    const why = `${name(a)} (${houses(ruled(c, a))}) and ${name(b)} (${houses(ruled(c, b))}) ${how}.`
    out.push({ id: `34-raja-${pair(a, b)}`, verses: '11-12', formed: why, effect: `Raja yoga of ${name(a)} and ${name(b)}: royal status and fame.` })
    if (spoiler) out.push({ id: `34-v15-${pair(a, b)}`, verses: '15', formed: why, effect: `${name(spoiler)} also rules a difficult house, so the ${name(a)} and ${name(b)} link does not by itself make a Raja yoga.`, links: [{ kind: 'cancels', rule: `34-raja-${pair(a, b)}` }] })
  }
  const none: [number, GrahaId, GrahaId, string][] = [[0, 'jupiter', 'saturn', '19-22'], [2, 'jupiter', 'saturn', '25-26'], [4, 'jupiter', 'venus', '29-30']]
  for (const [s, a, b, v] of none) if (sign === s && together(a, b))
    out.push({ id: `34-none-${pair(a, b)}`, verses: v, formed: `${RASHIS[s].en} is rising and ${name(a)} is with ${name(b)}.`, effect: `For this rising sign, ${name(a)} and ${name(b)} merely being together gives no auspicious yoga.`, links: [{ kind: 'cancels', rule: `34-raja-${pair(a, b)}` }] })
  if (sign === 5 && together('mercury', 'venus'))
    out.push({ id: '34-virgo-yoga', verses: '31-32', formed: 'Virgo is rising and Venus is with Mercury.', effect: 'Venus and Mercury together produce a yoga.' })
  /** v17 */
  for (const n of GRAHA_ORDER.filter((g) => g === 'rahu' || g === 'ketu')) {
    const h = pl[n].house
    const partner = SEVEN.find((g) => {
      const r = ruled(c, g)
      return (pl[g].house === h || aspects(c, g, n)) && ((ANGLES.includes(h) && r.some((x) => TRINES.includes(x))) || (TRINES.includes(h) && r.some((x) => ANGLES.includes(x))))
    })
    if (partner) out.push({ id: `34-yk-${n}`, verses: '17', formed: `${name(n)} is in house ${h}, with or aspected by ${name(partner)} (${houses(ruled(c, partner))}).`, effect: `${name(n)} becomes a Yogakaraka.` })
  }
  return out
}

/** v2-10: general statements, not tied to a chart (shown under Reference) */
export const CH34_REFERENCE: [string, string][] = [
  ['2-7', 'Benefics ruling angles do not give benefic results; malefics ruling angles do not stay inauspicious.'],
  ['2-7', 'A trine lord gives good results; the ascendant lord, ruling an angle and a trine at once, specially so.'],
  ['2-7', 'The 5th and 9th are specially for wealth, the 7th and 10th for happiness.'],
  ['2-7', 'Lords of the 3rd, 6th and 11th give harmful results. Lords of the 8th and 12th depend on association. Within a group, strength rises in order.'],
  ['2-7', 'The 8th lord is not auspicious; worse if also ruling the 3rd, 7th or 11th, good if also ruling a trine. This does not apply to the Sun and Moon.'],
  ['2-7', 'A planet ruling a weightier house overrides the effect of one ruling a lesser house.'],
  ['8-10', 'Used in this chapter: Jupiter and Venus are benefics, the Moon moderately so, Mercury takes after its company; Sun, Saturn and Mars are malefics. The app\'s general benefic/malefic test follows Ch.3 and is separate.'],
  ['8-10', 'Rising order of benefic strength: full Moon, Mercury, Jupiter, Venus. Of malefic strength: weak Moon, Sun, Saturn, Mars.'],
]