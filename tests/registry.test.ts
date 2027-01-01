// Run with: npx tsx tests/registry.test.ts
import { allEntries, mergeFindings, Finding } from '../src/bphs/registry'
import { isSensitive } from '../src/bphs/sensitive'

const fail: string[] = []
const ok = (cond: boolean, label: string) => { if (!cond) fail.push(label) }

const all = allEntries()
const ids = all.map((e) => e.id)
ok(new Set(ids).size === ids.length, `duplicate ids: ${ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 10)}`)
for (const e of all) ok(!!(e.source.chapter && e.source.verses && e.topic && e.condition && e.effect), `incomplete: ${e.id}`)
for (const ch of [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 24, 35, 43]) ok(all.some((e) => e.source.chapter === ch), `chapter ${ch} missing`)
ok(isSensitive('The wife dies first.') && !isSensitive('Wealth and fame.'), 'sensitive filter')

const f = (id: string, chapter: number): Finding => ({ id, source: { book: 'bphs', chapter, verses: '1' }, topic: 'houses', house: 2, section: 's', condition: id, effect: 'Wealthy.', sensitive: false })
const m = mergeFindings([f('a', 13), f('b', 24)])
ok(m.length === 1 && m[0].sources.length === 2 && m[0].why.length === 2, 'merge keeps sources and reasons')

if (fail.length) { console.error(fail.join('\n')); process.exit(1) }
console.log(`registry: ok, ${all.length} rules`)