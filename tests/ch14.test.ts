// tests/ch14.test.ts
// BPHS ch.14. Run with: npx tsx tests/ch14.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH14_ADVERSE, CH14_COBORN, CH14_GENERAL, CH14_SEX } from '../src/bphs/rules/ch14'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// `at` = sign index per planet; unnamed planets sit in Virgo.
const chart = (at: Record<string, number>, lagna = 0, dignity: Record<string, string> = {}) => ({
  lagnaIdx: lagna, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const s = at[id] ?? 5
    return [id, { rashiIdx: s, degInSign: 3, house: ((s - lagna + 12) % 12) + 1, lon: s * 30 + 3, combust: false, dignity: { label: dignity[id] ?? 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules = CH14_COBORN) => houseContext(c).match(rules).map((r) => r.id)

// Aries: 3rd sign Gemini, 3rd lord Mercury, 12th lord Jupiter
ok(ids(chart({ mercury: 2, mars: 2 }), CH14_GENERAL).includes('14-v2'), 'v2 both in the 3rd')
ok(ids(chart({ mercury: 7, mars: 7 })).includes('14-v5-loss'), 'v5 in the 8th')
ok(ids(chart({ mercury: 7, mars: 7 }), CH14_GENERAL).includes('14-v3'), 'v3 in a malefic sign (Scorpio)')
ok(!ids(chart({ mercury: 1, mars: 1, sun: 5, saturn: 5 }), CH14_GENERAL).includes('14-v3'), 'v3: Mars itself is not the third malefic')
ok(ids(chart({ mars: 0, rahu: 0 }, 0, { mercury: 'Debilitated' })).includes('14-v7-loss'), 'v8')
ok(ids(chart({ mars: 8, jupiter: 8, moon: 2 })).includes('14-v12-seven'), 'v12')
ok(ids(chart({ moon: 2, venus: 8 })).includes('14-v13-sisters'), 'Moon alone, Venus aspects')
ok(!ids(chart({ moon: 2, venus: 8, sun: 2 })).includes('14-v13-sisters'), 'Moon not alone')
ok(ids(chart({}), CH14_SEX).includes('14-v4-sign-m'), 'Gemini is male')
ok(ids(chart({ saturn: 2 }), CH14_ADVERSE).includes('14-v14-saturn'), 'v14')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch14')