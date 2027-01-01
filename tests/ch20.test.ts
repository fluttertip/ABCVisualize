// tests/ch20.test.ts
// BPHS ch.20. Run with: npx tsx tests/ch20.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH20_FATHER, CH20_FORTUNE, CH20_HARSH } from '../src/bphs/rules/ch20'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// Aries ascendant (lords: 1 Mars, 2 Venus, 8 Mars, 9 Jupiter). `at` = sign index; unnamed planets sit in Gemini.
const chart = (at: Record<string, number>, dignity: Record<string, string> = {}) => ({
  lagnaIdx: 0, lagnaLon: 3, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const s = at[id] ?? 2
    return [id, { rashiIdx: s, degInSign: 3, house: s + 1, lon: s * 30 + 3, combust: false, dignity: { label: dignity[id] ?? 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules = CH20_FORTUNE) => houseContext(c).match(rules).map((r) => r.id)

ok(ids(chart({ jupiter: 1, venus: 8 })).includes('20-v10'), '2nd and 9th lords exchange')
ok(ids(chart({ jupiter: 9, mars: 11 }, { jupiter: 'Debilitated' }), CH20_FATHER).includes('20-v4'), 'poor father')
ok(ids(chart({ sun: 7, mars: 8 }), CH20_HARSH).includes('20-f2'), 'Sun in 8th, 8th lord in 9th')
ok(ids(chart({ jupiter: 9, saturn: 8 }, { jupiter: 'Debilitated' }), CH20_HARSH).includes('20-f12'), 'depositor in the 9th')
ok(!ids(chart({ jupiter: 9 }, { jupiter: 'Debilitated' }), CH20_HARSH).includes('20-f12'), 'depositor elsewhere')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch20')