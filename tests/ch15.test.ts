// tests/ch15.test.ts
// BPHS ch.15. Run with: npx tsx tests/ch15.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH15_COMFORTS, CH15_PEOPLE, CH15_VEHICLES } from '../src/bphs/rules/ch15'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// `at` = sign index per planet; unnamed planets sit in Gemini.
const chart = (at: Record<string, number>, lagna = 0, dignity: Record<string, string> = {}) => ({
  lagnaIdx: lagna, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const s = at[id] ?? 2
    return [id, { rashiIdx: s, degInSign: 3, house: ((s - lagna + 12) % 12) + 1, lon: s * 30 + 3, combust: false, dignity: { label: dignity[id] ?? 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules = CH15_COMFORTS) => houseContext(c).match(rules).map((r) => r.id)

// Aries: lords 1 Mars, 4 Moon, 5 Sun, 10 Saturn, 11 Saturn
ok(ids(chart({ sun: 0 }, 0, { sun: 'Exalted' })).includes('15-v3'), 'v3')
ok(ids(chart({ moon: 3, saturn: 3 })).includes('15-v4'), 'v4')
ok(ids(chart({ sun: 3, moon: 8, saturn: 8, mars: 10 })).includes('15-v8'), 'v8')
ok(ids(chart({ moon: 5, mars: 5 }), CH15_PEOPLE).includes('15-v9'), 'v9 in the 6th')
ok(ids(chart({ moon: 10, saturn: 3 }), CH15_VEHICLES).includes('15-v13-exchange'), 'exchange')
ok(ids(chart({ saturn: 3 }), CH15_VEHICLES).includes('15-v14-bad'), 'malefic in the 4th')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch15')