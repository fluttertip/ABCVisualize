// Owner decisions U-055 and U-063. Run with: npx tsx tests/settings.test.ts
import { dignityOf } from '../src/lib/chart'
import { natureOf } from '../src/bphs/shared'
import { SETTINGS } from '../src/bphs/settings'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const chart = (lons: Record<string, number>) => ({
  placements: Object.fromEntries(Object.entries(lons).map(([id, lon]) => [id, { lon, rashiIdx: Math.floor(lon / 30) }])),
}) as any
const waning = chart({ sun: 0, moon: 270, mars: 100, mercury: 101, jupiter: 220, venus: 250, saturn: 280, rahu: 310, ketu: 130 })

SETTINGS.nature = 'verse'
ok(natureOf(waning, 'moon') === 'malefic', 'waning Moon, verse')
ok(natureOf(waning, 'mercury') === 'malefic', 'Mercury with Mars, verse')
SETTINGS.nature = 'fixed'
ok(natureOf(waning, 'moon') === 'benefic', 'waning Moon, fixed')
ok(natureOf(waning, 'mercury') === 'benefic', 'Mercury with Mars, fixed')
SETTINGS.nature = 'verse'

SETTINGS.dignity = 'degree'
ok(dignityOf('moon', 1, 10).label === 'Moolatrikona', 'Moon 10 Taurus, degree')
ok(dignityOf('mercury', 5, 25).label === 'Own sign', 'Mercury 25 Virgo, degree')
ok(dignityOf('moon', 1).label === 'Exalted', 'no degree given: by sign')
SETTINGS.dignity = 'sign'
ok(dignityOf('moon', 1, 10).label === 'Exalted', 'Moon 10 Taurus, sign')
SETTINGS.dignity = 'degree'

if (fail.length) throw new Error(fail.join('; '))
console.log('ok settings')