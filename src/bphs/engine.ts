import type { Facts } from './facts'
import type { Condition, Rule } from './types'
import { natureOf } from './shared'
export function holds(c: Condition, facts: Facts): boolean {
  const { planets, lords } = facts
  const within = (h: number[]) => planets.every((p) => h.includes(p.house))
  switch (c.type) {
    case 'allInStyle': return planets.every((p) => p.style === c.style)
    case 'allWithin': return within(c.houses)
    case 'fills': return within(c.houses) && c.houses.every((h) => planets.some((p) => p.house === h))
    case 'natureWithin': return planets.every((p) => p.nature !== c.nature || c.houses.includes(p.house))
    case 'anglesHolding': return [1, 4, 7, 10].filter((h) => planets.some((p) => p.house === h && p.nature === c.nature)).length >= c.min
    case 'signCount': return new Set(planets.map((p) => p.sign)).size === c.count
    case 'any': return c.of.some((x) => holds(x, facts))
    case 'all': return c.of.every((x) => holds(x, facts))
    case 'pending': return false
    case 'lordIn': return lords?.[c.lord].house === c.house
    case 'lordIs': { const l = lords?.[c.lord]; return !!l && (c.what === 'exalted' ? l.exalted : c.what === 'strong' ? l.strong : l.nature === c.what) }
    case 'lordWith': return !!lords?.[c.lord].withIds.includes(c.planet)
    case 'related': { const l = lords?.[c.lord]; return !!l && [...(c.by === 'with' ? [] : l.aspectedBy), ...(c.by === 'aspect' ? [] : l.withIds)].some((g) => natureOf(g) === c.nature) }
    case 'not': return !holds(c.of, facts)
  }
}
export const match = <R extends Rule>(rules: R[], facts: Facts): R[] => rules.filter((r) => holds(r.when, facts))