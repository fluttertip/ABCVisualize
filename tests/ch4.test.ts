// BPHS ch.4. Run with: npx tsx tests/ch4.test.ts
import { RASHIS } from '../src/lib/constants'
import { SIGN_INFO, signClass } from '../src/bphs/rules/ch4'
import { nisheka } from '../src/bphs/calc/nisheka'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const near = (got: number, want: number, label: string) => ok(Math.abs(got - want) < 0.001, `${label}: got ${got}, want ${want}`)
const dms = (d: number, m: number, s: number) => d + m / 60 + s / 3600

ok(SIGN_INFO.length === 12, 'twelve signs')
RASHIS.forEach((r, i) => ok(r.style === signClass(i).quality, `quality of ${r.en}`))
ok(RASHIS.map((r) => r.lord).join() === 'mars,venus,mercury,moon,sun,mercury,venus,mars,jupiter,saturn,saturn,jupiter', 'sign lords')

// v25-30: the book's example. The lord's exact longitude is not printed, only that it is in the invisible half.
const input = { saturnLon: dms(202, 45, 38), gulikaLon: dms(208, 32, 6), ascCusp: dms(182, 23, 6), ninthCusp: dms(64, 3, 13), lagnaLordLon: dms(212, 0, 0), moonDegInSign: dms(14, 17, 0) }
const n = nisheka(input)
near(n.a, dms(5, 46, 28), 'A')
near(n.b, dms(241, 40, 7), 'B')
near(n.days, dms(261, 43, 35), 'total')
near(nisheka({ ...input, lagnaLordLon: 10 }).c, 0, 'visible half: no Moon degrees')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch4')
