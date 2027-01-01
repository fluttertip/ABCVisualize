// tests/ch17.test.ts
// BPHS ch.17. Run with: npx tsx tests/ch17.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH17_RELATIVES, CH17_SELF, CH17_SKIN, CH17_TIMING, CH17_ULCERS, CH17_YEARS, diseasesIn } from '../src/bphs/rules/ch17'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// Aries ascendant (6th lord Mercury, 8th lord Mars). `at` = sign index; unnamed planets sit in Gemini.
const chart = (at: Record<string, number>) => ({
  lagnaIdx: 0, lagnaLon: 3, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const s = at[id] ?? 2
    return [id, { rashiIdx: s, degInSign: 3, house: s + 1, lon: s * 30 + 3, combust: false, dignity: { label: 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules: any[], mandiSign?: number) => houseContext(c, {}, 'lagna', { mandiSign }).match(rules).map((r) => r.id)

ok(ids(chart({ mercury: 5 }), CH17_ULCERS).includes('17-v2'), '6th lord in the 6th')
ok(ids(chart({ sun: 7 }), CH17_SELF).includes('17-self-sun'), 'Sun in the 8th')
ok(ids(chart({ moon: 7 }), CH17_RELATIVES).includes('17-rel-4-moon'), 'mother: Moon in the 8th')
ok(ids(chart({ mercury: 0, mars: 0, sun: 0 }), diseasesIn(1)).includes('17-v9-1-sun'), '6th, 8th lords and Sun rising')
ok(ids(chart({ moon: 0, rahu: 0 }), CH17_SKIN).includes('17-v7-white'), 'Moon and Rahu rising')
ok(ids(chart({ mars: 5, mercury: 7 }), CH17_TIMING).includes('17-v14-fever'), 'v14')
ok(ids(chart({ saturn: 7, mars: 6 }), CH17_YEARS).includes('17-v24-pox'), 'v24')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch17')