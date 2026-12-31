// BPHS ch.7. Run with: npx tsx tests/ch7.test.ts
import { dasaGrade, effectBand, phaseIn, sunDistanceShare, vimsopaka } from '../src/bphs/calc/vimsopaka'
import { SAPTA_SIGN_ORDER, SAPTA_TRANSLATOR, weightSets } from '../src/bphs/rules/ch7'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const total = (w: Record<number, number>) => Object.values(w).reduce((a, b) => a + b, 0)

;[SAPTA_SIGN_ORDER, SAPTA_TRANSLATOR].forEach((s) => weightSets(s).forEach((x) => ok(Math.abs(total(x.weights) - 20) < 1e-9, `${x.name} adds to 20`)))

// The book's Venus: Capricorn 4°32'30". Saturn must be its great friend and the Moon its great enemy.
const lons: Record<string, number> = { sun: 304, moon: 130, mars: 200, mercury: 290, jupiter: 250, venus: 270 + 4 + 32.5 / 60, saturn: 190 }
const chart = { frame: 'sidereal', ayanamsa: 0, placements: Object.fromEntries(Object.entries(lons).map(([id, lon]) => [id, { lon, rashiIdx: Math.floor(lon / 30), house: Math.floor(lon / 30) + 1 }])) } as any
const venus = vimsopaka(chart).find((r) => r.id === 'venus')!
ok(Math.abs(venus.scores.shad - 16.8) < 1e-9, `book example: got ${venus.scores.shad}`)

ok(effectBand(4.9) === 'not capable of good results' && effectBand(16.8) === 'wholly favourable', 'bands')
ok(dasaGrade(16.8) === 'Poorna' && dasaGrade(20) === 'Atipoorna' && dasaGrade(1) === 'Atiheena', 'grades')
ok(sunDistanceShare(10, 10) === 0 && sunDistanceShare(190, 10) === 1 && sunDistanceShare(280, 10) === 0.5, 'v28-29')
ok(phaseIn(1, 15) === 'full' && phaseIn(21, 15) === 'medium' && phaseIn(29, 10) === 'nil', 'thirds')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok ch7')