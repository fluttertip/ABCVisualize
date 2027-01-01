// tests/ch16.test.ts
// BPHS ch.16. Run with: npx tsx tests/ch16.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH16_CHILDREN, CH16_HARSH, CH16_NUMBER, CH16_TIMING } from '../src/bphs/rules/ch16'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// Aries ascendant (5th lord Sun). `at` = sign index per planet; unnamed planets sit in Gemini at 3 degrees.
const chart = (at: Record<string, number>, dignity: Record<string, string> = {}) => ({
  lagnaIdx: 0, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const s = at[id] ?? 2
    return [id, { rashiIdx: s, degInSign: 3, house: s + 1, lon: s * 30 + 3, combust: false, dignity: { label: dignity[id] ?? 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules = CH16_CHILDREN, mandiSign?: number) => houseContext(c, {}, 'lagna', { mandiSign }).match(rules).map((r) => r.id)

ok(ids(chart({ sun: 5 })).includes('16-v2-none'), '5th lord in the 6th')
ok(ids(chart({ sun: 8 })).includes('16-v16-yes'), '5th lord in the 9th')
ok(ids(chart({ sun: 3, jupiter: 3 }), CH16_TIMING).includes('16-v19'), 'v19')
ok(ids(chart({ saturn: 8, sun: 4 }), CH16_NUMBER).includes('16-n7-twins'), 'seven sons')
ok(ids(chart({ mars: 0 }, { mars: 'Debilitated' }), CH16_HARSH, 0).includes('16-v23-grief'), 'Mandi rising')
ok(!ids(chart({ mars: 0 }, { mars: 'Debilitated' }), CH16_HARSH).includes('16-v23-grief'), 'no Mandi given')
ok(ids(chart({ moon: 7, jupiter: 2, saturn: 7 }), CH16_HARSH).includes('16-v15-birth'), 'v15 with Saturn on the Moon')
ok(ids(chart({ moon: 7, jupiter: 2 }), CH16_HARSH).includes('16-v15-birth') === false, 'v15 needs a malefic')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch16')