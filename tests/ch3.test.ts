// BPHS ch.3. Run with: npx tsx tests/ch3.test.ts
import { GRAHAS, GrahaId, RASHIS } from '../src/lib/constants'
import { ch3Nature, degreeStatus, goodShare, kalavelaPart, pranapada } from '../src/bphs/calc/basics'
import { EXALT_DEGREE, MOOLATRIKONA } from '../src/bphs/rules/ch3'
import { DEEP_EXALT } from '../src/bphs/rules/ch43'
import { sunUpagrahas } from '../src/lib/classical'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const near = (got: number, want: number, label: string) => ok(Math.abs(got - want) < 0.001, `${label}: got ${got}, want ${want}`)
const SEVEN: GrahaId[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']

// v49-50 and v55: the constants must follow from the verse rule
SEVEN.forEach((id) => {
  near(GRAHAS[id].exalted * 30 + EXALT_DEGREE[id]!, DEEP_EXALT[id]!, `deep exaltation ${id}`)
  ok(GRAHAS[id].debilitated === (GRAHAS[id].exalted + 6) % 12, `fall ${id}`)
  const mt = MOOLATRIKONA[id]![0]
  const lords = (offs: number[]) => offs.map((n) => RASHIS[(mt + n - 1) % 12].lord)
  const good = new Set([...lords([2, 4, 5, 8, 9, 12]), RASHIS[GRAHAS[id].exalted].lord])
  const bad = new Set(lords([3, 6, 7, 10, 11]))
  SEVEN.filter((o) => o !== id).forEach((o) => {
    const want = good.has(o) && !bad.has(o) ? 'friend' : bad.has(o) && !good.has(o) ? 'enemy' : 'neutral'
    const got = GRAHAS[id].friends.includes(o) ? 'friend' : GRAHAS[id].enemies.includes(o) ? 'enemy' : 'neutral'
    ok(got === want, `relation ${id} to ${o}: got ${got}, want ${want}`)
  })
})

// v51-54 degree splits
ok(degreeStatus('moon', 1, 2) === 'Exalted', 'Moon 2 Taurus')
ok(degreeStatus('moon', 1, 10) === 'Moolatrikona', 'Moon 10 Taurus')
ok(degreeStatus('mercury', 5, 10) === 'Exalted', 'Mercury 10 Virgo')
ok(degreeStatus('mercury', 5, 17) === 'Moolatrikona', 'Mercury 17 Virgo')
ok(degreeStatus('mercury', 5, 25) === 'Own sign', 'Mercury 25 Virgo')
ok(degreeStatus('sun', 4, 25) === 'Own sign', 'Sun 25 Leo')
near(goodShare('Moolatrikona'), 0.75, 'v59 share')

// v11
const chart = (lons: Partial<Record<GrahaId, number>>) => ({
  placements: Object.fromEntries(Object.entries(lons).map(([id, lon]) => [id, { lon, rashiIdx: Math.floor((lon as number) / 30) }])),
}) as any
const base = { sun: 0, moon: 90, mars: 100, mercury: 200, jupiter: 220, venus: 250, saturn: 280, rahu: 310, ketu: 130 }
ok(ch3Nature(chart(base), 'moon').nature === 'benefic', 'waxing Moon')
ok(ch3Nature(chart({ ...base, moon: 270 }), 'moon').nature === 'malefic', 'waning Moon')
ok(ch3Nature(chart(base), 'mercury').nature === 'benefic', 'Mercury alone')
ok(ch3Nature(chart({ ...base, mercury: 101 }), 'mercury').nature === 'malefic', 'Mercury with Mars')

// v61-64 with the Sun at 10 Taurus (the verse's order; the translator's example differs at Vyatipata)
const u = sunUpagrahas(chart({ sun: 40 }))
near(u[0].lon, 173 + 1 / 3, 'Dhuma')
near(u[1].lon, 186 + 2 / 3, 'Vyatipata')
near(u[4].lon, 10, 'Upaketu = Sun - 30')

// v66-69: Sunday day, Saturn gets the 7th part; Sunday night starts from Jupiter
ok(kalavelaPart(0, true, 6) === 6, 'Sunday day Gulika')
ok(kalavelaPart(0, false, 4) === 0, 'Sunday night starts with Jupiter')
ok(kalavelaPart(0, false, 6) === 2, 'Sunday night Gulika')

// v71-74, the book's three examples (16 gh 25 vi = 985 vighatis)
near(pranapada(15, 985), 185, 'Pranapada movable')
near(pranapada(45, 985), 95, 'Pranapada fixed')
near(pranapada(75, 985), 5, 'Pranapada dual')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch3')
