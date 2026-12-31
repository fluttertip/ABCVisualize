// BPHS ch.6. Run with: npx tsx tests/ch6.test.ts
import { vargaPos } from '../src/lib/vargas'
import { partName, goodSign } from '../src/bphs/calc/vargaGrades'
import * as V from '../src/bphs/rules/ch6'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const at = (sign: number, deg: number) => sign * 30 + deg
const sign = (s: number, deg: number, n: number) => vargaPos(at(s, deg), n).sign
const name = (s: number, deg: number, n: number) => partName(at(s, deg), n)!.name

// list lengths
ok(V.D60_NAMES.length === 60, '60 names')
ok(V.D20_ODD.length === 20 && V.D20_EVEN.length === 20, '20 + 20')
ok(V.D27_DEITIES.length === 27, '27')
ok(V.VARGA_GROUPS.map((g) => g.divisions.length).join() === '6,7,10,16', 'group sizes')
ok(V.VARGA_GROUPS.every((g) => g.grades.length === g.divisions.length - 1), 'a grade for every count from 2')

// verse starting signs (0 = Aries)
ok(sign(0, 1, 2) === 4 && sign(1, 1, 2) === 3, 'v5-6 hora')
ok(sign(0, 11, 3) === 4 && sign(0, 21, 3) === 8, 'v7-8')
ok(sign(1, 1, 7) === 7, 'v10-11 even from 7th')
ok(sign(1, 1, 9) === 9 && sign(2, 1, 9) === 6, 'v12')
ok(sign(1, 1, 10) === 9, 'v13-14')
ok(sign(1, 1, 16) === 4 && sign(2, 1, 20) === 4, 'v16, v17-21')
ok(sign(1, 1, 24) === 3 && sign(3, 1, 27) === 9, 'v22-26')
ok(sign(1, 6, 30) === 5, 'v27-28 even sign second part')
ok(sign(1, 0.1, 40) === 6 && sign(2, 0.1, 45) === 8, 'v29-32')
// v33 example: Venus at 13°25' Capricorn gives Pisces
ok(sign(9, 13 + 25 / 60, 60) === 11, 'v33 example')

// names
ok(name(0, 0.1, 7) === 'Kshara' && name(1, 0.1, 7) === 'Suddha Jala', 'D7 reversed')
ok(name(2, 0.1, 9) === 'Rakshasa' && name(2, 4, 9) === 'Manushya', 'D9 dual order')
ok(name(1, 0.1, 30) === 'Varuna', 'D30 even')
ok(name(1, 0.1, 60) === 'Chandrarekha', 'D60 even reversed')

ok(goodSign('sun', 0, []).strict, 'exalted')
ok(!goodSign('sun', 1, []).good && goodSign('sun', 1, ['venus']).good, 'Arudha lord sign')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch6')