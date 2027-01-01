// tests/ch18.test.ts
// BPHS ch.18. Run with: npx tsx tests/ch18.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH18_LOSS, CH18_MARRIAGE, CH18_NUMBER, CH18_TIMING } from '../src/bphs/rules/ch18'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// Aries ascendant (7th lord Venus). `at` = sign index; unnamed planets sit in Gemini.
const chart = (at: Record<string, number>) => ({
  lagnaIdx: 0, lagnaLon: 3, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const s = at[id] ?? 2
    return [id, { rashiIdx: s, degInSign: 3, house: s + 1, lon: s * 30 + 3, combust: false, dignity: { label: 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules = CH18_MARRIAGE) => houseContext(c).match(rules).map((r) => r.id)

ok(ids(chart({ venus: 11 })).includes('18-v1-happy'), 'exalted 7th lord')
ok(!ids(chart({ venus: 11 })).includes('18-v2-sick'), 'v2 excepts exaltation')
ok(ids(chart({ venus: 7 })).includes('18-v2-sick'), '7th lord in the 8th')
ok(ids(chart({ venus: 6, mars: 6 }), CH18_NUMBER).includes('18-v20-three'), 'Mars and Venus in the 7th')
ok(ids(chart({ venus: 1, mars: 1 }), CH18_TIMING).includes('18-v30'), 'v30')
ok(ids(chart({ rahu: 1, mars: 6 }), CH18_LOSS).includes('18-v37'), 'v37')
ok(ids(chart({ mars: 5, rahu: 6, saturn: 7 }), CH18_LOSS).includes('18-v42'), 'v42')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch18')