// tests/ch13.test.ts
// BPHS ch.13. Run with: npx tsx tests/ch13.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { CH13_EYES, CH13_SPEECH, CH13_WEALTH } from '../src/bphs/rules/ch13'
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
const ids = (c: any, rules = CH13_WEALTH, ratios = {}) => houseContext(c, ratios).match(rules.filter((r) => r.id !== '13-v11-ease')).map((r) => r.id)

// Aries: 2nd lord Venus, 11th lord Saturn
ok(ids(chart({ venus: 10, saturn: 1 })).includes('13-v4-exchange'), 'exchange')
ok(ids(chart({ venus: 3, saturn: 3 })).includes('13-v4-join'), 'joined in an angle')
ok(ids(chart({ venus: 3, saturn: 7 })).includes('13-v5'), '11th lord in a trine from the 2nd lord')
const poor = ids(chart({ venus: 5, saturn: 7, mars: 1 }))
ok(poor.includes('13-v1-evil') && poor.includes('13-v6-penniless'), 'v6')
ok(ids(chart({ venus: 5, saturn: 7, mars: 10, rahu: 1 })).includes('13-v8-penalty'), 'v8')

// v3: Scorpio ascendant, Jupiter rules the 2nd (Sagittarius)
ok(ids(chart({ jupiter: 8 }, 7)).includes('13-v3-own'), 'Jupiter in own 2nd')
ok(!ids(chart({ jupiter: 8 }, 0)).includes('13-v3-own'), 'Jupiter not the 2nd lord')
ok(ids(chart({ jupiter: 4, mars: 4 })).includes('13-v3-mars'), 'Jupiter with Mars')

// Leo: Mercury rules both 2nd and 11th, so there is no exchange
ok(!ids(chart({ mercury: 2 }, 4)).some((i) => i.startsWith('13-v4')), 'one lord for both')

ok(ids(chart({ venus: 1 }, 0, { venus: 'Own sign' })).includes('13-v10-fame'), 'v10')
ok(ids(chart({ venus: 1 }), CH13_EYES, { venus: 1.1 }).includes('13-v12-fine'), 'strong 2nd lord')
ok(ids(chart({ venus: 7 }), CH13_EYES).includes('13-v12-trouble'), '2nd lord in the 8th')

// v13: Aries, 2nd lord Venus in Taurus with Saturn
ok(ids(chart({ venus: 1, saturn: 1 }), CH13_SPEECH).includes('13-v13-tales'), 'v13')
ok(!ids(chart({ venus: 5, saturn: 1 }), CH13_SPEECH).includes('13-v13-tales'), 'v13 needs the lord with a malefic')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch13')