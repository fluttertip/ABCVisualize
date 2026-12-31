// BPHS ch.11. Run with: npx tsx tests/ch11.test.ts
import { judgeHouse } from '../src/bphs/calc/houseJudge'
import { HOUSE_TOPICS } from '../src/bphs/rules/ch11'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

ok(HOUSE_TOPICS.length === 12 && HOUSE_TOPICS.every((t, i) => t.house === i + 1 && t.verses === String(i + 2)), 'topics v2-13')

// Aries ascendant. `at` = [sign index, degree] per planet; unnamed planets sit in Gemini at 3 degrees.
const chart = (at: Record<string, [number, number]>, dignity: Record<string, string> = {}) => ({
  lagnaIdx: 0, frame: 'sidereal', ayanamsa: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const [s, d] = at[id] ?? [2, 3]
    return [id, { rashiIdx: s, degInSign: d, house: s + 1, lon: s * 30 + d, combust: false, dignity: { label: dignity[id] ?? 'Neutral sign' } }]
  })),
}) as any
const keys = (c: any, h: number) => { const j = judgeHouse(c, h); return [...j.good, ...j.bad].map((r) => r.id.replace(`11-H${h}-`, '')) }

// 1st lord Mars: 9 degrees of Capricorn (even sign, so Vriddha), in the 10th, exalted
const a = chart({ mars: [9, 9], jupiter: [0, 5] }, { mars: 'Exalted' })
const k = keys(a, 1)
ok(k.includes('benefic-in'), 'benefic in the 1st')
ok(k.includes('tenth') && k.includes('awake'), 'lord in 10th and awake')
ok(k.includes('old'), 'even sign 9 degrees is Vriddha')
ok(!k.includes('unseen'), 'Mars aspects Aries by its 4th aspect')
ok(judgeHouse(a, 1).standing === 'both', 'both sides reported')

// 1st lord Mars at 13 degrees Taurus (even sign: Yuva), with Saturn
const b = keys(chart({ mars: [1, 13], saturn: [1, 2] }), 1)
ok(b.includes('young') && b.includes('malefic') && b.includes('evil-lord'), 'young, with Saturn (11th lord)')
ok(b.includes('unseen'), 'Mars in Taurus does not reach Aries')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch11')