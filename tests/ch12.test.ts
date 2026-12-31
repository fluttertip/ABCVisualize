// BPHS ch.12. Run with: npx tsx tests/ch12.test.ts
import { houseContext } from '../src/bphs/houseConditions'
import { bodyMarks, limbOf, sideOf } from '../src/bphs/calc/bodyMap'
import { CH12_BIRTH, CH12_BODY, CH12_HEALTH } from '../src/bphs/rules/ch12'
import { GRAHA_ORDER, GrahaId } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// Aries ascendant at 15 degrees. `at` = [sign index, degree]; unnamed planets sit in Gemini at 3 degrees.
const chart = (at: Record<string, [number, number]>) => ({
  lagnaIdx: 0, lagnaLon: 15, lagnaDeg: 15, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const [s, d] = at[id] ?? [2, 3]
    return [id, { rashiIdx: s, degInSign: d, house: s + 1, lon: s * 30 + d, combust: false, dignity: { label: 'Neutral sign' } }]
  })),
}) as any
const ids = (c: any, rules = CH12_BODY, ratios = {}, from: 'lagna' | 'moon' = 'lagna') => houseContext(c, ratios, from).match(rules).map((r) => r.id)

// 1st lord Mars in the 8th
ok(ids(chart({ mars: [7, 5] })).includes('12-v1-less'), 'lord in 8th')
ok(ids(chart({ mars: [3, 5] })).includes('12-v1-angle'), 'lord in an angle')

// v3: Saturn in the 1st with no benefic aspect (Jupiter in Gemini does not aspect Aries)
ok(ids(chart({ saturn: [0, 2] }), CH12_HEALTH).includes('12-v3-asc'), 'v3 ascendant')
ok(!ids(chart({ saturn: [0, 2], jupiter: [6, 2] }), CH12_HEALTH).includes('12-v3-asc'), 'v3 blocked by benefic aspect')

// v8 and v10
ok(ids(chart({ mars: [0, 5] }), CH12_BIRTH).includes('12-v8-coil'), 'coil')
ok(ids(chart({ sun: [5, 1], moon: [5, 2] }), CH12_BIRTH).includes('12-v10-mothers'), 'same navamsa')
ok(!ids(chart({ sun: [5, 1], moon: [5, 20] }), CH12_BIRTH).includes('12-v10-mothers'), 'different navamsa')

// v9: Sun in Leo, the rest strong in dual signs
const strong = Object.fromEntries(GRAHA_ORDER.map((id) => [id, 1.2])) as Record<GrahaId, number>
const twin = chart({ sun: [4, 5], moon: [2, 1], mars: [5, 1], mercury: [8, 1], jupiter: [11, 1], venus: [2, 9], saturn: [5, 9] })
ok(ids(twin, CH12_BIRTH, strong).includes('12-v9-twin'), 'twins')
ok(!ids(twin, CH12_BIRTH).includes('12-v9-twin'), 'twins need strength')

// v11: Moon in Cancer, so the Moon is its own "ascendant lord"; the Moon is not counted as a benefic in that house
ok(ids(chart({ moon: [3, 5] }), CH12_BODY, {}, 'moon').includes('12-v1-angle'), 'from Moon: lord in 1st')
ok(!ids(chart({ moon: [3, 5] }), CH12_BODY, {}, 'moon').includes('12-v4-fair'), 'from Moon: Moon not an occupant')

// v12-15
ok(limbOf(0, 2) === 'eye' && limbOf(0, 12) === 'eye' && limbOf(1, 8) === 'stomach' && limbOf(2, 7) === 'foot', 'limbs')
ok(sideOf(15, 10) === 'left' && sideOf(15, 20) === 'right' && sideOf(15, 45) === 'right' && sideOf(15, 300) === 'left', 'sides')
ok(bodyMarks(chart({ saturn: [1, 2] })).find((m) => m.id === 'saturn')?.limb === 'shoulder', 'saturn mark')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch12')