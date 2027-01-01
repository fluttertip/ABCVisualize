// tests/ch19.test.ts
// BPHS ch.19. Run with: npx tsx tests/ch19.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH19_LONG, CH19_SHORT } from '../src/bphs/rules/ch19'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// Aries ascendant (lords: 1 and 8 Mars, 6 Mercury, 10 Saturn, 12 Jupiter). `at` = sign index; unnamed planets sit in Gemini.
const chart = (at: Record<string, number>) => ({
  lagnaIdx: 0, lagnaLon: 3, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const s = at[id] ?? 2
    return [id, { rashiIdx: s, degInSign: 3, house: s + 1, lon: s * 30 + 3, combust: false, dignity: { label: 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules = CH19_LONG) => houseContext(c).match(rules).map((r) => r.id)

ok(ids(chart({ mars: 3 })).includes('19-v1'), '8th lord in an angle')
ok(ids(chart({ mercury: 11 })).includes('19-v4-a'), '6th lord in the 12th')
ok(ids(chart({ mercury: 0, jupiter: 7 })).includes('19-v4-c'), 'v4 third form')
ok(ids(chart({ mars: 7, saturn: 7 }), CH19_SHORT).includes('19-v2'), '8th lord in the 8th with a malefic')
ok(ids(chart({ saturn: 7, mars: 7 }), CH19_SHORT).includes('19-v3-saturn'), 'Saturn in the 8th')
ok(!ids(chart({ mars: 7, sun: 5, saturn: 5, rahu: 5, ketu: 11, moon: 5, mercury: 5 }), CH19_SHORT).includes('19-v2'), 'alone in the 8th')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch19')