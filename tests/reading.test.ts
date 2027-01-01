// Run with: npx tsx tests/reading.test.ts
import { houseView, notesFor } from '../src/bphs/reading'
import type { Finding } from '../src/bphs/registry'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }
const f = (id: string, chapter: number, effect: string, extra: Partial<Finding> = {}): Finding =>
  ({ id, source: { book: 'bphs', chapter, verses: '1' }, topic: 'houses', house: 2, section: 's', condition: id, effect, sensitive: false, ...extra })

const found = [f('j1', 11, 'This house is supported.'), f('j2', 11, 'This house is weakened.'), f('l', 24, 'Wealthy.'), f('a', 13, 'Happy.'),
  f('x', 13, 'Softer.', { links: [{ kind: 'softens', rule: 'l' }] })]
const v = houseView(found, 2)
ok(v.standing === 'both', 'standing')
ok(v.lord.length === 1 && v.rules.length === 2 && v.judgement.length === 2, 'grouping')
ok(notesFor(v.lord[0], found).length === 1, 'link note')
ok(houseView(found, 3).standing === 'neither', 'empty house')

if (fail.length) { console.error(fail.join('\n')); process.exit(1) }
console.log('reading: ok')