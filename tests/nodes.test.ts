// tests/nodes.test.ts
// Owner decision U-024 / U-114: Rahu and Ketu are malefics everywhere. Run with: npx tsx tests/nodes.test.ts
import { lordFactsOf } from '../src/bphs/facts'
import { match } from '../src/bphs/engine'
import { CH24 } from '../src/bphs/rules/ch24'
import { yogaMatcher } from '../src/bphs/yogaConditions'
import { CH43_YOGAS } from '../src/bphs/rules/ch43Yogas'
import { GRAHA_ORDER } from '../src/lib/constants'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

// Aries ascendant. `at` = house per planet; unnamed planets sit in the 2nd.
const chart = (at: Record<string, number>) => ({
  lagnaIdx: 0,
  placements: Object.fromEntries(GRAHA_ORDER.map((id) => {
    const h = at[id] ?? 2
    return [id, { house: h, rashiIdx: h - 1, lon: (h - 1) * 30 + 15, combust: false, dignity: { label: '' } }]
  })),
}) as any

// v18: 2nd lord Venus in the 6th with Rahu only
const c = chart({ venus: 6, rahu: 6, ketu: 12 })
ok(match(CH24, lordFactsOf(c)).some((r) => r.id === '24-L2H6-1'), 'Rahu with the lord counts as a malefic')

// v65 needs all malefics of the seven in 3, 6 or 11; the nodes must not block it
const v65 = chart({ sun: 3, mars: 6, saturn: 11, moon: 7, mercury: 4, jupiter: 1, venus: 10, rahu: 2, ketu: 8 })
ok(yogaMatcher(v65, {})(CH43_YOGAS).some((y) => y.verses === '65'), 'v65 still possible')

if (fail.length) throw new Error(fail.join('; '))
console.log('ok nodes')