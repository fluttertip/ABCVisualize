// BPHS ch.43. Uses the book's worked example (born 21.5.1944) where the app's choices agree with it.
import { span } from '../src/bphs/calc/longevity'
import { pairLongevity } from '../src/bphs/calc/pairLongevity'
import { yogaMatcher } from '../src/bphs/yogaConditions'
import { CH43_YOGAS } from '../src/bphs/rules/ch43Yogas'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const near = (got: number, want: number, label: string) => ok(Math.abs(got - want) < 0.002, `${label}: got ${got.toFixed(4)}, want ${want}`)

// a hand-built chart from sidereal longitudes (no ephemeris needed)
const chart = (lagnaLon: number, lons: Record<string, number>, combust: string[] = []) => {
  const lagnaIdx = Math.floor(lagnaLon / 30)
  const placements = Object.fromEntries(Object.entries(lons).map(([id, lon]) => {
    const rashiIdx = Math.floor(lon / 30)
    return [id, { id, lon, rashiIdx, house: ((rashiIdx - lagnaIdx + 12) % 12) + 1, combust: combust.includes(id), retro: false, dignity: { label: '' } }]
  }))
  return { lagnaLon, lagnaIdx, frame: 'sidereal', ayanamsa: 23.2, audit: { lst: 0, epsDeg: 23.44 }, placements } as any
}

const book = chart(210.8094, { sun: 37.205, moon: 27.5961, mars: 96.3128, mercury: 14.9036, jupiter: 116.1203, venus: 27.2972, saturn: 63.1614 }, ['moon'])
const ratios = { sun: 1.5, moon: 1.2, venus: 1.1, mars: 1, mercury: 1, jupiter: 1, saturn: 1 }

// Pindayu: basic years are the book's own figures
const pinda = span(book, ratios, 'pinda')
const line = (id: string) => pinda.lines.find((l) => l.id === id)!
const basic: [string, number][] = [['sun', 17.5642], ['moon', 24.6247], ['mars', 8.4036], ['mercury', 6.9968], ['jupiter', 14.12], ['venus', 19.2327], ['saturn', 12.3979]]
basic.forEach(([id, want]) => near(line(id).basic, want, `basic ${id}`))
near(pinda.lagna.years, 3.2428, 'ascendant years (v14-15)')
// net: Sun and Moon match the book; Mars, Jupiter and Saturn use the verse's flat share (U-041)
const net: [string, number][] = [['sun', 11.7095], ['moon', 12.3124], ['mars', 6.3027], ['mercury', 6.9968], ['jupiter', 11.7667], ['venus', 19.2327], ['saturn', 9.9183]]
net.forEach(([id, want]) => near(line(id).net, want, `net ${id}`))
near(pinda.total, 81.4819, 'Pindayu total')

// Amsayu: the ascendant gives its navamsas from Aries, twelves removed
near(span(book, ratios, 'amsa').lagna.years, 3.2428, 'Amsayu ascendant')

// three pairs (v33-50); Hora Lagna taken from the book: Taurus 20°32'12"
const p = pairLongevity(book, 50.5367)
ok(p.pairs.map((x) => x.result).join() === 'long,short,short', 'pair results')
ok(p.chosen === 'short' && p.agreeing === 2 && p.years === 36, 'two short pairs give 36')
near(p.net, 20.3689, 'v45 full at start')
near(p.other, 15.6311, 'the other direction')
ok(p.finalClass === 'very short', 'v47 Saturn lowers the class')

// yogas: Cancer ascendant, houses given per planet
const byHouse = (lagna: number, houses: Record<string, number>) =>
  chart(lagna * 30 + 15, Object.fromEntries(Object.entries(houses).map(([id, h]) => [id, ((lagna + h - 1) % 12) * 30 + 15])))
const verses = (c: any) => yogaMatcher(c, {})(CH43_YOGAS).map((y) => y.verses)
const v55 = { jupiter: 1, moon: 1, venus: 4, mercury: 7, sun: 3, mars: 6, saturn: 11 }
ok(verses(byHouse(3, v55)).includes('55'), 'v55 present')
ok(!verses(byHouse(3, { ...v55, saturn: 2 })).includes('55'), 'v55 broken by Saturn in the 2nd')
ok(!verses(byHouse(4, v55)).includes('55'), 'v55 needs Cancer rising')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch43')