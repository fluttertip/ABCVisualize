import type { Nature } from './shared'
export type Condition =
  | { type: 'allInStyle'; style: 'Movable' | 'Fixed' | 'Dual' }
  | { type: 'allWithin'; houses: number[] }           // no planet outside these houses
  | { type: 'fills'; houses: number[] }               // allWithin, and each house occupied
  | { type: 'natureWithin'; nature: Nature; houses: number[] }
  | { type: 'anglesHolding'; nature: Nature; min: number }
  | { type: 'signCount'; count: number }
  | { type: 'any' | 'all'; of: Condition[] }
  | { type: 'pending'; unclear: string }              // never matches
  | { type: 'lordIn'; lord: number; house: number }
  | { type: 'related'; lord: number; nature: Nature; by?: 'aspect' | 'with' }
  | { type: 'lordIs'; lord: number; what: Nature | 'exalted' | 'strong' }
  | { type: 'lordWith'; lord: number; planet: 'jupiter' }
  | { type: 'not'; of: Condition }
export interface Rule<G extends string = string> { id: string; group: G; name: string; verses: string; formed: string; effect: string; when: Condition }