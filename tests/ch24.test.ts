// tests/ch24.test.ts
// BPHS ch.24. Run with: npx tsx tests/ch24.test.ts
import { CH24 } from '../src/bphs/rules/ch24'
import { match } from '../src/bphs/engine'
import { lordFactsOf } from '../src/bphs/facts'
import { lordReport } from '../src/bphs/lordReport'
import { RASHIS } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const IDS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']

// every lord in every house, and every verse 1-144, has a rule
for (let l = 1; l <= 12; l++) for (let h = 1; h <= 12; h++) {
  const own = CH24.filter((r) => r.group === `L${l}` && r.name === `Lord of ${l} in ${h}`)
  ok(own.length > 0 && own.every((r) => r.verses === String((l - 1) * 12 + h)), `L${l}H${h}`)
}
ok(new Set(CH24.map((r) => r.id)).size === CH24.length, 'duplicate ids')

// `at` gives each planet's house; sign = house (Aries ascendant when lagna = 0)
const chart = (at: (id: string) => number, lagna = 0, dignity = '') => ({ lagnaIdx: lagna, placements: Object.fromEntries(IDS.map((id) => [id, { house: at(id), rashiIdx: (lagna + at(id) - 1) % 12, dignity: { label: dignity } }])) }) as any
const ids = (c: any, ratios = {}) => match(CH24, lordFactsOf(c, ratios)).map((r) => r.id)
const all = (h: number, d = '') => chart(() => h, 0, d)

ok(ids(all(4, 'Exalted')).includes('24-L2H4-1'), 'v16 king')
ok(!ids(all(4)).includes('24-L2H4-1'), 'v16 needs exaltation')
ok(!ids(all(12)).includes('24-L1H12'), 'v12 blocked by benefic')

// v18: "with" only. Aries: 2nd lord Venus in the 6th
const v18 = (other: string, house: number) => ids(chart((id) => (id === 'venus' ? 6 : id === other ? house : 2)))
ok(v18('jupiter', 6).includes('24-L2H6'), 'v18 benefic with lord')
ok(!v18('jupiter', 12).includes('24-L2H6') && !v18('jupiter', 12).includes('24-L2H6-1'), 'v18 aspect alone does nothing')
ok(v18('mars', 6).includes('24-L2H6-1'), 'v18 malefic with lord')

// Rahu and Ketu are malefics (U-024): their company counts, their position elsewhere does not
const node = (id: 'rahu' | 'ketu', house: number) => {
  const c = chart((g) => (g === 'venus' ? 6 : 2))
  c.placements[id] = { house, rashiIdx: house - 1, dignity: { label: '' } }
  return ids(c)
}
ok(node('rahu', 6).includes('24-L2H6-1'), 'v18 Rahu with the lord')
ok(node('ketu', 6).includes('24-L2H6-1'), 'v18 Ketu with the lord')
ok(!node('rahu', 12).includes('24-L2H6-1'), 'v18 Rahu opposite does not count')

// v92: strength decides. Aries: 8th lord Mars in the 8th
ok(ids(all(8), { mars: 1.2 }).includes('24-L8H8'), 'v92 strong')
ok(ids(all(8), { mars: 0.8 }).includes('24-L8H8-1'), 'v92 weak')

// v145-148 grouping, all 12 ascendants
for (let lagna = 0; lagna < 12; lagna++) {
  const c = chart(() => 5, lagna)
  const rep = lordReport(lagna, () => 5, match(CH24, lordFactsOf(c)))
  ok(rep.length === 7, `7 planets, lagna ${lagna}`)
  ok(rep.flatMap((g) => g.houses).length === 12, `12 houses, lagna ${lagna}`)
  ok(rep.every((g) => g.houses.every((h) => RASHIS[(lagna + h - 1) % 12].lord === g.planet)), `lordship, lagna ${lagna}`)
  ok(rep.every((g) => g.houses.every((h) => g.silent.includes(h) !== g.lines.some((r) => r.group === `L${h}`))), `lines or silent, lagna ${lagna}`)
}

if (fail.length) throw new Error(fail.join('; '))
console.log('ok', CH24.length, 'rules')