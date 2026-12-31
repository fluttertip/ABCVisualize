// BPHS ch.8. Run with: npx tsx tests/ch8.test.ts
import { signAspects, planetRasiAspects } from '../src/bphs/calc/rasiAspects'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// the table after v3, 0 = Aries
const TABLE = [[4, 7, 10], [3, 6, 9], [5, 8, 11], [7, 10, 1], [6, 9, 0], [8, 11, 2], [10, 1, 4], [9, 0, 3], [11, 2, 5], [1, 4, 7], [0, 3, 6], [2, 5, 8]]
TABLE.forEach((want, s) => ok([...signAspects(s)].sort().join() === [...want].sort().join(), `sign ${s}`))
// aspects are mutual
for (let s = 0; s < 12; s++) ok(signAspects(s).every((t) => signAspects(t).includes(s)), `mutual ${s}`)

const ids = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']
const at: Record<string, number> = { sun: 0, moon: 4, mars: 1 }
const chart = { placements: Object.fromEntries(ids.map((id) => [id, { rashiIdx: at[id] ?? 1 }])) } as any
ok(planetRasiAspects(chart, 'sun').join() === 'moon', 'Aries sees Leo, not Taurus')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch8')